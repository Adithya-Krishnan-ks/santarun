import React, { useRef, useEffect, useState, useCallback } from 'react';
import { loadImageFromFile, detectFaceCrop } from '../game/faceProcessor';
import { audioEngine } from '../game/audio';

const CROP_VIEW_SIZE = 220;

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
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const dragStartRef = useRef(null);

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
    const zoom = Math.max(1, Math.min(6, crop.zoom || 1.2));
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

  const startDrag = useCallback(
    (clientX, clientY) => {
      if (!sourceImage) return;
      setIsDragging(true);
      dragStartRef.current = {
        x: clientX,
        y: clientY,
        cx: crop.cx,
        cy: crop.cy,
      };
    },
    [sourceImage, crop]
  );

  const moveDrag = useCallback(
    (clientX, clientY) => {
      if (!isDragging || !dragStartRef.current || !sourceImage) return;
      const dx = clientX - dragStartRef.current.x;
      const dy = clientY - dragStartRef.current.y;

      const imgW = sourceImage.naturalWidth;
      const imgH = sourceImage.naturalHeight;
      const minDim = Math.min(imgW, imgH);
      const side = minDim / Math.max(1, crop.zoom);
      const scaleToImg = side / CROP_VIEW_SIZE;

      const newCx = dragStartRef.current.cx - (dx * scaleToImg) / imgW;
      const newCy = dragStartRef.current.cy - (dy * scaleToImg) / imgH;

      const halfX = side / 2 / imgW;
      const halfY = side / 2 / imgH;

      onCropChange({
        ...crop,
        cx: Math.max(halfX, Math.min(1 - halfX, newCx)),
        cy: Math.max(halfY, Math.min(1 - halfY, newCy)),
      });
    },
    [isDragging, sourceImage, crop, onCropChange]
  );

  const endDrag = useCallback(() => {
    setIsDragging(false);
    dragStartRef.current = null;
  }, []);

  const handleZoomChange = (e) => {
    if (!sourceImage) return;
    const newZoom = parseFloat(e.target.value);
    const imgW = sourceImage.naturalWidth;
    const imgH = sourceImage.naturalHeight;
    const minDim = Math.min(imgW, imgH);
    const side = minDim / newZoom;
    const halfX = side / 2 / imgW;
    const halfY = side / 2 / imgH;

    onCropChange({
      zoom: newZoom,
      cx: Math.max(halfX, Math.min(1 - halfX, crop.cx)),
      cy: Math.max(halfY, Math.min(1 - halfY, crop.cy)),
    });
  };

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
            onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
            onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
            onMouseUp={endDrag}
            onMouseLeave={endDrag}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) startDrag(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) moveDrag(t.clientX, t.clientY);
            }}
            onTouchEnd={endDrag}
          >
            <canvas
              ref={cropCanvasRef}
              width={CROP_VIEW_SIZE}
              height={CROP_VIEW_SIZE}
              className="crop-canvas"
            />
            <span className="crop-drag-tip">Drag to position</span>
          </div>

          <div className="crop-controls">
            <label className="slider-row">
              <span>ZOOM</span>
              <input
                type="range"
                min="1"
                max="5"
                step="0.05"
                value={crop.zoom}
                onChange={handleZoomChange}
              />
              <span>{crop.zoom.toFixed(1)}x</span>
            </label>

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
