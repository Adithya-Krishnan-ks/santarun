import { GAME_WIDTH, GROUND_Y } from './constants';
import { getPineTreeSprites } from './sprites';

export class ObstacleManager {
  constructor() {
    this.sprites = getPineTreeSprites();
    this.obstacles = [];
    this.spawnTimer = 1.1;
  }

  reset() {
    this.obstacles = [];
    this.spawnTimer = 1.25; // generous grace time at start of run
  }

  spawnTree(level, speed) {
    // Filter variants by level so Level 1 starts approachable, higher levels unlock tall/twin trees
    let pool = this.sprites.filter((s) => s.size === 'small' || s.size === 'medium');
    if (level >= 2) {
      pool = this.sprites.filter((s) => s.size !== 'twin');
    }
    if (level >= 3) {
      pool = this.sprites;
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const x = GAME_WIDTH + 30;
    const y = GROUND_Y - chosen.height + 2;

    this.obstacles.push({
      x,
      y,
      width: chosen.width,
      height: chosen.height,
      size: chosen.size,
      canvas: chosen.canvas,
    });

    // Compute fair next spawn interval based on current speed:
    // Guarantees player finishes jump (~0.71s) + comfortable reaction buffer!
    const jumpAirTime = 0.72;
    const reactionBuffer = Math.max(0.42, 0.85 - (level - 1) * 0.05);
    const minInterval = jumpAirTime + reactionBuffer;
    const maxInterval = minInterval + Math.max(0.65, 1.25 - (level - 1) * 0.06);

    // Ensure minimum pixel gap scales cleanly with speed so twin trees never feel unfair
    const extraTwinDelay = chosen.size === 'twin' ? 0.22 : 0;
    const speedFactor = Math.max(0.82, 275 / speed);
    this.spawnTimer =
      (minInterval + Math.random() * (maxInterval - minInterval)) *
        (0.55 + 0.45 * speedFactor) +
      extraTwinDelay;
  }

  update(dt, speed, level) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTree(level, speed);
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= speed * dt;
      if (obs.x + obs.width < -60) {
        this.obstacles.splice(i, 1);
      }
    }
  }

  /**
   * Tight inset hitbox matching the actual pine tree trunk + inner canopy
   * (excluding transparent outer corners & star tip).
   */
  getHitbox(obs) {
    const padX = obs.size === 'twin' ? 14 : 11;
    const padTop = obs.size === 'tall' ? 16 : 12;
    return {
      x: obs.x + padX,
      y: obs.y + padTop,
      width: Math.max(16, obs.width - padX * 2),
      height: Math.max(20, obs.height - padTop - 4),
    };
  }

  render(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      // Ground snow shadow beneath pine tree
      ctx.fillStyle = 'rgba(20, 62, 128, 0.18)';
      ctx.fillRect(
        Math.round(obs.x + 6),
        GROUND_Y + 2,
        Math.round(obs.width - 12),
        5
      );
      ctx.drawImage(obs.canvas, Math.round(obs.x), Math.round(obs.y));
    }
    ctx.restore();
  }
}
