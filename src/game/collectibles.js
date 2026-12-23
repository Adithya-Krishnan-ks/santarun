import { GAME_WIDTH, GROUND_Y, GIFT_PALETTES } from './constants';
import { getGiftSprites } from './sprites';
import { overlapsAny } from './collision';

export class CollectibleManager {
  constructor() {
    this.sprites = getGiftSprites();
    this.gifts = [];
    this.spawnTimer = 1.6;
    this.time = 0;
  }

  reset() {
    this.gifts = [];
    this.spawnTimer = 1.5;
    this.time = 0;
  }

  spawnGift(obstacles, viewWidth = GAME_WIDTH) {
    const paletteIdx = Math.floor(Math.random() * this.sprites.length);
    const sprite = this.sprites[paletteIdx];
    const palette = GIFT_PALETTES[paletteIdx];

    // Three inviting heights:
    // 0: reachable on ground run, 1: mid-jump arc, 2: high-jump arc
    const roll = Math.random();
    let baseY;
    if (roll < 0.4) {
      baseY = GROUND_Y - sprite.height - 10; // ground level
    } else if (roll < 0.78) {
      baseY = GROUND_Y - sprite.height - 74; // mid jump
    } else {
      baseY = GROUND_Y - sprite.height - 122; // high jump
    }

    const candidateX = viewWidth + 32;
    const candidateRect = {
      x: candidateX,
      y: baseY,
      width: sprite.width,
      height: sprite.height,
    };

    // Never place gifts inside or dangerously close to a pine tree!
    if (overlapsAny(candidateRect, obstacles, 26)) {
      // Shift safely above tree jump arc if space allows, else delay spawn briefly
      const raisedY = GROUND_Y - sprite.height - 124;
      const raisedRect = { ...candidateRect, y: raisedY };
      if (!overlapsAny(raisedRect, obstacles, 18)) {
        baseY = raisedY;
      } else {
        this.spawnTimer = 0.45;
        return;
      }
    }

    this.gifts.push({
      x: candidateX,
      baseY,
      y: baseY,
      width: sprite.width,
      height: sprite.height,
      sprite,
      accentColor: palette.box,
      bobPhase: Math.random() * Math.PI * 2,
      collected: false,
    });

    // Controlled random spacing
    this.spawnTimer = 1.45 + Math.random() * 1.9;
  }

  update(dt, speed, obstacles, viewWidth = GAME_WIDTH) {
    this.time += dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnGift(obstacles, viewWidth);
    }

    for (let i = this.gifts.length - 1; i >= 0; i--) {
      const g = this.gifts[i];
      g.x -= speed * dt;
      g.y = g.baseY + Math.sin(this.time * 4.4 + g.bobPhase) * 6;

      if (g.collected || g.x + g.width < -50) {
        this.gifts.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < this.gifts.length; i++) {
      const g = this.gifts[i];
      const gx = Math.round(g.x);
      const gy = Math.round(g.y);

      // Subtle golden glow behind collectible gift so it pops cleanly
      const glowPulse = 0.22 + 0.1 * Math.sin(this.time * 6 + g.bobPhase);
      ctx.fillStyle = `rgba(255, 224, 102, ${glowPulse.toFixed(2)})`;
      ctx.fillRect(gx - 3, gy - 3, g.width + 6, g.height + 6);

      ctx.drawImage(g.sprite, gx, gy);
    }
    ctx.restore();
  }
}
