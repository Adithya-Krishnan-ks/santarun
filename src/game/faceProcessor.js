/**
 * Browser-side Face Detection, Smart Cropping, and 16-bit Pixel-Art Treatment.
 * - 100% client-side in memory (never uploads or persists personal photos).
 * - Multi-tier automatic face detection:
 *     1) Browser native Shape Detection API (window.FaceDetector) if available
 *     2) Local CNN TinyFaceDetector (@vladmandic/face-api, weights served from /models)
 *     3) Lightweight skin-region upper-frame heuristic fallback
 * - Supports interactive manual pan & zoom crop adjustment with zero distortion.
 */

let faceApiModule = null;
let faceApiModelLoaded = false;
let faceApiLoadPromise = null;

async function ensureFaceApiLoaded() {
  if (faceApiModelLoaded && faceApiModule) return faceApiModule;
  if (faceApiLoadPromise) return faceApiLoadPromise;

  faceApiLoadPromise = (async () => {
    try {
      const mod = await import('@vladmandic/face-api');
      const modelsBase = `${import.meta.env.BASE_URL}models`;
      await mod.nets.tinyFaceDetector.loadFromUri(modelsBase);
      faceApiModule = mod;
      faceApiModelLoaded = true;
      return mod;
    } catch (err) {
      console.warn('Local TinyFaceDetector load failed, using fallback:', err);
      faceApiLoadPromise = null;
      return null;
    }
  })();

  return faceApiLoadPromise;
}

/**
 * Loads an image File/Blob into an HTMLImageElement purely in browser memory.
 */
export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (file.type && !validTypes.includes(file.type.toLowerCase())) {
      reject(new Error('Please upload a JPG, JPEG, PNG, or WEBP image.'));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = url;
  });
}

/**
 * Convert a detected bounding box (x, y, width, height) in image coordinates
 * into normalized crop parameters { cx, cy, size } where size is the square crop side in px.
 */
function boxToSquareCrop(box, imgW, imgH) {
  const minDim = Math.min(imgW, imgH);
  // Expand slightly around the detected face box so full head/cheeks/eyes sit cleanly under Santa's hat
  const rawSide = Math.max(box.width, box.height) * 1.48;
  const side = Math.max(minDim * 0.16, Math.min(minDim, rawSide));

  // Shift center slightly upward by 4% so forehead/eyes align nicely beneath hat brim
  let cx = box.x + box.width / 2;
  let cy = box.y + box.height * 0.48;

  // Clamp center so square stays inside image bounds
  const half = side / 2;
  cx = Math.max(half, Math.min(imgW - half, cx));
  cy = Math.max(half, Math.min(imgH - half, cy));

  return {
    cx: cx / imgW,
    cy: cy / imgH,
    zoom: minDim / side,
  };
}

/**
 * Lightweight skin-tone cluster detector as a backup when ML detectors find nothing.
 * Scans upper 65% of image (where faces appear in portraits & full-body shots).
 */
