import React, { useEffect, useRef, useState } from 'react';
import { drawRunningSantaHero, drawSantaSleigh, getGiftSprites } from '../game/sprites';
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
  const bgCanvasRef = useRef(null);
  const [showAudioPopover, setShowAudioPopover] = useState(false);

  // Live animated Christmas Start Screen Canvas:
  // Continuous falling snow, floating colourful gifts & golden sparkles,
  // flying Santa sleigh + reindeer across the blue sky, and animated running Santa hero!
  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const giftSprites = getGiftSprites();

    const W = 960;
    const H = 540;
    canvas.width = W;
    canvas.height = H;

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Continuous falling snow particles across entire start screen
    const snowflakes = Array.from({ length: 110 }, (_, i) => {
      const layer = (i % 10) / 10;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: layer < 0.45 ? 2.5 : layer < 0.8 ? 4 : 6,
        vy: (28 + layer * 56) * (reducedMotion ? 0.5 : 1),
        vx: -14 - layer * 22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + layer * 0.45,
      };
    });

    // Subtle decorative golden coins / festive orbs echoing the reference layout
    const coins = [
      { x: 240, y: 382, r: 14, phase: 0.2 },
      { x: 288, y: 315, r: 15, phase: 1.4 },
      { x: 350, y: 358, r: 14, phase: 2.5 },
    ];

    // Colourful pixel gift boxes along the snowy hill
    const hillGifts = [
      { x: 235, y: 424, spriteIdx: 0, phase: 0.4 }, // red
      { x: 355, y: 414, spriteIdx: 4, phase: 1.8 }, // green
      { x: 495, y: 414, spriteIdx: 2, phase: 3.0 }, // yellow
    ];

    let rafId = null;
    let lastTs = performance.now();
    let time = 0;
    let santaFrame = 0;
    let santaFrameTimer = 0;
    let sleighX = -260;

    const render = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      time += dt;

      santaFrameTimer += dt;
      if (santaFrameTimer >= 0.14) {
        santaFrameTimer -= 0.14;
        santaFrame = (santaFrame + 1) % 4;
      }

      // Flying background Santa sleigh & reindeer gliding across the starry snowy sky
      sleighX += (reducedMotion ? 28 : 66) * dt;
      if (sleighX > W + 140) {
        sleighX = -260;
      }

      ctx.imageSmoothingEnabled = false;

      // 1. Vibrant festive blue sky (faithful to user's attached start screen!)
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1462db');
      sky.addColorStop(0.58, '#1d74eb');
      sky.addColorStop(1, '#2b86f7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft twinkling sky stars & distant moon
      for (let i = 0; i < 24; i++) {
        const sx = (i * 89 + 40) % W;
        const sy = 22 + ((i * 47) % 190);
        const a = 0.28 + 0.45 * Math.sin(time * 2.2 + i);
        ctx.fillStyle = `rgba(255, 249, 219, ${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, i % 4 === 0 ? 4 : 2, i % 4 === 0 ? 4 : 2);
      }

      // Subtle layered pixel pine silhouettes near horizon
      ctx.fillStyle = 'rgba(13, 66, 150, 0.32)';
      for (let px = 20; px < W; px += 46) {
        const th = 42 + ((px * 13) % 34);
        const by = H - 80;
        for (let r = 0; r < th; r += 6) {
          const tw = Math.max(6, Math.round((1 - r / th) * 34));
          ctx.fillRect(px - Math.floor(tw / 2), by - r, tw, 6);
        }
      }

      // 2. Animated Santa & Reindeer Sleigh soaring softly across mid-upper sky
      const sleighY = 212 + Math.sin(time * 2.1) * 8;
      ctx.save();
      ctx.globalAlpha = 0.92;
      drawSantaSleigh(ctx, sleighX, sleighY, {
        frame: santaFrame,
        isJumping: true,
        customFaceCanvas,
        scale: 1.45,
      });
      ctx.restore();

      // 3. Back layer falling snow
      for (let i = 0; i < snowflakes.length; i++) {
        const s = snowflakes[i];
        s.phase += dt * 1.9;
        s.y += s.vy * dt;
        s.x += (s.vx + Math.sin(s.phase) * 14) * dt;
        if (s.y > H + 10) {
          s.y = -10;
          s.x = Math.random() * (W + 80);
        }
        if (s.x < -12) {
          s.x = W + 10;
          s.y = Math.random() * H;
        }
        if (s.r <= 4) {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Floating golden coins / sparkles (matching attached layout)
      for (const c of coins) {
        const cy = c.y + Math.sin(time * 2.8 + c.phase) * 6;
        ctx.fillStyle = 'rgba(255, 212, 59, 0.25)';
        ctx.beginPath();
        ctx.arc(c.x, cy, c.r + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(c.x, cy, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3bf';
        ctx.fillRect(Math.round(c.x - 5), Math.round(cy - 6), 5, 5);
      }

      // 5. Sweeping curved snowy ground hill at bottom (just like reference image!)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H - 72);
      ctx.quadraticCurveTo(W * 0.5, H - 146, W, H - 72);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Subtle icy blue ridge highlight along snow curve
      ctx.strokeStyle = '#d4ecff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, H - 70);
      ctx.quadraticCurveTo(W * 0.5, H - 144, W, H - 70);
      ctx.stroke();

      // 6. Colourful pixel gift boxes resting & bouncing near the snowy ridge
      for (const g of hillGifts) {
        const sprite = giftSprites[g.spriteIdx];
        const gy = g.y + Math.sin(time * 3.4 + g.phase) * 4;
        ctx.drawImage(sprite, g.x, Math.round(gy), 42, 36);
      }

      // 7. Animated Hero Pixel-Art Santa running cheerfully on the right side!
      drawRunningSantaHero(
        ctx,
        618,
        242 + Math.sin(time * 6) * 2,
        santaFrame,
        customFaceCanvas,
        6.2
      );

      // 8. Lush festive green pine bushes framing bottom-left & bottom-right corners
      const drawBush = (cx, cy, r, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      };
      // Left corner bushes
      drawBush(46, H - 96, 68, '#179b47');
      drawBush(136, H - 48, 62, '#1db453');
      drawBush(24, H - 28, 56, '#13823b');
      // Right corner bushes
      drawBush(W - 36, H - 112, 74, '#179b47');
      drawBush(W - 64, H - 46, 64, '#1db453');
      drawBush(W - 8, H - 30, 52, '#13823b');

      // 9. Foreground large falling snow particles
      for (let i = 0; i < snowflakes.length; i++) {
        const s = snowflakes[i];
        if (s.r > 4) {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [customFaceCanvas]);

  const soundIsOn = audioSettings.musicEnabled || audioSettings.sfxEnabled;

  const handleQuickSoundToggle = () => {
    const next = !soundIsOn;
    onToggleMusic(next);
    onToggleSfx(next);
    if (next) audioEngine.playClick();
  };

  return (
    <div className="start-screen">
      <canvas ref={bgCanvasRef} className="start-bg-canvas" aria-hidden="true" />

      <div className="start-overlay">
        {/* Top bar: Best Score + Sound Controls */}
        <header className="start-topbar">
          <div className="best-score-pill" title="Your highest score saved in this browser">
            <span className="pill-star" aria-hidden="true">★</span>
            <span>BEST SCORE: {String(bestScore).padStart(5, '0')}</span>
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
