import React from 'react';
import { audioEngine } from '../game/audio';

export default function HowToPlayModal({ onClose, onStartGame }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="How to play">
      <div className="modal-card howto-card">
        <h2 className="modal-title">HOW TO PLAY</h2>

        <div className="howto-sections">
          <div className="howto-item">
            <span className="howto-badge badge-red">CONTROLS</span>
            <ul>
              <li>
                <strong>Desktop:</strong> Press <kbd>SPACE</kbd> or <kbd>↑</kbd> to Jump,{' '}
                <kbd>↓</kbd> to Duck / Fast-Drop, and <kbd>ESC</kbd> to Pause.
              </li>
              <li>
                <strong>Mobile / Touch:</strong> Tap anywhere on the game screen or press the
                on-screen <strong>JUMP</strong> button.
              </li>
            </ul>
          </div>

          <div className="howto-item">
            <span className="howto-badge badge-green">OBSTACLES &amp; LEVELS</span>
            <ul>
              <li>
                Jump over snowy pine trees! From <strong>Level 2+</strong>, watch out for
                head-height <strong>flying snowballs</strong> — hold <strong>DUCK</strong> (
                <kbd>↓</kbd>) to slide safely underneath them, or press <kbd>↓</kbd> in
                mid-air to <strong>fast-drop</strong> back to the ground!
              </li>
              <li>
                Every <strong>200 points</strong>, you advance a level and Santa runs faster
                up to a fair max cap.
              </li>
            </ul>
          </div>

          <div className="howto-item">
            <span className="howto-badge badge-gold">COLLECTIBLES</span>
            <ul>
              <li>
                <strong>🎁 Christmas Gifts:</strong> Grab colourful floating presents for{' '}
                <strong>+10 POINTS</strong> each!
              </li>
              <li>
                <strong>🧝 Falling Elves:</strong> Catch parachuting elves to grow your Elf
                Counter and slow the game back to the <strong>previous level&apos;s speed for 5
                seconds</strong>!
              </li>
            </ul>
          </div>

          <div className="howto-item">
            <span className="howto-badge badge-blue">PERSONALISE SANTA</span>
            <ul>
              <li>
                Upload a photo before playing to put <strong>your own face</strong> inside
                Santa&apos;s hat and beard right in the game (100% private, stays in your browser).
              </li>
            </ul>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn-pixel btn-blue"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
          >
            CLOSE
          </button>
          <button
            type="button"
            className="btn-pixel btn-red"
            onClick={() => {
              audioEngine.playClick();
              onStartGame();
            }}
          >
            START GAME
          </button>
        </div>
      </div>
    </div>
  );
}
