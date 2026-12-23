import { GAME_WIDTH, GROUND_Y } from './constants';
import { getElfSprites } from './sprites';

/**
 * Manages friendly falling Christmas elves.
 * Spawns occasionally at spaced random intervals (never continuously).
 * Collecting an elf increments the elf counter and activates a 5-second speed reduction.
 */
export class ElfManager {
  constructor() {
    this.sprites = getElfSprites();
    this.elves = [];
    this.spawnTimer = 9.5; // first elf appears after ~9-12 seconds
    this.time = 0;
  }

  reset() {
    this.elves = [];
    this.spawnTimer = 8.5 + Math.random() * 4.5;
    this.time = 0;
  }

  spawnElf(speed) {
    const colorIdx = Math.floor(Math.random() * this.sprites.length);
    const frames = this.sprites[colorIdx];
    const width = frames[0].width;
    const height = frames[0].height;

    // Calculate starting X so the falling elf descends cleanly into Santa's reachable zone!
    const fallSpeed = 72 + Math.random() * 24;
    const targetReachY = GROUND_Y - 120;
    const timeToReach = (targetReachY + height) / fallSpeed;
    const horizontalDriftSpeed = speed * 0.48;
    const startX = Math.min(
      GAME_WIDTH - 40,
      Math.max(420, 175 + horizontalDriftSpeed * timeToReach * 0.72)
    );

    this.elves.push({
      x: startX,
      y: -height - 8,
      width,
      height,
      vx: -horizontalDriftSpeed,
      vy: fallSpeed,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 22 + Math.random() * 14,
      frames,
      animTimer: 0,
      animFrame: 0,
      collected: false,
    });

    // Generous spacing between elves so they feel special (11 to 18 seconds apart)
    this.spawnTimer = 11.5 + Math.random() * 6.5;
  }

  update(dt, speed) {
    this.time += dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.elves.length === 0) {
      this.spawnElf(speed);
    }

    for (let i = this.elves.length - 1; i >= 0; i--) {
      const elf = this.elves[i];
      elf.swayPhase += dt * 3.1;
      elf.x += (elf.vx + Math.sin(elf.swayPhase) * elf.swayAmp) * dt;
      elf.y += elf.vy * dt;

      elf.animTimer += dt;
      if (elf.animTimer >= 0.24) {
        elf.animTimer -= 0.24;
        elf.animFrame = (elf.animFrame + 1) % 2;
      }

      // Remove if collected, landed safely past bottom, or drifted off left edge
      if (elf.collected || elf.y > GROUND_Y - 10 || elf.x + elf.width < -60) {
        this.elves.splice(i, 1);
      }
    }
  }

  getHitbox(elf) {
    return {
      x: elf.x + 6,
      y: elf.y + 10,
      width: elf.width - 12,
      height: elf.height - 10,
    };
  }

  render(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < this.elves.length; i++) {
      const elf = this.elves[i];
      const ex = Math.round(elf.x);
      const ey = Math.round(elf.y);

      // Gentle magical green-gold shimmer aura around falling elf
      const pulse = 0.2 + 0.1 * Math.sin(this.time * 5 + elf.swayPhase);
      ctx.fillStyle = `rgba(105, 219, 124, ${pulse.toFixed(2)})`;
      ctx.fillRect(ex + 2, ey + 14, elf.width - 4, elf.height - 14);

      ctx.drawImage(elf.frames[elf.animFrame], ex, ey);
    }
    ctx.restore();
  }
}
