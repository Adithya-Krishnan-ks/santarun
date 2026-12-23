import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from './constants';

const MAX_SNOWFLAKES = 120;
const MAX_BURST_PARTICLES = 140;
const MAX_FLOATING_TEXTS = 16;

export class ParticleSystem {
  constructor(reducedMotion = false) {
    this.reducedMotion = reducedMotion;

    // Pre-allocate reusable snowfall pool
    this.snowflakes = [];
    for (let i = 0; i < MAX_SNOWFLAKES; i++) {
      this.snowflakes.push(this.createSnowflake(true));
    }

    // Pre-allocate reusable burst particle pool
    this.particles = [];
    for (let i = 0; i < MAX_BURST_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        color: '#ffffff',
        life: 0,
        maxLife: 1,
        gravity: 300,
        shape: 'square',
      });
    }

    // Floating score / status popups
    this.floatingTexts = [];
    for (let i = 0; i < MAX_FLOATING_TEXTS; i++) {
      this.floatingTexts.push({
        active: false,
        x: 0,
        y: 0,
        vy: -55,
        text: '',
        color: '#ffd43b',
        life: 0,
        maxLife: 1,
      });
    }
  }

  setReducedMotion(val) {
    this.reducedMotion = Boolean(val);
  }

  createSnowflake(randomY = false) {
    const layer = Math.random();
    const size = layer < 0.45 ? 2 : layer < 0.8 ? 4 : 6;
    return {
      x: Math.random() * GAME_WIDTH,
      y: randomY ? Math.random() * GAME_HEIGHT : -10 - Math.random() * 20,
      size,
      vy: (26 + layer * 54) * (this.reducedMotion ? 0.55 : 1),
      vx: -18 - layer * 35,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 1.4 + Math.random() * 2.2,
      alpha: 0.45 + layer * 0.5,
    };
  }

  resetBursts() {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].active = false;
    }
    for (let i = 0; i < this.floatingTexts.length; i++) {
      this.floatingTexts[i].active = false;
    }
  }

  spawnParticle(x, y, vx, vy, size, color, maxLife, gravity = 320, shape = 'square') {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.color = color;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.gravity = gravity;
        p.shape = shape;
        return;
      }
    }
  }

  spawnFloatingText(x, y, text, color = '#ffd43b', maxLife = 1.05) {
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const t = this.floatingTexts[i];
      if (!t.active) {
        t.active = true;
        t.x = x;
        t.y = y;
        t.vy = -52;
        t.text = text;
        t.color = color;
        t.life = maxLife;
        t.maxLife = maxLife;
        return;
      }
    }
  }

  emitGiftSparkle(x, y, accentColor = '#ffd43b') {
    const colors = ['#ffd43b', '#ffffff', accentColor, '#ff6b78', '#74c0fc'];
    const count = this.reducedMotion ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 70 + Math.random() * 130;
      this.spawnParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 40,
        i % 2 === 0 ? 4 : 6,
        colors[i % colors.length],
        0.45 + Math.random() * 0.3,
        180,
        'star'
      );
    }
    this.spawnFloatingText(x, y - 10, '+10', '#ffd43b', 0.95);
  }

  emitElfCollect(x, y) {
    const colors = ['#69db7c', '#74c0fc', '#ffd43b', '#ffffff', '#ff8787'];
    const count = this.reducedMotion ? 10 : 22;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 80 + Math.random() * 150;
      this.spawnParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 35,
        i % 3 === 0 ? 6 : 4,
        colors[i % colors.length],
        0.65 + Math.random() * 0.35,
        120,
        'star'
      );
    }
    this.spawnFloatingText(x, y - 16, 'ELF! SLOW 5s', '#69db7c', 1.25);
  }

  emitSleighSnowSpray(x, y, speed) {
    if (this.reducedMotion || Math.random() > 0.48) return;
    this.spawnParticle(
      x,
      y,
      -speed * 0.35 - Math.random() * 50,
      -25 - Math.random() * 55,
      Math.random() < 0.5 ? 4 : 2,
      Math.random() < 0.7 ? '#ffffff' : '#d0ebff',
      0.28 + Math.random() * 0.22,
      260,
      'square'
    );
  }

  emitCrashBurst(x, y) {
    const colors = ['#ffffff', '#e63946', '#ffd43b', '#24a148', '#d0ebff'];
    const count = this.reducedMotion ? 14 : 32;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 240;
      this.spawnParticle(
        x + (Math.random() - 0.5) * 28,
        y + (Math.random() - 0.5) * 20,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 90,
        i % 2 === 0 ? 6 : 4,
        colors[i % colors.length],
        0.55 + Math.random() * 0.45,
        460,
        'square'
      );
    }
  }

  update(dt, worldSpeed = 240, viewWidth = GAME_WIDTH, topExtra = 0, bottomExtra = 0) {
    const snowScale = this.reducedMotion ? 0.5 : 1;
    const minY = -topExtra - 12;
    const maxY = GAME_HEIGHT + bottomExtra + 10;
    // Update continuous snowfall across full dynamic portrait/landscape canvas!
    for (let i = 0; i < this.snowflakes.length; i++) {
      const s = this.snowflakes[i];
      s.wobblePhase += dt * s.wobbleSpeed;
      s.y += s.vy * dt;
      s.x += (s.vx - worldSpeed * 0.14 * snowScale + Math.sin(s.wobblePhase) * 18) * dt;

      if (s.y > maxY) {
        s.y = minY;
        s.x = Math.random() * (viewWidth + 100);
      }
      if (s.x < -12) {
        s.x = viewWidth + 8;
        s.y = minY + Math.random() * (maxY - minY);
      }
    }

    // Update active burst particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > GROUND_Y + 12) {
        p.y = GROUND_Y + 12;
        p.vy *= -0.25;
      }
    }

    // Update floating score texts
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const t = this.floatingTexts[i];
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * dt;
    }
  }

  renderSnow(ctx, layer = 'all') {
    ctx.save();
    for (let i = 0; i < this.snowflakes.length; i++) {
      const s = this.snowflakes[i];
      if (layer === 'back' && s.size >= 5) continue;
      if (layer === 'front' && s.size < 5) continue;
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#ffffff';
      const rx = Math.round(s.x);
      const ry = Math.round(s.y);
      ctx.fillRect(rx, ry, s.size, s.size);
      // Cross pixel sparkle on larger flakes
      if (s.size >= 6) {
        ctx.fillStyle = '#d8f0ff';
        ctx.fillRect(rx - 2, ry + 2, 2, 2);
        ctx.fillRect(rx + 6, ry + 2, 2, 2);
        ctx.fillRect(rx + 2, ry - 2, 2, 2);
        ctx.fillRect(rx + 2, ry + 6, 2, 2);
      }
    }
    ctx.restore();
  }

  renderEffects(ctx) {
    ctx.save();
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const ratio = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = ratio;
      ctx.fillStyle = p.color;
      const rx = Math.round(p.x);
      const ry = Math.round(p.y);
      if (p.shape === 'star') {
        ctx.fillRect(rx - p.size / 2, ry - 1, p.size, 2);
        ctx.fillRect(rx - 1, ry - p.size / 2, 2, p.size);
      } else {
        ctx.fillRect(rx, ry, p.size, p.size);
      }
    }

    // Floating popups
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const t = this.floatingTexts[i];
      if (!t.active) continue;
      const ratio = Math.min(1, t.life / (t.maxLife * 0.45));
      ctx.globalAlpha = Math.max(0, ratio);
      ctx.fillStyle = '#1a1c2c';
      ctx.fillText(t.text, Math.round(t.x) + 2, Math.round(t.y) + 2);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
    }
    ctx.restore();
  }
}