function heuristicSkinFaceBox(img) {
  const sampleW = 120;
  const sampleH = Math.max(40, Math.round((img.naturalHeight / img.naturalWidth) * sampleW));
  const canvas = document.createElement('canvas');
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, sampleW, sampleH);

  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  const scanMaxY = Math.floor(sampleH * 0.65);

  let sumX = 0;
  let sumY = 0;
  let count = 0;
  let minX = sampleW;
  let maxX = 0;
  let minY = scanMaxY;
  let maxY = 0;

  for (let y = Math.floor(sampleH * 0.04); y < scanMaxY; y++) {
    for (let x = Math.floor(sampleW * 0.1); x < Math.floor(sampleW * 0.9); x++) {
      const idx = (y * sampleW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Broad YCbCr skin-tone range across diverse skin tones
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      const isSkin = cr >= 133 && cr <= 175 && cb >= 77 && cb <= 127 && r > 45;

      if (isSkin) {
        sumX += x;
        sumY += y;
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (count < sampleW * sampleH * 0.015) return null;

  const scaleX = img.naturalWidth / sampleW;
  const scaleY = img.naturalHeight / sampleH;
  const avgX = (sumX / count) * scaleX;
  const avgY = (sumY / count) * scaleY;
  const spanW = Math.max(12, (maxX - minX) * 0.72) * scaleX;
  const spanH = Math.max(12, (maxY - minY) * 0.72) * scaleY;
  const side = Math.min(Math.min(img.naturalWidth, img.naturalHeight) * 0.72, Math.max(spanW, spanH));

  return {
    x: avgX - side / 2,
    y: avgY - side / 2,
    width: side,
    height: side,
  };
}

/**
 * Automatically detects the primary human face in an image (portrait or full-body).
 * Returns { detected, method, crop: { cx, cy, zoom } }.
 */
export async function detectFaceCrop(img) {
  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;

  // 1. Try native browser FaceDetector API first (instant when available)
  if (typeof window !== 'undefined' && 'FaceDetector' in window) {
    try {
      const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
      const faces = await detector.detect(img);
      if (faces && faces.length > 0) {
        // Choose largest detected face
        faces.sort(
          (a, b) =>
            b.boundingBox.width * b.boundingBox.height -
            a.boundingBox.width * a.boundingBox.height
        );
        const box = faces[0].boundingBox;
        return {
          detected: true,
          method: 'native',
          crop: boxToSquareCrop(box, imgW, imgH),
        };
      }
    } catch {
      // Fall through to local TinyFaceDetector
    }
  }

  // 2. Try local TinyFaceDetector CNN (handles full-body & portrait photos reliably)
  const faceapi = await ensureFaceApiLoaded();
  if (faceapi) {
    try {
      // Scale down large photos into an offscreen canvas for fast detection
      const maxDetectDim = 512;
      const scale = Math.min(1, maxDetectDim / Math.max(imgW, imgH));
      const detCanvas = document.createElement('canvas');
      detCanvas.width = Math.max(64, Math.round(imgW * scale));
      detCanvas.height = Math.max(64, Math.round(imgH * scale));
      const dctx = detCanvas.getContext('2d');
      dctx.drawImage(img, 0, 0, detCanvas.width, detCanvas.height);

      const options = new faceapi.TinyFaceDetectorOptions({
        inputSize: 320,
        scoreThreshold: 0.35,
      });
      const detections = await faceapi.detectAllFaces(detCanvas, options);

      if (detections && detections.length > 0) {
        // Pick largest / most prominent face
        detections.sort(
          (a, b) => b.box.width * b.box.height - a.box.width * a.box.height
        );
        const b = detections[0].box;
        const origBox = {
          x: b.x / scale,
          y: b.y / scale,
          width: b.width / scale,
          height: b.height / scale,
        };
        return {
          detected: true,
          method: 'tiny-face-detector',
          crop: boxToSquareCrop(origBox, imgW, imgH),
        };
      }
    } catch (err) {
      console.warn('TinyFaceDetector inference failed:', err);
    }
  }

  // 3. Heuristic fallback (upper portrait focus) — still marks detected=false so user knows they can adjust manually!
  const skinBox = heuristicSkinFaceBox(img);
  if (skinBox) {
    return {
      detected: false,
      method: 'manual-suggested',
      crop: boxToSquareCrop(skinBox, imgW, imgH),
    };
  }

  // Default centered upper-third crop for manual adjustment
  return {
    detected: false,
    method: 'manual-default',
    crop: {
      cx: 0.5,
      cy: imgH > imgW ? 0.32 : 0.46,
      zoom: 1.35,
    },
  };
}

/**
 * Generates a crisp square canvas containing the cropped face with subtle 16-bit pixel-art
 * treatment (gentle pixelation + warm festive colour quantization) while keeping the
 * person's face clearly recognizable and undistorted.
 */
export function buildSantaFaceCanvas(img, crop, options = {}) {
  const { pixelStyle = true } = options;
  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const minDim = Math.min(imgW, imgH);

  const zoom = Math.max(1, Math.min(6, crop.zoom || 1.2));
  const side = minDim / zoom;

  const sx = Math.max(0, Math.min(imgW - side, crop.cx * imgW - side / 2));
  const sy = Math.max(0, Math.min(imgH - side, crop.cy * imgH - side / 2));

  // Step 1: Downsample to crisp 16-bit pixel resolution (40x40 keeps eyes/smile clearly recognizable!)
  const pixelRes = pixelStyle ? 40 : 96;
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = pixelRes;
  smallCanvas.height = pixelRes;
  const sctx = smallCanvas.getContext('2d', { willReadFrequently: true });
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(img, sx, sy, side, side, 0, 0, pixelRes, pixelRes);

  // Step 2: Apply subtle 16-bit colour-step quantization + gentle warm holiday clarity boost
  if (pixelStyle) {
    const imageData = sctx.getImageData(0, 0, pixelRes, pixelRes);
    const d = imageData.data;
    const levels = 14; // subtle 16-bit quantization (rich enough to recognize anyone cleanly!)
    const step = 255 / (levels - 1);

    for (let i = 0; i < d.length; i += 4) {
      // Gentle contrast & warmth boost to match bright 16-bit Christmas sprite palette
      let r = (d[i] - 128) * 1.08 + 132;
      let g = (d[i + 1] - 128) * 1.06 + 129;
      let b = (d[i + 2] - 128) * 1.04 + 126;

      r = Math.max(0, Math.min(255, Math.round(r / step) * step));
      g = Math.max(0, Math.min(255, Math.round(g / step) * step));
      b = Math.max(0, Math.min(255, Math.round(b / step) * step));

      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
    sctx.putImageData(imageData, 0, 0);
  }

  // Step 3: Upscale nearest-neighbour to crisp output sprite (96x96)
  const outCanvas = document.createElement('canvas');
  outCanvas.width = 96;
  outCanvas.height = 96;
  const octx = outCanvas.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.drawImage(smallCanvas, 0, 0, 96, 96);

  return outCanvas;
}
