import React, { useState, useCallback, useEffect } from 'react';
import MainMenu from './components/MainMenu';
import GameCanvas from './components/GameCanvas';
import CharacterCustomizer from './components/CharacterCustomizer';
import HowToPlayModal from './components/HowToPlayModal';
import { STORAGE_KEYS } from './game/constants';
import { audioEngine } from './game/audio';

function readInitialBestScore() {
  try {
    const val = parseInt(localStorage.getItem(STORAGE_KEYS.BEST_SCORE), 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  // 'menu' | 'customizer' | 'playing'
  const [screen, setScreen] = useState('menu');
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [bestScore, setBestScore] = useState(readInitialBestScore);
  // Kept strictly in React memory (never persisted to localStorage or uploaded!)
  const [customFaceCanvas, setCustomFaceCanvas] = useState(null);

  const [audioSettings, setAudioSettings] = useState({
    musicEnabled: audioEngine.musicEnabled,
    sfxEnabled: audioEngine.sfxEnabled,
    volume: audioEngine.volume,
  });

  useEffect(() => {
    return () => {
      audioEngine.cleanup();
    };
  }, []);

  const handleToggleMusic = useCallback((enabled) => {
    audioEngine.setMusicEnabled(enabled);
    setAudioSettings((prev) => ({ ...prev, musicEnabled: enabled }));
  }, []);

  const handleToggleSfx = useCallback((enabled) => {
    audioEngine.setSfxEnabled(enabled);
    setAudioSettings((prev) => ({ ...prev, sfxEnabled: enabled }));
  }, []);

  const handleVolumeChange = useCallback((vol) => {
    audioEngine.setVolume(vol);
    setAudioSettings((prev) => ({ ...prev, volume: vol }));
  }, []);

  const handleStartGame = useCallback(() => {
    setShowHowToPlay(false);
    setScreen('playing');
  }, []);

  const handleOpenCustomizer = useCallback(() => {
    audioEngine.stopMusic();
    setShowHowToPlay(false);
    setScreen('customizer');
  }, []);

  const handleExitToMenu = useCallback(() => {
    audioEngine.stopMusic();
    setScreen('menu');
  }, []);

  const handleSaveFace = useCallback((faceCanvas) => {
    setCustomFaceCanvas(faceCanvas || null);
  }, []);

  const handleResetFace = useCallback(() => {
    setCustomFaceCanvas(null);
  }, []);

  const handlePlayFromCustomizer = useCallback((faceCanvas) => {
    setCustomFaceCanvas(faceCanvas || null);
    setScreen('playing');
  }, []);

  return (
    <main className="app-root">
      {screen === 'menu' && (
        <MainMenu
          bestScore={bestScore}
          customFaceCanvas={customFaceCanvas}
          audioSettings={audioSettings}
          onStartGame={handleStartGame}
          onOpenCustomizer={handleOpenCustomizer}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onVolumeChange={handleVolumeChange}
        />
      )}

      {screen === 'customizer' && (
        <CharacterCustomizer
          initialFaceCanvas={customFaceCanvas}
          onSaveFace={handleSaveFace}
          onResetFace={handleResetFace}
          onBack={handleExitToMenu}
          onPlayNow={handlePlayFromCustomizer}
        />
      )}

      {screen === 'playing' && (
        <GameCanvas
          customFaceCanvas={customFaceCanvas}
          audioSettings={audioSettings}
          onBestScoreUpdate={setBestScore}
          onExitToMenu={handleExitToMenu}
          onChangeSanta={handleOpenCustomizer}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onVolumeChange={handleVolumeChange}
        />
      )}

      {showHowToPlay && (
        <HowToPlayModal
          onClose={() => setShowHowToPlay(false)}
          onStartGame={handleStartGame}
        />
      )}
    </main>
  );
}
