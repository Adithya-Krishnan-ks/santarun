import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from './constants';
import { ParallaxBackground } from './background';
import { Player } from './player';
import { ObstacleManager } from './obstacles';
import { CollectibleManager } from './collectibles';
import { ElfManager } from './elf';
import { DifficultyManager } from './difficulty';
import { ScoreManager } from './scoring';
import { ParticleSystem } from './particles';
import { checkAABB } from './collision';
import { audioEngine } from './audio';

export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;
    this.viewWidth = canvas.width || GAME_WIDTH;
    this.viewHeight = canvas.height || GAME_HEIGHT;
    this.topExtra = 0;
    this.bottomExtra = 0;

    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.background = new ParallaxBackground();
    this.player = new Player();
    this.obstacles = new ObstacleManager();
    this.collectibles = new CollectibleManager();
    this.elves = new ElfManager();
    this.difficulty = new DifficultyManager();
    this.scoring = new ScoreManager();
    this.particles = new ParticleSystem(this.reducedMotion);

    this.state = 'idle'; // 'playing' | 'paused' | 'gameover' | 'idle'
    this.rafId = null;
    this.lastTimestamp = 0;
    this.hudSyncTimer = 0;

    // Screen shake & banners
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.levelBannerTimer = 0;
    this.levelBannerText = '';

    this.boundLoop = this.loop.bind(this);
    this.boundVisibility = this.handleVisibilityChange.bind(this);
  }

  setCustomFace(faceCanvas) {
    this.player.setCustomFace(faceCanvas);
  }

  /**
   * Dynamically adapts the canvas logical viewport to match the exact aspect ratio
   * of desktop, laptop, tablet, mobile portrait, or mobile landscape with ZERO stretching!
   */
  setViewportSize(cssWidth, cssHeight) {
    if (!cssWidth || !cssHeight) return;
    const aspect = cssWidth / cssHeight;

    let logicalW;
    let logicalH;

    if (aspect < 1.05) {
      // Portrait / square phone: keep ~430 logical width so Santa & trees are LARGE and easy to see,
      // and expand logical height naturally to match the tall phone screen with zero distortion!
      logicalW = 430;
      logicalH = Math.round(Math.max(GAME_HEIGHT, Math.min(860, logicalW / aspect)));
    } else {
      // Landscape phone / tablet / desktop: keep logical height crisp at GAME_HEIGHT (450)
      // and expand logical width smoothly up to 960!
      logicalH = GAME_HEIGHT;
      logicalW = Math.round(Math.max(460, Math.min(GAME_WIDTH, logicalH * aspect)));
    }

    const extraH = Math.max(0, logicalH - GAME_HEIGHT);
    // Put ~76% of extra vertical space into starry snowy sky and ~24% into crisp snow ground
    const topExtra = Math.round(extraH * 0.76);
    const bottomExtra = extraH - topExtra;

    const sizeChanged =
      logicalW !== this.viewWidth ||
      logicalH !== this.viewHeight ||
      this.canvas.width !== logicalW ||
      this.canvas.height !== logicalH;

    this.viewWidth = logicalW;
    this.viewHeight = logicalH;
    this.topExtra = topExtra;
    this.bottomExtra = bottomExtra;
    this.player.setViewportWidth(logicalW);

    if (sizeChanged) {
      this.canvas.width = logicalW;
      this.canvas.height = logicalH;
      if (this.state === 'paused' || this.state === 'gameover') {
        this.render();
      }
    }
  }

  start() {
    this.resetGame();
    this.state = 'playing';
    audioEngine.startMusic();
    document.addEventListener('visibilitychange', this.boundVisibility);

    this.lastTimestamp = performance.now();
    this.emitSnapshot();
    this.scheduleLoop();
  }

  resetGame() {
    this.background.reset();
    this.player.reset();
    this.player.setViewportWidth(this.viewWidth);
    this.obstacles.reset();
    this.collectibles.reset();
    this.elves.reset();
    this.difficulty.reset();
    this.scoring.reset();
    this.particles.resetBursts();

    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.levelBannerTimer = 0;
    this.levelBannerText = '';
    this.hudSyncTimer = 0;
    audioEngine.setTempo(148);
  }

  restart() {
    this.resetGame();
    this.state = 'playing';
    audioEngine.startMusic();
    this.lastTimestamp = performance.now();
    this.emitSnapshot();
    this.scheduleLoop();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    audioEngine.stopMusic();
    this.emitSnapshot();
    this.render();
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.lastTimestamp = performance.now();
    audioEngine.startMusic();
    this.emitSnapshot();
    this.scheduleLoop();
  }

  triggerJump() {
    if (this.state !== 'playing') return;
    this.player.requestJump();
  }

  setDucking(ducking) {
    if (this.state !== 'playing') return;
    this.player.setDucking(ducking);
  }

  handleVisibilityChange() {
    if (document.hidden && this.state === 'playing') {
      this.pause();
    }
  }

  scheduleLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(this.boundLoop);
  }

  loop(timestamp) {
    this.rafId = null;
    if (this.state === 'idle') return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    // Clamp delta time to prevent physics tunneling on lag spikes
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    if (this.state === 'playing') {
      this.updatePlaying(dt);
    } else if (this.state === 'gameover') {
      // Keep gentle snowfall & crash burst settling after collision
      this.updateGameOverEffects(dt);
    }

    this.render();

    if (this.state === 'playing' || this.state === 'gameover') {
      this.rafId = requestAnimationFrame(this.boundLoop);
    }
  }

  updatePlaying(dt) {
    const scoreBefore = this.scoring.getScore();
    this.difficulty.update(dt, scoreBefore);

    if (this.difficulty.justLeveledUp) {
      audioEngine.playLevelUp();
      this.levelBannerText = `LEVEL ${this.difficulty.level}!`;
      this.levelBannerTimer = 2.0;
      this.particles.spawnFloatingText(
        this.player.x + 36,
        this.player.y - 14,
        `LEVEL ${this.difficulty.level}!`,
        '#ffd43b',
        1.35
      );
    }

    const speed = this.difficulty.currentSpeed;
    const speedMult = this.difficulty.getSpeedMultiplier();

    // Slightly adapt Christmas music tempo with speed (and slow gently during elf power-up!)
    audioEngine.setTempo(142 + (speedMult - 1) * 34);

    // Update world systems
    this.background.update(dt, speed);

    const jumped = this.player.update(dt, speed);
    if (jumped) {
      audioEngine.playJump();
    }

    if (this.player.isGrounded) {
      this.particles.emitSleighSnowSpray(this.player.x + 12, GROUND_Y - 2, speed);
    }

    this.obstacles.update(dt, speed, this.difficulty.level, this.viewWidth);
    this.collectibles.update(dt, speed, this.obstacles.obstacles, this.viewWidth);
    this.elves.update(dt, speed, this.viewWidth);
    this.particles.update(dt, speed, this.viewWidth, this.topExtra, this.bottomExtra);
    this.scoring.update(dt, speedMult);

    if (this.levelBannerTimer > 0) {
      this.levelBannerTimer = Math.max(0, this.levelBannerTimer - dt);
    }

    // ---- COLLISION CHECKS ----
    const obsPlayerBox = this.player.getObstacleHitbox();
    for (let i = 0; i < this.obstacles.obstacles.length; i++) {
      const obs = this.obstacles.obstacles[i];
      if (checkAABB(obsPlayerBox, this.obstacles.getHitbox(obs))) {
        this.handleCrash();
        return;
      }
    }

    const collectBox = this.player.getCollectHitbox();
    // Collect Christmas Gifts (+10 points)
    for (let i = 0; i < this.collectibles.gifts.length; i++) {
      const gift = this.collectibles.gifts[i];
      if (!gift.collected && checkAABB(collectBox, gift)) {
        gift.collected = true;
        this.scoring.addGift();
        audioEngine.playGiftCollect();
        this.particles.emitGiftSparkle(
          gift.x + gift.width / 2,
          gift.y + gift.height / 2,
          gift.accentColor
        );
        this.emitSnapshot();
      }
    }

    // Collect Falling Elves (separate counter + 5s previous-level speed slowdown)
    for (let i = 0; i < this.elves.elves.length; i++) {
      const elf = this.elves.elves[i];
      if (!elf.collected && checkAABB(collectBox, this.elves.getHitbox(elf))) {
        elf.collected = true;
        this.scoring.addElf();
        this.difficulty.activateElfSlowdown();
        audioEngine.playElfCollect();
        this.particles.emitElfCollect(
          elf.x + elf.width / 2,
          elf.y + elf.height / 2
        );
        this.emitSnapshot();
      }
    }

    // Periodic HUD sync (~15 Hz for snappy smooth score & countdown bar without React thrash)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.emitSnapshot();
    }
  }

  updateGameOverEffects(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    this.particles.update(dt, 0, this.viewWidth, this.topExtra, this.bottomExtra);
  }

  handleCrash() {
    this.state = 'gameover';
    this.player.crashed = true;
    this.scoring.syncBest();
    audioEngine.stopMusic();
    audioEngine.playCrash();

    if (!this.reducedMotion) {
      this.shakeTimer = 0.36;
      this.shakeIntensity = 9;
    }

    this.particles.emitCrashBurst(
      this.player.x + this.player.width * 0.65,
      this.player.y + this.player.height * 0.55
    );
    this.emitSnapshot();
  }

  emitSnapshot() {
    if (this.callbacks.onStateUpdate) {
      this.callbacks.onStateUpdate({
        state: this.state,
        score: this.scoring.getScore(),
        bestScore: this.scoring.bestScore,
        isNewBest: this.scoring.isNewBest,
        level: this.difficulty.level,
        gifts: this.scoring.giftsCollected,
        elves: this.scoring.elvesCollected,
        speedMultiplier: this.difficulty.getSpeedMultiplier(),
        slowdownActive: this.difficulty.slowdownActive,
        slowdownRemaining: this.difficulty.slowdownTimer,
        slowdownProgress: this.difficulty.getSlowdownProgress(),
        levelBannerText: this.levelBannerTimer > 0 ? this.levelBannerText : '',
      });
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Subtle screen shake on collision
    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.36);
      const sx = Math.round((Math.random() - 0.5) * mag * 2);
      const sy = Math.round((Math.random() - 0.5) * mag * 2);
      ctx.translate(sx, sy);
    }

    // Translate world vertically so GROUND_Y = 382 aligns cleanly with tall portrait screens!
    if (this.topExtra > 0) {
      ctx.translate(0, this.topExtra);
    }

    // 1. Sky + Parallax forest + snowy ground
    this.background.render(
      ctx,
      this.difficulty.slowdownActive,
      this.viewWidth,
      this.topExtra,
      this.bottomExtra
    );

    // 2. Background layer snowfall
    this.particles.renderSnow(ctx, 'back');

    // 3. Obstacles (pine trees & duckable snowballs)
    this.obstacles.render(ctx);

    // 4. Collectibles (gifts + falling elves)
    this.collectibles.render(ctx);
    this.elves.render(ctx);

    // 5. Player (running Santa + gift sack + optional custom face)
    this.player.render(ctx);

    // 6. Sparkles, popups & foreground snowfall
    this.particles.renderEffects(ctx);
    this.particles.renderSnow(ctx, 'front');

    // 7. Brief festive pixel Level-Up Banner
    if (this.levelBannerTimer > 0 && this.state === 'playing') {
      const alpha = Math.min(1, this.levelBannerTimer / 0.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 20px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1a1c2c';
      ctx.fillText(this.levelBannerText, this.viewWidth / 2 + 3, 88 + 3);
      ctx.fillStyle = '#ffd43b';
      ctx.fillText(this.levelBannerText, this.viewWidth / 2, 88);
      ctx.restore();
    }

    ctx.restore();
  }

  destroy() {
    this.state = 'idle';
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    document.removeEventListener('visibilitychange', this.boundVisibility);
    audioEngine.stopMusic();
  }
}
