import React from 'react';
import { audioEngine } from '../game/audio';

export default function PauseMenu({
  audioSettings,
  onResume,
  onRestart,
  onMainMenu,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
}) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Game Paused">
      <div className="modal-card pause-card">
        <h2 className="modal-title">PAUSED</h2>
        <p className="modal-sub">Take a sip of hot cocoa! All timers are frozen.</p>

        <div className="pause-audio-box">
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
            <span>VOLUME {Math.round(audioSettings.volume * 100)}%</span>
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

        <div className="modal-stack-actions">
          <button
            type="button"
            className="btn-pixel btn-red"
            onClick={() => {
              audioEngine.playClick();
              onResume();
            }}
          >
            ▶ RESUME
          </button>
          <button
            type="button"
            className="btn-pixel btn-gold"
            onClick={() => {
              audioEngine.playClick();
              onRestart();
            }}
          >
            ↻ RESTART
          </button>
          <button
            type="button"
            className="btn-pixel btn-blue"
            onClick={() => {
              audioEngine.playClick();
              onMainMenu();
            }}
          >
            🏠 MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
