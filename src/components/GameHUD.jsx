import React from 'react';
import { audioEngine } from '../game/audio';

export default function GameHUD({
  hud,
  audioSettings,
  onPause,
  onToggleMusic,
  onToggleSfx,
}) {
  const soundOn = audioSettings.musicEnabled || audioSettings.sfxEnabled;

  return (
    <div className="game-hud">
      <div className="hud-stats">
        <div className="hud-chip hud-score">
          <span className="hud-label">SCORE</span>
          <span className="hud-val">{String(hud.score).padStart(5, '0')}</span>
        </div>

        <div className="hud-chip hud-best">
          <span className="hud-label">BEST</span>
          <span className="hud-val">{String(hud.bestScore).padStart(5, '0')}</span>
        </div>

        <div className="hud-chip hud-level">
          <span className="hud-label">LVL</span>
          <span className="hud-val">{hud.level}</span>
        </div>

        <div className="hud-chip hud-gifts" title="Gifts Collected (+10 pts each)">
          <span className="hud-label">🎁 GIFTS</span>
          <span className="hud-val">{hud.gifts}</span>
        </div>

        <div className="hud-chip hud-elves" title="Elves Collected">
          <span className="hud-label">🧝 ELVES</span>
          <span className="hud-val">{hud.elves}</span>
        </div>
      </div>

      <div className="hud-actions">
        <button
          type="button"
          className="hud-icon-btn"
          onClick={() => {
            const next = !soundOn;
            onToggleMusic(next);
            onToggleSfx(next);
            if (next) audioEngine.playClick();
          }}
          title={soundOn ? 'Mute Sound' : 'Unmute Sound'}
          aria-label={soundOn ? 'Mute Sound' : 'Unmute Sound'}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>

        <button
          type="button"
          className="hud-icon-btn hud-pause-btn"
          onClick={() => {
            audioEngine.playClick();
            onPause();
          }}
          title="Pause (ESC)"
          aria-label="Pause Game"
        >
          ⏸
        </button>
      </div>

      {/* Temporary Elf Slowdown Power-Up Indicator with 5-second countdown */}
      {hud.slowdownActive && (
        <div className="elf-powerup-banner" role="status" aria-live="polite">
          <div className="elf-powerup-header">
            <span>🧝 ELF SLOWDOWN ACTIVE!</span>
            <span>{hud.slowdownRemaining.toFixed(1)}s</span>
          </div>
          <div className="elf-progress-track">
            <div
              className="elf-progress-fill"
              style={{ width: `${Math.round(hud.slowdownProgress * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
