import { GAME_WIDTH, GROUND_Y } from './constants';
import { getPineTreeSprites } from './sprites';

/**
 * Creates a crisp 16-bit flying snowball obstacle (duck under or jump over!).
 */
function buildFlyingSnowballSprite() {
  const p = 2;
  const canvas = document.createElement('canvas');
  canvas.width = 22 * p;
  canvas.height = 14 * p;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x * p, y * p, w * p, h * p);
  };

  // Icy speed trail behind snowball (right side, flying right-to-left)
  rect(13, 3, 6, 2, 'rgba(186, 230, 255, 0.85)');
  rect(15, 6, 7, 2, 'rgba(255, 255, 255, 0.85)');
  rect(14, 9, 5, 2, 'rgba(186, 230, 255, 0.75)');

  // Pixel snowball with dark outline & frosty blue shading
  rect(3, 1, 8, 12, '#1a1c2c');
  rect(1, 3, 12, 8, '#1a1c2c');
  rect(2, 2, 10, 10, '#1a1c2c');
  rect(3, 2, 8, 10, '#d0ebff');
  rect(2, 3, 10, 8, '#ffffff');
  rect(3, 3, 5, 4, '#ffffff');
  rect(6, 7, 5, 4, '#a5d8ff');
  rect(8, 8, 3, 2, '#74c0fc');
  // Sparkle glint
  rect(4, 4, 2, 2, '#fff9db');

  return canvas;
}

export class ObstacleManager {
  constructor() {
    this.sprites = getPineTreeSprites();
    this.snowballSprite = buildFlyingSnowballSprite();
    this.obstacles = [];
    this.spawnTimer = 1.1;
  }

  reset() {
    this.obstacles = [];
    this.spawnTimer = 1.25; // generous grace time at start of run
  }

  spawnObstacle(level, speed, viewWidth = GAME_WIDTH) {
    // From Level 2+, occasionally spawn a head-height flying snowball you can DUCK under!
    const spawnSnowball = level >= 2 && Math.random() < 0.24;

    if (spawnSnowball) {
      const sprite = this.snowballSprite;
      // Positioned cleanly at Santa's standing head height (GROUND_Y - 72 to GROUND_Y - 44),
      // so standing Santa gets hit, while ducking Santa (top at GROUND_Y - 44) glides safely right underneath!
      const y = GROUND_Y - 72;
      this.obstacles.push({
        type: 'snowball',
        x: viewWidth + 32,
        y,
        width: sprite.width,
        height: sprite.height,
        size: 'snowball',
        speedFactor: 1.12,
        canvas: sprite,
      });

      this.spawnTimer = 1.15 + Math.random() * 0.75;
      return;
    }

    // Main obstacles: Pine trees!
    let pool = this.sprites.filter((s) => s.size === 'small' || s.size === 'medium');
    if (level >= 2) {
      pool = this.sprites.filter((s) => s.size !== 'twin');
    }
    if (level >= 3) {
      pool = this.sprites;
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const x = viewWidth + 30;
    const y = GROUND_Y - chosen.height + 2;

    this.obstacles.push({
      type: 'tree',
      x,
      y,
      width: chosen.width,
      height: chosen.height,
      size: chosen.size,
      speedFactor: 1,
      canvas: chosen.canvas,
    });

    // Compute fair next spawn interval based on current speed:
    // Guarantees player finishes jump (~0.75s) + comfortable reaction buffer!
    const jumpAirTime = 0.76;
    const reactionBuffer = Math.max(0.42, 0.85 - (level - 1) * 0.05);
    const minInterval = jumpAirTime + reactionBuffer;
    const maxInterval = minInterval + Math.max(0.65, 1.25 - (level - 1) * 0.06);

    const extraTwinDelay = chosen.size === 'twin' ? 0.2 : 0;
    const speedRatio = Math.max(0.82, 275 / speed);
    this.spawnTimer =
      (minInterval + Math.random() * (maxInterval - minInterval)) *
        (0.55 + 0.45 * speedRatio) +
      extraTwinDelay;
  }

  update(dt, speed, level, viewWidth = GAME_WIDTH) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstacle(level, speed, viewWidth);
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= speed * (obs.speedFactor || 1) * dt;
      if (obs.x + obs.width < -60) {
        this.obstacles.splice(i, 1);
      }
    }
  }

  /**
   * Tight inset hitbox matching actual pine tree canopy/trunk or snowball core.
   */
  getHitbox(obs) {
    if (obs.type === 'snowball') {
      return {
        x: obs.x + 4,
        y: obs.y + 4,
        width: 20,
        height: 20,
      };
    }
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
      if (obs.type === 'tree') {
        // Ground snow shadow beneath pine tree
        ctx.fillStyle = 'rgba(20, 62, 128, 0.18)';
        ctx.fillRect(
          Math.round(obs.x + 6),
          GROUND_Y + 2,
          Math.round(obs.width - 12),
          5
        );
      } else {
        // Subtle shadow on snow below flying snowball
        ctx.fillStyle = 'rgba(20, 62, 128, 0.12)';
        ctx.fillRect(Math.round(obs.x + 4), GROUND_Y + 3, 18, 4);
      }
      ctx.drawImage(obs.canvas, Math.round(obs.x), Math.round(obs.y));
    }
    ctx.restore();
  }
}
