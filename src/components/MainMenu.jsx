import React, { useEffect, useRef, useState } from 'react';
import { drawRunningSantaHero, getGiftSprites } from '../game/sprites';
import { audioEngine } from '../game/audio';

export default function MainMenu({
  bestScore,
  customFaceCanvas,
  audioSettings,
  onStartGame,
  onOpenCustomizer,
  onOpenHowToPlay,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
}) {
  const containerRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const [showAudioPopover, setShowAudioPopover] = useState(false);

  // Fully viewport-adaptive Start Screen Canvas (zero cropping in portrait OR landscape!):
  // Ensures Running Santa with his gift sack is ALWAYS 100% visible, crisp, and centered on mobile!
  useEffect(() => {
    const container = containerRef.current;
    const canvas = bgCanvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    const giftSprites = getGiftSprites();

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 960;
    let H = 540;

    // Continuous falling snow particles normalized in [0..1] space so resize/rotate stays seamless
    const snowflakes = Array.from({ length: 110 }, (_, i) => {
      const layer = (i % 10) / 10;
      return {
        nx: Math.random(),
        ny: Math.random(),
        r: layer < 0.45 ? 2 : layer < 0.8 ? 3.5 : 5.5,
        vy: (0.06 + layer * 0.11) * (reducedMotion ? 0.5 : 1),
        vx: -0.015 - layer * 0.025,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + layer * 0.45,
      };
    });

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const aspect = rect.width / rect.height;

      if (aspect < 1) {
        // Mobile Portrait: logical width ~420 so pixel art is crisp and fills 100% of phone height!
        W = 420;
        H = Math.round(Math.max(540, Math.min(920, W / aspect)));
      } else {
        // Landscape / Desktop: logical height 540, width matches viewport aspect cleanly
        H = 540;
        W = Math.round(Math.max(600, Math.min(1120, H * aspect)));
      }
      canvas.width = W;
      canvas.height = H;
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(container);

    let rafId = null;
    let lastTs = performance.now();
    let time = 0;
    let santaFrame = 0;
    let santaFrameTimer = 0;

    const render = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      time += dt;

      santaFrameTimer += dt;
      if (santaFrameTimer >= 0.14) {
        santaFrameTimer -= 0.14;
        santaFrame = (santaFrame + 1) % 4;
      }

      const isPortrait = H > W;
      ctx.imageSmoothingEnabled = false;

      // 1. Vibrant festive blue winter sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1462db');
      sky.addColorStop(0.58, '#1d74eb');
      sky.addColorStop(1, '#2b86f7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft twinkling sky stars
      for (let i = 0; i < 26; i++) {
        const sx = Math.round(((i * 0.137 + 0.04) % 1) * W);
        const sy = Math.round((0.04 + ((i * 0.089) % 0.36)) * H);
        const a = 0.28 + 0.45 * Math.sin(time * 2.2 + i);
        ctx.fillStyle = `rgba(255, 249, 219, ${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, i % 4 === 0 ? 4 : 2, i % 4 === 0 ? 4 : 2);
      }

      // Subtle layered pixel pine silhouettes near snow hill
      const snowEdgeY = isPortrait ? H * 0.72 : H - 72;
      const snowPeakY = isPortrait ? H * 0.64 : H - 146;
      ctx.fillStyle = 'rgba(13, 66, 150, 0.32)';
      for (let px = 16; px < W; px += 44) {
        const th = 38 + ((px * 13) % 32);
        const by = snowEdgeY - 6;
        for (let r = 0; r < th; r += 6) {
          const tw = Math.max(6, Math.round((1 - r / th) * 32));
          ctx.fillRect(px - Math.floor(tw / 2), by - r, tw, 6);
        }
      }

      // 2. Back layer falling snow
      for (let i = 0; i < snowflakes.length; i++) {
        const s = snowflakes[i];
        s.phase += dt * 1.9;
        s.ny += s.vy * dt;
        s.nx += (s.vx + Math.sin(s.phase) * 0.015) * dt;
        if (s.ny > 1.02) {
          s.ny = -0.02;
          s.nx = Math.random();
        }
        if (s.nx < -0.02) {
          s.nx = 1.02;
          s.ny = Math.random();
        }
        if (s.r <= 3.5) {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.nx * W, s.ny * H, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Floating golden coins / festive orbs
      const coins = isPortrait
        ? [
            { x: W * 0.16, y: snowPeakY - 120, r: 10, phase: 0.2 },
            { x: W * 0.84, y: snowPeakY - 108, r: 11, phase: 1.5 },
            { x: W * 0.22, y: snowPeakY - 62, r: 9, phase: 2.6 },
          ]
        : [
            { x: W * 0.24, y: H * 0.7, r: 14, phase: 0.2 },
            { x: W * 0.3, y: H * 0.58, r: 15, phase: 1.4 },
            { x: W * 0.37, y: H * 0.66, r: 14, phase: 2.5 },
          ];

      for (const c of coins) {
        const cy = c.y + Math.sin(time * 2.8 + c.phase) * 5;
        ctx.fillStyle = 'rgba(255, 212, 59, 0.25)';
        ctx.beginPath();
        ctx.arc(c.x, cy, c.r + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(c.x, cy, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3bf';
        ctx.fillRect(Math.round(c.x - 4), Math.round(cy - 5), 4, 4);
      }

      // 4. Sweeping curved snowy ground hill at bottom
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, snowEdgeY);
      ctx.quadraticCurveTo(W * 0.5, snowPeakY, W, snowEdgeY);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#d4ecff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, snowEdgeY + 2);
      ctx.quadraticCurveTo(W * 0.5, snowPeakY + 2, W, snowEdgeY + 2);
      ctx.stroke();

      // 5. Colourful pixel gift boxes along the snow hill
      const hillGifts = isPortrait
        ? [
            { x: W * 0.14, y: snowEdgeY - 34, spriteIdx: 0, phase: 0.4, w: 34, h: 29 },
            { x: W * 0.77, y: snowEdgeY - 34, spriteIdx: 4, phase: 1.8, w: 34, h: 29 },
            { x: W * 0.83, y: snowPeakY - 10, spriteIdx: 2, phase: 2.9, w: 28, h: 24 },
          ]
        : [
            { x: W * 0.24, y: H - 116, spriteIdx: 0, phase: 0.4, w: 42, h: 36 },
            { x: W * 0.37, y: H - 126, spriteIdx: 4, phase: 1.8, w: 42, h: 36 },
            { x: W * 0.51, y: H - 126, spriteIdx: 2, phase: 3.0, w: 42, h: 36 },
          ];

      for (const g of hillGifts) {
        const sprite = giftSprites[g.spriteIdx];
        const gy = g.y + Math.sin(time * 3.4 + g.phase) * 4;
        ctx.drawImage(sprite, Math.round(g.x), Math.round(gy), g.w, g.h);
      }

      // 6. Animated Running Santa Claus with Gift Sack!
      // Portrait mobile: prominently centered right above the snowy hill so Santa is 100% visible!
      // Desktop / Landscape: running cheerfully on the right side matching the classic layout!
      if (isPortrait) {
        const santaScale = 5.0;
        const santaW = 27 * santaScale;
        const santaH = 33 * santaScale;
        const santaX = (W - santaW) * 0.5;
        const santaY = snowPeakY - santaH + 26 + Math.sin(time * 6) * 2;
        drawRunningSantaHero(ctx, santaX, santaY, santaFrame, customFaceCanvas, santaScale);
      } else {
        const santaScale = Math.min(6.0, Math.max(4.4, W / 165));
        const santaW = 27 * santaScale;
        const santaX = Math.min(W - santaW - 56, W * 0.65);
        const santaY = H - 33 * santaScale - 96 + Math.sin(time * 6) * 2;
        drawRunningSantaHero(ctx, santaX, santaY, santaFrame, customFaceCanvas, santaScale);
      }

      // 7. Festive green pine bushes framing bottom-left & bottom-right corners
      const drawBush = (cx, cy, r, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      };
      const br = isPortrait ? 0.62 : 1;
      drawBush(36 * br, H - 72 * br, 58 * br, '#179b47');
      drawBush(106 * br, H - 36 * br, 52 * br, '#1db453');
      drawBush(18 * br, H - 22 * br, 46 * br, '#13823b');

      drawBush(W - 30 * br, H - 84 * br, 62 * br, '#179b47');
      drawBush(W - 56 * br, H - 36 * br, 52 * br, '#1db453');
      drawBush(W - 8 * br, H - 24 * br, 44 * br, '#13823b');

      // 8. Foreground falling snow particles
      for (let i = 0; i < snowflakes.length; i++) {
        const s = snowflakes[i];
        if (s.r > 3.5) {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.nx * W, s.ny * H, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [customFaceCanvas]);

  const soundIsOn = audioSettings.musicEnabled || audioSettings.sfxEnabled;

  const handleQuickSoundToggle = () => {
    const next = !soundIsOn;
    onToggleMusic(next);
    onToggleSfx(next);
    if (next) audioEngine.playClick();
  };

  return (
    <div ref={containerRef} className="start-screen">
      <canvas ref={bgCanvasRef} className="start-bg-canvas" aria-hidden="true" />

      <div className="start-overlay">
        {/* Top bar: Best Score + Sound Controls */}
        <header className="start-topbar">
          <div className="best-score-pill" title="Your highest score saved in this browser">
            <span className="pill-star" aria-hidden="true">★</span>
            <span>BEST: {String(bestScore).padStart(5, '0')}</span>
          </div>

          <div className="audio-controls-wrap">
            <button
              type="button"
              className={`sound-pill ${soundIsOn ? 'sound-on' : 'sound-off'}`}
              onClick={handleQuickSoundToggle}
              aria-label={soundIsOn ? 'Mute sound' : 'Unmute sound'}
            >
              <span>{soundIsOn ? '🔊 SOUND ON' : '🔇 SOUND OFF'}</span>
            </button>
            <button
              type="button"
              className="sound-gear-btn"
              onClick={() => {
                audioEngine.playClick();
                setShowAudioPopover((prev) => !prev);
              }}
              aria-label="Audio mixer settings"
              title="Music, SFX & Volume"
            >
              ⚙
            </button>

            {showAudioPopover && (
              <div className="audio-popover">
                <div className="audio-popover-row">
                  <span>MUSIC</span>
                  <button
                    type="button"
                    className={`mini-toggle ${audioSettings.musicEnabled ? 'on' : 'off'}`}
                    onClick={() => {
                      onToggleMusic(!audioSettings.musicEnabled);
                      audioEngine.playClick();
                    }}
                  >
                    {audioSettings.musicEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="audio-popover-row">
                  <span>SFX</span>
                  <button
                    type="button"
                    className={`mini-toggle ${audioSettings.sfxEnabled ? 'on' : 'off'}`}
                    onClick={() => {
                      const next = !audioSettings.sfxEnabled;
                      onToggleSfx(next);
                      if (next) audioEngine.playClick();
                    }}
                  >
                    {audioSettings.sfxEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <label className="audio-popover-vol">
                  <span>VOL {Math.round(audioSettings.volume * 100)}%</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={audioSettings.volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  />
                </label>
              </div>
            )}
          </div>
        </header>

        {/* Hero Title matching the attached yellow + coral-red pixel design */}
        <div className="start-hero">
          <h1 className="hero-title" aria-label="SANTA'S CHRISTMAS RUN">
            <span className="title-gold">SANTA&apos;S</span>{' '}
            <span className="title-gold title-mid">CHRISTMAS</span>{' '}
            <span className="title-red">RUN</span>
          </h1>
          <p className="hero-subtitle">
            Help Santa deliver Christmas cheer. How far can you go?
          </p>

          {customFaceCanvas && (
            <div className="custom-santa-chip">
              ✨ Personalised Santa Ready!
            </div>
          )}
        </div>

        {/* Bottom action buttons positioned neatly over the curved snow hill */}
        <div className="start-actions">
          <button
            type="button"
            className="btn-start-pill"
            onClick={() => {
              audioEngine.playClick();
              onStartGame();
            }}
          >
            START GAME
          </button>

          <div className="start-secondary-row">
            <button
              type="button"
              className="btn-pixel btn-gold"
              onClick={() => {
                audioEngine.playClick();
                onOpenCustomizer();
              }}
            >
              {customFaceCanvas ? '🎅 EDIT MY SANTA' : '🎅 PERSONALISE SANTA'}
            </button>

            <button
              type="button"
              className="btn-pixel btn-blue"
              onClick={() => {
                audioEngine.playClick();
                onOpenHowToPlay();
              }}
            >
              ❓ HOW TO PLAY
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
