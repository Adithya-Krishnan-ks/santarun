import { STORAGE_KEYS } from './constants';

/**
 * 16-bit Web Audio API Synthesizer for SANTA'S CHRISTMAS RUN.
 * Generates cheerful Christmas background chiptune music, sleigh bells,
 * and crisp retro sound effects with zero external audio dependencies.
 */
class ChristmasAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    const saved = this.loadSettings();
    this.musicEnabled = saved.musicEnabled;
    this.sfxEnabled = saved.sfxEnabled;
    this.volume = saved.volume;

    this.musicPlaying = false;
    this.shouldPlayMusic = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.tempoBpm = 148;

    // Cheerful 16-bit Christmas melody (Jingle Bells festive arrangement in C major)
    // Frequencies in Hz (0 = rest)
    this.melody = [
      // Phrase 1: Jingle bells, jingle bells, jingle all the way
      659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
      659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
      659.25, 0, 783.99, 0, 523.25, 0, 587.33, 0,
      659.25, 0, 0, 0, 0, 0, 0, 0,
      // Phrase 2: Oh what fun it is to ride
      698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0,
      698.46, 0, 659.25, 0, 659.25, 0, 659.25, 659.25,
      659.25, 0, 587.33, 0, 587.33, 0, 659.25, 0,
      587.33, 0, 0, 0, 783.99, 0, 0, 0,
      // Phrase 3: Jingle bells, jingle bells, jingle all the way
      659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
      659.25, 0, 659.25, 0, 659.25, 0, 0, 0,
      659.25, 0, 783.99, 0, 523.25, 0, 587.33, 0,
      659.25, 0, 0, 0, 0, 0, 0, 0,
      // Phrase 4: In a one-horse open sleigh!
      698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0,
      698.46, 0, 659.25, 0, 659.25, 0, 659.25, 659.25,
      783.99, 0, 783.99, 0, 698.46, 0, 587.33, 0,
      523.25, 0, 0, 0, 0, 0, 0, 0,
    ];

    this.bass = [
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 164.81, 0, 196.0, 0,
      174.61, 0, 220.0, 0, 174.61, 0, 220.0, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      146.83, 0, 196.0, 0, 146.83, 0, 196.0, 0,
      196.0, 0, 246.94, 0, 196.0, 0, 146.83, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      130.81, 0, 196.0, 0, 164.81, 0, 196.0, 0,
      174.61, 0, 220.0, 0, 174.61, 0, 220.0, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
      196.0, 0, 246.94, 0, 196.0, 0, 146.83, 0,
      130.81, 0, 196.0, 0, 130.81, 0, 0, 0,
    ];
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          musicEnabled: parsed.musicEnabled ?? true,
          sfxEnabled: parsed.sfxEnabled ?? true,
          volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.7,
        };
      }
    } catch {
      // ignore storage errors
    }
    return { musicEnabled: true, sfxEnabled: true, volume: 0.7 };
  }

  saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify({
          musicEnabled: this.musicEnabled,
          sfxEnabled: this.sfxEnabled,
          volume: this.volume,
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volume, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.22 : 0, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.5 : 0, now, 0.02);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    this.saveSettings();
    this.applyVolumes();
    if (!this.musicEnabled) {
      this.pauseSequencer();
    } else if (this.shouldPlayMusic && !this.musicPlaying) {
      const ctx = this.ensureContext();
      if (ctx) {
        this.musicPlaying = true;
        this.scheduleNextMusicStep();
      }
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this.saveSettings();
    this.applyVolumes();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    this.saveSettings();
    this.applyVolumes();
  }

  setTempo(bpm) {
    this.tempoBpm = Math.max(128, Math.min(188, bpm));
  }

  playTone(freq, duration, type = 'square', gainVal = 0.25, dest = 'sfx', delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (dest === 'sfx' && !this.sfxEnabled) return;
    if (dest === 'music' && !this.musicEnabled) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gainVal), now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(dest === 'music' ? this.musicGain : this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSleighBell(gainVal = 0.08, dest = 'music') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (dest === 'music' && !this.musicEnabled) return;
    if (dest === 'sfx' && !this.sfxEnabled) return;

    const now = ctx.currentTime;
    // Metallic shimmer using high-frequency sine partials + short filtered noise burst
    const freqs = [3951, 5274, 6644];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + idx * 37, now);
      g.gain.setValueAtTime(gainVal * 0.35, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(g);
      g.connect(dest === 'music' ? this.musicGain : this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.1);
    });
  }

  startMusic() {
    this.shouldPlayMusic = true;
    if (!this.musicEnabled || this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.applyVolumes();
    this.musicPlaying = true;
    this.scheduleNextMusicStep();
  }

  pauseSequencer() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  scheduleNextMusicStep() {
    if (!this.musicPlaying || !this.musicEnabled) return;
    const stepMs = (60 / this.tempoBpm / 2) * 1000; // eighth-note steps
    const idx = this.stepIndex % this.melody.length;

    const mel = this.melody[idx];
    const bas = this.bass[idx];

    if (mel > 0) {
      this.playTone(mel, (stepMs / 1000) * 1.4, 'square', 0.22, 'music');
    }
    if (bas > 0) {
      this.playTone(bas, (stepMs / 1000) * 1.6, 'triangle', 0.28, 'music');
    }
    if (idx % 4 === 2) {
      this.playSleighBell(0.09, 'music');
    }

    this.stepIndex = (this.stepIndex + 1) % this.melody.length;
    this.musicTimer = window.setTimeout(() => this.scheduleNextMusicStep(), stepMs);
  }

  stopMusic() {
    this.shouldPlayMusic = false;
    this.pauseSequencer();
  }

  // ---- GAMEPLAY SOUND EFFECTS ----
  playJump() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxEnabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.13);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
    this.playSleighBell(0.14, 'sfx');
  }

  playGiftCollect() {
    if (!this.sfxEnabled) return;
    this.playTone(783.99, 0.08, 'square', 0.22, 'sfx', 0);
    this.playTone(1046.5, 0.12, 'square', 0.24, 'sfx', 0.055);
    this.playTone(1318.5, 0.16, 'triangle', 0.26, 'sfx', 0.11);
  }

  playElfCollect() {
    if (!this.sfxEnabled) return;
    // Magical descending-then-sparkling slowdown fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n, 0.14, 'triangle', 0.26, 'sfx', i * 0.05);
    });
    this.playSleighBell(0.24, 'sfx');
  }

  playLevelUp() {
    if (!this.sfxEnabled) return;
    this.playTone(587.33, 0.09, 'square', 0.2, 'sfx', 0);
    this.playTone(739.99, 0.09, 'square', 0.2, 'sfx', 0.08);
    this.playTone(880.0, 0.12, 'square', 0.22, 'sfx', 0.16);
    this.playTone(1174.66, 0.24, 'square', 0.24, 'sfx', 0.24);
  }

  playCrash() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxEnabled) return;
    const now = ctx.currentTime;
    // Low descending sawtooth thud
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.34);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.38);

    // Crunch noise burst
    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.26, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    noise.connect(ng);
    ng.connect(this.sfxGain);
    noise.start(now);
  }

  playClick() {
    if (!this.sfxEnabled) return;
    this.playTone(620, 0.045, 'square', 0.14, 'sfx', 0);
    this.playTone(880, 0.055, 'triangle', 0.14, 'sfx', 0.03);
  }

  cleanup() {
    this.stopMusic();
  }
}

export const audioEngine = new ChristmasAudioEngine();
