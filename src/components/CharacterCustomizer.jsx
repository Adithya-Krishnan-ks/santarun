import React, { useState, useEffect, useRef } from 'react';
import FaceUploader from './FaceUploader';
import { buildSantaFaceCanvas, detectFaceCrop } from '../game/faceProcessor';
import { drawRunningSanta } from '../game/sprites';
import { audioEngine } from '../game/audio';

export default function CharacterCustomizer({
  initialFaceCanvas,
  onSaveFace,
  onResetFace,
  onBack,
  onPlayNow,
}) {
  const [sourceImage, setSourceImage] = useState(null);
  const [crop, setCrop] = useState({ cx: 0.5, cy: 0.42, zoom: 1.4 });
  const [detectionStatus, setDetectionStatus] = useState('idle');
  const [pixelStyle, setPixelStyle] = useState(true);
  const [previewFaceCanvas, setPreviewFaceCanvas] = useState(initialFaceCanvas || null);
  const [previewJumping, setPreviewJumping] = useState(false);

  const previewCanvasRef = useRef(null);
  const previewFaceRef = useRef(initialFaceCanvas || null);
  const jumpRef = useRef({ active: false, y: 0, vy: 0 });

  // Rebuild cropped Santa face whenever crop, image, or pixelStyle changes
  // Keep latest canvas in a ref so dragging the zoom slider never restarts the RAF loop!
  useEffect(() => {
    if (!sourceImage) return;
    const processed = buildSantaFaceCanvas(sourceImage, crop, { pixelStyle });
    previewFaceRef.current = processed;
    setPreviewFaceCanvas(processed);
  }, [sourceImage, crop, pixelStyle]);

  useEffect(() => {
    previewFaceRef.current = previewFaceCanvas;
  }, [previewFaceCanvas]);

  // Live animated preview of running Santa (runs continuously without restarting on slider drag!)
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let lastTs = performance.now();
    let frameTimer = 0;
    let frame = 0;
    let snowOffset = 0;

    const flakes = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 37) % canvas.width,
      y: (i * 23) % canvas.height,
      size: i % 3 === 0 ? 4 : 2,
      speed: 24 + (i % 5) * 10,
    }));

    const renderLoop = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      frameTimer += dt;
      if (frameTimer >= 0.13) {
        frameTimer -= 0.13;
        frame = (frame + 1) % 4;
      }
      snowOffset = (snowOffset + 120 * dt) % 48;

      // Preview jump physics when user clicks "PREVIEW SANTA"
      const j = jumpRef.current;
      if (j.active) {
        j.vy += 1200 * dt;
        j.y += j.vy * dt;
        if (j.y >= 0) {
          j.y = 0;
          j.vy = 0;
          j.active = false;
          setPreviewJumping(false);
        }
      }

      // Draw festive sky
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#10499e');
      grad.addColorStop(0.65, '#1d74e8');
      grad.addColorStop(1, '#70c2ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      ctx.fillStyle = '#fff3bf';
      for (let i = 0; i < 16; i++) {
        ctx.fillRect((i * 59 + 15) % canvas.width, 12 + ((i * 29) % 75), 2, 2);
      }

      // Falling snow
      ctx.fillStyle = '#ffffff';
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.x -= 28 * dt;
        if (f.y > canvas.height) {
          f.y = -4;
          f.x = Math.random() * canvas.width;
        }
        if (f.x < -4) f.x = canvas.width + 4;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }

      // Snowy ground strip
      const groundY = canvas.height - 38;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, groundY, canvas.width, 38);
      ctx.fillStyle = '#d4eeff';
      ctx.fillRect(0, groundY, canvas.width, 4);
      ctx.fillStyle = '#b9dcf7';
      for (let gx = -Math.floor(snowOffset); gx < canvas.width + 48; gx += 48) {
        ctx.fillRect(gx + 8, groundY + 14, 18, 3);
      }

      // Animated running Santa Claus with his sack of gifts centered cleanly in preview!
      drawRunningSanta(ctx, 126, groundY - 102 + j.y, {
        frame,
        isJumping: j.active,
        customFaceCanvas: previewFaceRef.current,
        scale: 3.2,
      });

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleImageLoaded = (img, detectedCrop, status) => {
    setSourceImage(img);
    setCrop(detectedCrop);
    setDetectionStatus(status);
  };

  const handleAutoDetectAgain = async () => {
    if (!sourceImage) return;
    audioEngine.playClick();
    const res = await detectFaceCrop(sourceImage);
    setCrop(res.crop);
    setDetectionStatus(res.detected ? 'detected' : 'manual');
  };

  const handlePreviewJump = () => {
    audioEngine.playJump();
    jumpRef.current = { active: true, y: 0, vy: -310 };
    setPreviewJumping(true);
  };

  const handleReset = () => {
    audioEngine.playClick();
    setSourceImage(null);
    setPreviewFaceCanvas(null);
    setDetectionStatus('idle');
    onResetFace();
  };

  const handleSaveAndPlay = () => {
    audioEngine.playClick();
    onSaveFace(previewFaceCanvas);
    onPlayNow(previewFaceCanvas);
  };

  const handleSaveAndBack = () => {
    audioEngine.playClick();
    onSaveFace(previewFaceCanvas);
    onBack();
  };

  return (
    <div className="customizer-screen">
      <div className="customizer-card">
        <div className="customizer-header">
          <button
            type="button"
            className="btn-pixel btn-blue btn-sm"
            onClick={handleSaveAndBack}
          >
            &larr; BACK
          </button>
          <h1 className="customizer-title">PERSONALISE SANTA</h1>
          <div className="customizer-badge">
            {previewFaceCanvas ? 'CUSTOM FACE ACTIVE' : 'ORIGINAL SANTA'}
          </div>
        </div>

        <p className="customizer-subtitle">
          Put your own face on Santa Claus! Your photo is processed 100% locally in your
          browser and never uploaded or stored.
        </p>

        <div className="customizer-grid">
          <div className="customizer-panel">
            <h2 className="panel-heading">1. UPLOAD &amp; CROP FACE</h2>
            <FaceUploader
              sourceImage={sourceImage}
              crop={crop}
              detectionStatus={detectionStatus}
              pixelStyle={pixelStyle}
              onImageLoaded={handleImageLoaded}
              onCropChange={setCrop}
              onPixelStyleChange={setPixelStyle}
              onAutoDetectAgain={handleAutoDetectAgain}
            />
          </div>

          <div className="customizer-panel">
            <h2 className="panel-heading">2. LIVE IN-GAME SANTA PREVIEW</h2>
            <div className="santa-preview-stage">
              <canvas
                ref={previewCanvasRef}
                width={340}
                height={186}
                className="santa-preview-canvas"
              />
            </div>

            <div className="preview-actions">
              <button
                type="button"
                className="btn-pixel btn-gold"
                onClick={handlePreviewJump}
              >
                {previewJumping ? 'HO HO HO!' : 'PREVIEW SANTA'}
              </button>

              <button
                type="button"
                className="btn-pixel btn-outline"
                onClick={handleReset}
              >
                RESET TO ORIGINAL SANTA
              </button>
            </div>

            <div className="customizer-tip">
              Santa&apos;s red hat, fluffy beard, suit and sack of gifts stay intact while
              your face runs right inside the game!
            </div>
          </div>
        </div>

        <div className="customizer-footer">
          <button
            type="button"
            className="btn-pixel btn-blue"
            onClick={handleSaveAndBack}
          >
            SAVE &amp; RETURN TO MENU
          </button>
          <button
            type="button"
            className="btn-pixel btn-red btn-lg"
            onClick={handleSaveAndPlay}
          >
            {previewFaceCanvas ? 'PLAY WITH MY SANTA!' : 'PLAY WITH ORIGINAL SANTA'}
          </button>
        </div>
      </div>
    </div>
  );
}
