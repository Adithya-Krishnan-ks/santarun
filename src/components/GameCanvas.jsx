import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GAME_WIDTH, GAME_HEIGHT } from '../game/constants';
import { GameEngine } from '../game/engine';
import GameHUD from './GameHUD';
import PauseMenu from './PauseMenu';
import GameOver from './GameOver';

export default function GameCanvas({
  customFaceCanvas,
  audioSettings,
  onBestScoreUpdate,
  onExitToMenu,
  onChangeSanta,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  const [hud, setHud] = useState({
    state: 'playing',
    score: 0,
    bestScore: 0,
    isNewBest: false,
    level: 1,
    gifts: 0,
    elves: 0,
    speedMultiplier: 1,
    slowdownActive: false,
    slowdownRemaining: 0,
    slowdownProgress: 0,
  });

  // Boot the GameEngine on mount and clean up thoroughly on unmount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, {
      onStateUpdate: (snapshot) => {
        setHud(snapshot);
        if (onBestScoreUpdate) {
          onBestScoreUpdate(snapshot.bestScore);
        }
      },
    });
    engine.setCustomFace(customFaceCanvas);
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep custom face synced if updated
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setCustomFace(customFaceCanvas);
    }
  }, [customFaceCanvas]);

  const handleJump = useCallback(() => {
    engineRef.current?.triggerJump();
  }, []);

  const handleDuckStart = useCallback(() => {
    engineRef.current?.setDucking(true);
  }, []);

  const handleDuckEnd = useCallback(() => {
    engineRef.current?.setDucking(false);
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.restart();
  }, []);

  // Desktop keyboard controls: SPACE / ArrowUp (Jump), ArrowDown (Duck), ESC (Pause/Resume)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (engineRef.current?.state === 'playing') {
          engineRef.current.triggerJump();
        } else if (engineRef.current?.state === 'gameover') {
          engineRef.current.restart();
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        engineRef.current?.setDucking(true);
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (engineRef.current?.state === 'playing') {
          engineRef.current.pause();
        } else if (engineRef.current?.state === 'paused') {
          engineRef.current.resume();
        }
      }
    };

    const onKeyUp = (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        engineRef.current?.setDucking(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Tap anywhere on canvas to jump on mobile/desktop pointer
  const handleCanvasPointerDown = (e) => {
    if (hud.state !== 'playing') return;
    e.preventDefault();
    handleJump();
  };

  return (
    <div className="game-screen">
      <div className="game-stage-shell">
        <GameHUD
          hud={hud}
          audioSettings={audioSettings}
          onPause={handlePause}
          onToggleMusic={onToggleMusic}
          onToggleSfx={onToggleSfx}
        />

        <div className="canvas-frame">
          <canvas
            ref={canvasRef}
            width={GAME_WIDTH}
            height={GAME_HEIGHT}
            className="game-canvas"
            onPointerDown={handleCanvasPointerDown}
          />
        </div>

        {hud.state === 'paused' && (
          <PauseMenu
            audioSettings={audioSettings}
            onResume={handleResume}
            onRestart={handleRestart}
            onMainMenu={onExitToMenu}
            onToggleMusic={onToggleMusic}
            onToggleSfx={onToggleSfx}
            onVolumeChange={onVolumeChange}
          />
        )}

        {hud.state === 'gameover' && (
          <GameOver
            stats={hud}
            onPlayAgain={handleRestart}
            onMainMenu={onExitToMenu}
            onChangeSanta={onChangeSanta}
          />
        )}

        {/* Dedicated Controls Bar below canvas (never overlaps gameplay!) */}
        <div className="controls-bar">
          <div className="desktop-hints">
            <span>
              <kbd>SPACE</kbd> / <kbd>↑</kbd> Jump
            </span>
            <span>
              <kbd>↓</kbd> Duck
            </span>
            <span>
              <kbd>ESC</kbd> Pause
            </span>
            <span className="speed-badge">
              SPEED {hud.speedMultiplier.toFixed(2)}x
            </span>
          </div>

          <div className="touch-controls">
            <button
              type="button"
              className="touch-btn touch-duck"
              onPointerDown={(e) => {
                e.preventDefault();
                handleDuckStart();
              }}
              onPointerUp={handleDuckEnd}
              onPointerLeave={handleDuckEnd}
              onPointerCancel={handleDuckEnd}
            >
              ⬇ DUCK
            </button>
            <button
              type="button"
              className="touch-btn touch-jump"
              onPointerDown={(e) => {
                e.preventDefault();
                handleJump();
              }}
            >
              ⬆ JUMP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
