import React, { useRef, useEffect, useState, useCallback } from 'react';
import { loadImageFromFile, detectFaceCrop } from '../game/faceProcessor';
import { audioEngine } from '../game/audio';

const CROP_VIEW_SIZE = 220;
const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

export default function FaceUploader({
  sourceImage,
  crop,
  detectionStatus,
  pixelStyle,
  onImageLoaded,
  onCropChange,
  onPixelStyleChange,
  onAutoDetectAgain,
}) {
  const fileInputRef = useRef(null);
  const cropCanvasRef = useRef(null);
  const zoomTrackRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isZoomDragging, setIsZoomDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Keep refs to latest crop & sourceImage for silky-smooth zero-lag mobile touch dragging
  const cropRef = useRef(crop);
  cropRef.current = crop;
  const dragStartRef = useRef(null);
  const activePointersRef = useRef(new Map());
  const pinchStartRef = useRef(null);

  const clampCropForZoom = useCallback(
    (nextZoom, cx, cy) => {
      if (!sourceImage) return { zoom: nextZoom, cx, cy };
      const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
      const imgW = sourceImage.naturalWidth;
      const imgH = sourceImage.naturalHeight;
      const minDim = Math.min(imgW, imgH);
      const side = minDim / clampedZoom;
      const halfX = side / 2 / imgW;
      const halfY = side / 2 / imgH;

      return {
        zoom: clampedZoom,
        cx: Math.max(halfX, Math.min(1 - halfX, cx)),
        cy: Math.max(halfY, Math.min(1 - halfY, cy)),
      };
    },
    [sourceImage]
  );

  const handleFile = async (file) => {
    if (!file) return;
    setErrorMsg('');
    setIsLoading(true);
    audioEngine.playClick();

    try {
      const img = await loadImageFromFile(file);
      const result = await detectFaceCrop(img);
      onImageLoaded(img, result.crop, result.detected ? 'detected' : 'manual');
    } catch (err) {
      setErrorMsg(err.message || 'Could not process this image.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  // Render interactive crop preview with Santa-head circular guide
  useEffect(() => {
    const canvas = cropCanvasRef.current;
    if (!canvas || !sourceImage) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CROP_VIEW_SIZE, CROP_VIEW_SIZE);

    const imgW = sourceImage.naturalWidth;
    const imgH = sourceImage.naturalHeight;
    const minDim = Math.min(imgW, imgH);
    const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, crop.zoom || 1.2));
    const side = minDim / zoom;

    const sx = Math.max(0, Math.min(imgW - side, crop.cx * imgW - side / 2));
    const sy = Math.max(0, Math.min(imgH - side, crop.cy * imgH - side / 2));

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sourceImage, sx, sy, side, side, 0, 0, CROP_VIEW_SIZE, CROP_VIEW_SIZE);

    // Dim outside circular face aperture
    ctx.save();
    ctx.fillStyle = 'rgba(13, 27, 56, 0.56)';
    ctx.beginPath();
    ctx.rect(0, 0, CROP_VIEW_SIZE, CROP_VIEW_SIZE);
    ctx.arc(CROP_VIEW_SIZE / 2, CROP_VIEW_SIZE / 2, CROP_VIEW_SIZE * 0.42, 0, Math.PI * 2, true);
    ctx.fill();

    // Crisp golden pixel-style crop guide ring
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(CROP_VIEW_SIZE / 2, CROP_VIEW_SIZE / 2, CROP_VIEW_SIZE * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }, [sourceImage, crop]);

  // ---- POINTER-CAPTURED PAN + 2-FINGER PINCH-TO-ZOOM ON CROP CANVAS ----
  const handleCanvasPointerDown = (e) => {
    if (!sourceImage) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        cx: cropRef.current.cx,
        cy: cropRef.current.cy,
      };
      pinchStartRef.current = null;
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        zoom: cropRef.current.zoom,
      };
      dragStartRef.current = null;
    }
  };

  const handleCanvasPointerMove = (e) => {
    if (!sourceImage || !activePointersRef.current.has(e.pointerId)) return;
    e.preventDefault();
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const scale = dist / pinchStartRef.current.dist;
      const nextZoom = pinchStartRef.current.zoom * scale;
      onCropChange(clampCropForZoom(nextZoom, cropRef.current.cx, cropRef.current.cy));
      return;
    }

    if (activePointersRef.current.size === 1 && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;

      const imgW = sourceImage.naturalWidth;
      const imgH = sourceImage.naturalHeight;
      const minDim = Math.min(imgW, imgH);
      const side = minDim / Math.max(MIN_ZOOM, cropRef.current.zoom);
      const scaleToImg = side / CROP_VIEW_SIZE;

      const newCx = dragStartRef.current.cx - (dx * scaleToImg) / imgW;
      const newCy = dragStartRef.current.cy - (dy * scaleToImg) / imgH;

      onCropChange(clampCropForZoom(cropRef.current.zoom, newCx, newCy));
    }
  };

  const handleCanvasPointerUp = (e) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
      pinchStartRef.current = null;
    } else if (activePointersRef.current.size === 1) {
      const remaining = Array.from(activePointersRef.current.values())[0];
      dragStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        cx: cropRef.current.cx,
        cy: cropRef.current.cy,
      };
      pinchStartRef.current = null;
    }
  };

  // ---- RESPONSIVE MOBILE & DESKTOP POINTER-CAPTURED ZOOM BAR ----
  const updateZoomFromClientX = useCallback(
    (clientX) => {
      const track = zoomTrackRef.current;
      if (!track || !sourceImage) return;
      const rect = track.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const nextZoom = MIN_ZOOM + ratio * (MAX_ZOOM - MIN_ZOOM);
      onCropChange(clampCropForZoom(nextZoom, cropRef.current.cx, cropRef.current.cy));
    },
    [sourceImage, onCropChange, clampCropForZoom]
  );

  const handleZoomPointerDown = (e) => {
    if (!sourceImage) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsZoomDragging(true);
    updateZoomFromClientX(e.clientX);
  };

  const handleZoomPointerMove = (e) => {
    if (!isZoomDragging) return;
    e.preventDefault();
    updateZoomFromClientX(e.clientX);
  };

  const handleZoomPointerUp = () => {
    setIsZoomDragging(false);
  };

  const stepZoom = (delta) => {
    if (!sourceImage) return;
    audioEngine.playClick();
    onCropChange(
      clampCropForZoom(cropRef.current.zoom + delta, cropRef.current.cx, cropRef.current.cy)
    );
  };

  const handleZoomKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepZoom(0.15);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepZoom(-0.15);
    }
  };

  const zoomPercent = Math.max(
    0,
    Math.min(100, ((crop.zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100)
  );

  return (
    <div className="face-uploader">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {!sourceImage ? (
        <div
          className="upload-dropzone"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="upload-icon" aria-hidden="true">
            🎅
          </div>
          <p className="upload-title">
            {isLoading ? 'DETECTING FACE...' : 'UPLOAD YOUR PHOTO'}
          </p>
          <p className="upload-hint">
            JPG, JPEG, PNG or WEBP — portraits or full-body photos!
            <br />
            We automatically locate &amp; crop the face in your browser.
          </p>
          <button
            type="button"
            className="btn-pixel btn-red"
            disabled={isLoading}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            {isLoading ? 'SCANNING...' : 'CHOOSE PHOTO'}
          </button>
        </div>
      ) : (
        <div className="crop-editor">
          <div
            className={`status-pill ${
              detectionStatus === 'detected' ? 'status-success' : 'status-manual'
            }`}
          >
            {isLoading
              ? 'Detecting face...'
              : detectionStatus === 'detected'
              ? 'Face auto-detected! Drag or zoom to fine-tune.'
              : 'Manual crop mode — drag & zoom to center your face.'}
          </div>

          <div
            className={`crop-canvas-wrap ${isDragging ? 'dragging' : ''}`}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
          >
            <canvas
              ref={cropCanvasRef}
              width={CROP_VIEW_SIZE}
              height={CROP_VIEW_SIZE}
              className="crop-canvas"
            />
            <span className="crop-drag-tip">Drag or pinch to adjust</span>
          </div>

          <div className="crop-controls">
            <div className="zoom-control-header">
              <span>ZOOM</span>
              <span>{crop.zoom.toFixed(1)}x</span>
            </div>

            <div className="zoom-bar-row">
              <button
                type="button"
                className="zoom-step-btn"
                onClick={() => stepZoom(-0.25)}
                aria-label="Zoom out"
              >
                −
              </button>

              <div
                ref={zoomTrackRef}
                className={`zoom-slider-track ${isZoomDragging ? 'active' : ''}`}
                role="slider"
                tabIndex={0}
                aria-label="Face crop zoom"
                aria-valuemin={MIN_ZOOM}
                aria-valuemax={MAX_ZOOM}
                aria-valuenow={Number(crop.zoom.toFixed(2))}
                onPointerDown={handleZoomPointerDown}
                onPointerMove={handleZoomPointerMove}
                onPointerUp={handleZoomPointerUp}
                onPointerCancel={handleZoomPointerUp}
                onKeyDown={handleZoomKeyDown}
              >
                <div className="zoom-slider-rail">
                  <div
                    className="zoom-slider-fill"
                    style={{ width: `${zoomPercent}%` }}
                  />
                </div>
                <div
                  className="zoom-slider-thumb"
                  style={{ left: `${zoomPercent}%` }}
                />
              </div>

              <button
                type="button"
                className="zoom-step-btn"
                onClick={() => stepZoom(0.25)}
                aria-label="Zoom in"
              >
                +
              </button>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={pixelStyle}
                onChange={(e) => onPixelStyleChange(e.target.checked)}
              />
              <span>16-bit Pixel-Art Face Blend</span>
            </label>

            <div className="crop-btn-row">
              <button
                type="button"
                className="btn-pixel btn-blue btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                CHANGE PHOTO
              </button>
              <button
                type="button"
                className="btn-pixel btn-gold btn-sm"
                onClick={onAutoDetectAgain}
              >
                AUTO-DETECT
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMsg && <p className="upload-error">{errorMsg}</p>}
    </div>
  );
}
