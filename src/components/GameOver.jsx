import React from 'react';
import { audioEngine } from '../game/audio';

export default function GameOver({
  stats,
  onPlayAgain,
  onMainMenu,
  onChangeSanta,
}) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Game Over">
      <div className="modal-card gameover-card">
        <h2 className="modal-title gameover-title">GAME OVER</h2>
        {stats.isNewBest && (
          <div className="new-best-ribbon">★ NEW BEST SCORE! ★</div>
        )}

        <div className="gameover-stats-grid">
          <div className="stat-box stat-primary">
            <span className="stat-label">FINAL SCORE</span>
            <span className="stat-value">{stats.score}</span>
          </div>

          <div className="stat-box stat-gold">
            <span className="stat-label">BEST SCORE</span>
            <span className="stat-value">{stats.bestScore}</span>
          </div>

          <div className="stat-box">
            <span className="stat-label">LEVEL REACHED</span>
            <span className="stat-value">{stats.level}</span>
          </div>

          <div className="stat-box">
            <span className="stat-label">🎁 GIFTS</span>
            <span className="stat-value">{stats.gifts}</span>
          </div>

          <div className="stat-box stat-wide">
            <span className="stat-label">🧝 ELVES COLLECTED</span>
            <span className="stat-value">{stats.elves}</span>
          </div>
        </div>

        <div className="modal-stack-actions">
          <button
            type="button"
            className="btn-pixel btn-red btn-lg"
            onClick={() => {
              audioEngine.playClick();
              onPlayAgain();
            }}
          >
            ↻ PLAY AGAIN
          </button>

          <div className="modal-row-actions">
            <button
              type="button"
              className="btn-pixel btn-gold"
              onClick={() => {
                audioEngine.playClick();
                onChangeSanta();
              }}
            >
              🎅 CHANGE SANTA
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
    </div>
  );
}
