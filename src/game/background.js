import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from './constants';

/**
 * Layered 16-bit Pixel Christmas Parallax Background:
 * - Festive twilight-blue winter sky with stars & glowing moon
 * - Far snowy mountain/pine ridge (slowest parallax)
 * - Midground layered pine forest + cosy illuminated winter cabins
 * - Near scrolling festive lampposts, decorative lanterns, snowy drifts & sleigh tracks
 */
export class ParallaxBackground {
  constructor() {
    this.time = 0;
    this.farOffset = 0;
    this.midOffset = 0;
    this.nearOffset = 0;
    this.groundOffset = 0;

    // Deterministic twinkling pixel stars
    this.stars = [];
    for (let i = 0; i < 48; i++) {
      this.stars.push({
        x: ((i * 97 + 31) % GAME_WIDTH),
        y: 16 + ((i * 53 + 17) % 165),
        size: i % 5 === 0 ? 4 : 2,
        phase: i * 0.9,
        speed: 1.5 + (i % 4) * 0.65,
      });
    }

    // Pre-build tiled parallax layers for smooth 60 FPS rendering
    this.farLayer = this.buildFarForestTile();
    this.midLayer = this.buildMidForestTile();
    this.nearLayer = this.buildNearDecorTile();
  }

  reset() {
    this.farOffset = 0;
    this.midOffset = 0;
    this.nearOffset = 0;
    this.groundOffset = 0;
  }

  buildFarForestTile() {
    const w = 960;
    const h = 160;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Rolling distant snowy hills
    for (let x = 0; x < w; x += 4) {
      const hillH =
        44 +
        Math.round(Math.sin((x / w) * Math.PI * 4) * 20) +
        Math.round(Math.cos((x / w) * Math.PI * 6) * 10);
      ctx.fillStyle = '#2563b8';
      ctx.fillRect(x, h - hillH, 4, hillH);
      ctx.fillStyle = '#5da3f5';
      ctx.fillRect(x, h - hillH, 4, 4);
    }

    // Distant silhouette pine ridge
    for (let x = 12; x < w; x += 34) {
      const treeH = 34 + ((x * 7) % 28);
      const baseY = h - 32;
      for (let row = 0; row < treeH; row += 4) {
        const ratio = row / treeH;
        const tw = Math.max(4, Math.round((1 - ratio) * 22));
        ctx.fillStyle = '#1b4d96';
        ctx.fillRect(x - Math.floor(tw / 2), baseY - row, tw, 4);
      }
    }

    return canvas;
  }

  buildMidForestTile() {
    const w = 960;
    const h = 150;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Mid snowy hill bank
    for (let x = 0; x < w; x += 4) {
      const hillH = 34 + Math.round(Math.sin((x / w) * Math.PI * 4 + 1.1) * 14);
      ctx.fillStyle = '#196f43';
      ctx.fillRect(x, h - hillH, 4, hillH);
      ctx.fillStyle = '#d4ecff';
      ctx.fillRect(x, h - hillH, 4, 6);
    }

    // Midground layered pine trees
    for (let x = 22; x < w; x += 48) {
      if ((x > 195 && x < 290) || (x > 665 && x < 760)) continue; // reserve space for cosy cabins
      const treeH = 44 + ((x * 13) % 24);
      const baseY = h - 22;
      // Trunk
      ctx.fillStyle = '#3b2418';
      ctx.fillRect(x - 3, baseY - 4, 6, 10);
      // Foliage
      for (let row = 0; row < treeH; row += 4) {
        const ratio = row / treeH;
        const tw = Math.max(4, Math.round((1 - ratio) * 32));
        ctx.fillStyle = row % 8 === 0 ? '#167a3f' : '#1f944e';
        ctx.fillRect(x - Math.floor(tw / 2), baseY - row, tw, 4);
        if (row > treeH * 0.55) {
          ctx.fillStyle = '#e7f5ff';
          ctx.fillRect(x - Math.floor(tw / 3), baseY - row, Math.max(4, Math.floor(tw * 0.66)), 2);
        }
      }
    }

    // Cosy festive winter cabins with warm illuminated orange windows!
    const drawCabin = (cx, baseY) => {
      // Chimney + smoke puff
      ctx.fillStyle = '#7a3b2e';
      ctx.fillRect(cx + 38, baseY - 52, 8, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(cx + 40, baseY - 60, 6, 6);
      ctx.fillRect(cx + 44, baseY - 68, 8, 6);

      // Cabin log body
      ctx.fillStyle = '#1a1c2c';
      ctx.fillRect(cx - 2, baseY - 32, 56, 34);
      ctx.fillStyle = '#734226';
      ctx.fillRect(cx, baseY - 30, 52, 30);
      ctx.fillStyle = '#8f5534';
      for (let ly = baseY - 28; ly < baseY; ly += 6) {
        ctx.fillRect(cx, ly, 52, 2);
      }

      // Snowy pitched roof
      for (let r = 0; r < 20; r += 2) {
        const rw = 64 - r * 3;
        const rx = cx + 26 - Math.floor(rw / 2);
        ctx.fillStyle = r < 6 ? '#ffffff' : '#d8f0ff';
        ctx.fillRect(rx, baseY - 32 - r, rw, 2);
      }
      ctx.fillStyle = '#e63946';
      ctx.fillRect(cx - 4, baseY - 32, 60, 3); // festive red roof trim

      // Warm illuminated glowing windows (warm orange + yellow)
      const drawWin = (wx, wy) => {
        ctx.fillStyle = 'rgba(255, 169, 77, 0.32)';
        ctx.fillRect(wx - 4, wy - 4, 20, 20);
        ctx.fillStyle = '#1a1c2c';
        ctx.fillRect(wx, wy, 12, 12);
        ctx.fillStyle = '#ff922b';
        ctx.fillRect(wx + 2, wy + 2, 8, 8);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(wx + 2, wy + 2, 4, 4);
        ctx.fillStyle = '#4a2815';
        ctx.fillRect(wx + 5, wy + 1, 2, 10);
        ctx.fillRect(wx + 1, wy + 5, 10, 2);
      };
      drawWin(cx + 6, baseY - 22);
      drawWin(cx + 34, baseY - 22);

      // Little red door with wreath
      ctx.fillStyle = '#c92a2a';
      ctx.fillRect(cx + 21, baseY - 18, 10, 18);
      ctx.fillStyle = '#24a148';
      ctx.fillRect(cx + 24, baseY - 14, 4, 4);
      ctx.fillStyle = '#ffd43b';
      ctx.fillRect(cx + 25, baseY - 13, 2, 2);
    };

    drawCabin(214, h - 18);
    drawCabin(686, h - 18);

    return canvas;
  }

  buildNearDecorTile() {
    const w = 960;
    const h = 86;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Decorative festive lampposts with warm orange glowing lanterns
    const lampPositions = [110, 420, 760];
    for (const lx of lampPositions) {
      // Soft lantern halo
      ctx.fillStyle = 'rgba(255, 169, 77, 0.25)';
      ctx.fillRect(lx - 14, 6, 32, 32);
      ctx.fillStyle = 'rgba(255, 212, 59, 0.35)';
      ctx.fillRect(lx - 8, 12, 20, 20);

      // Iron post
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(lx, 24, 4, 60);
      ctx.fillRect(lx - 4, 78, 12, 6);
      // Crossbar + festive red bow
      ctx.fillRect(lx - 6, 30, 16, 3);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(lx - 2, 32, 8, 4);
      // Lantern box
      ctx.fillStyle = '#1a1c2c';
      ctx.fillRect(lx - 4, 14, 12, 12);
      ctx.fillStyle = '#ff922b';
      ctx.fillRect(lx - 2, 16, 8, 8);
      ctx.fillStyle = '#fff3bf';
      ctx.fillRect(lx, 18, 4, 4);
      // Snowy cap on lantern
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 5, 11, 14, 3);
    }

    // Small background snow mounds / festive red-white candy canes along far edge
    const canePositions = [265, 595, 890];
    for (const cx of canePositions) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx, 56, 4, 28);
      ctx.fillRect(cx + 4, 52, 4, 6);
      ctx.fillRect(cx + 6, 56, 4, 6);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(cx, 60, 4, 4);
      ctx.fillRect(cx, 68, 4, 4);
      ctx.fillRect(cx, 76, 4, 4);
      ctx.fillRect(cx + 4, 52, 4, 3);
    }

    return canvas;
  }

  update(dt, speed) {
    this.time += dt;
    this.farOffset = (this.farOffset + speed * 0.12 * dt) % 960;
    this.midOffset = (this.midOffset + speed * 0.32 * dt) % 960;
    this.nearOffset = (this.nearOffset + speed * 0.62 * dt) % 960;
    this.groundOffset = (this.groundOffset + speed * dt) % 64;
  }

  render(ctx, slowdownActive = false, viewWidth = GAME_WIDTH, topExtra = 0, bottomExtra = 0) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // 1. Festive Winter Sky Gradient (extends seamlessly above in tall portrait viewports!)
    const skyTop = -topExtra;
    const skyGrad = ctx.createLinearGradient(0, skyTop, 0, GROUND_Y);
    if (slowdownActive) {
      // Magical frosty-aurora tint during elf slowdown power-up
      skyGrad.addColorStop(0, '#0c2f66');
      skyGrad.addColorStop(0.55, '#1976d2');
      skyGrad.addColorStop(1, '#5cd6c8');
    } else {
      skyGrad.addColorStop(0, '#0c3a85');
      skyGrad.addColorStop(0.55, '#1c74e8');
      skyGrad.addColorStop(1, '#6ec1ff');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, skyTop, viewWidth, GROUND_Y - skyTop);

    // 2. Twinkling pixel stars (spread across full sky including portrait upper sky!)
    for (let i = 0; i < this.stars.length; i++) {
      const st = this.stars[i];
      if (st.x > viewWidth) continue;
      const sy = st.y - (i % 2 === 0 ? topExtra * 0.65 : 0);
      const alpha = 0.45 + 0.55 * Math.sin(this.time * st.speed + st.phase);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 6 === 0 ? '#fff3bf' : '#ffffff';
      ctx.fillRect(st.x, Math.round(sy), st.size, st.size);
    }
    ctx.globalAlpha = 1;

    // 3. Glowing Pixel Moon in upper-right sky
    const moonX = Math.max(viewWidth - 96, 180);
    const moonY = Math.round(38 - topExtra * 0.55);
    ctx.fillStyle = 'rgba(255, 243, 191, 0.16)';
    ctx.fillRect(moonX - 14, moonY - 14, 60, 60);
    ctx.fillStyle = 'rgba(255, 243, 191, 0.28)';
    ctx.fillRect(moonX - 6, moonY - 6, 44, 44);
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(moonX, moonY, 32, 32);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(moonX + 4, moonY + 4, 24, 24);
    // Crescent cutout
    ctx.fillStyle = slowdownActive ? '#12549c' : '#1458ba';
    ctx.fillRect(moonX + 12, moonY - 2, 22, 22);

    // 4. Far Parallax Pine & Mountain Layer
    const farX = -Math.floor(this.farOffset);
    ctx.drawImage(this.farLayer, farX, GROUND_Y - 160);
    ctx.drawImage(this.farLayer, farX + 960, GROUND_Y - 160);

    // 5. Mid Parallax Forest & Illuminated Cabins Layer
    const midX = -Math.floor(this.midOffset);
    ctx.drawImage(this.midLayer, midX, GROUND_Y - 134);
    ctx.drawImage(this.midLayer, midX + 960, GROUND_Y - 134);

    // 6. Near Decorative Lampposts & Candy Canes
    const nearX = -Math.floor(this.nearOffset);
    ctx.drawImage(this.nearLayer, nearX, GROUND_Y - 82);
    ctx.drawImage(this.nearLayer, nearX + 960, GROUND_Y - 82);

    // 7. Crisp Pixel Snowy Ground (extends cleanly below in portrait viewports!)
    const totalGroundH = GAME_HEIGHT - GROUND_Y + bottomExtra + 8;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, GROUND_Y, viewWidth, totalGroundH);

    // Top frosty sky-blue snow lip
    ctx.fillStyle = '#d4eeff';
    ctx.fillRect(0, GROUND_Y, viewWidth, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, GROUND_Y + 4, viewWidth, 14);

    // Sub-surface cool snow shading bands
    ctx.fillStyle = '#e7f5ff';
    ctx.fillRect(0, GROUND_Y + 18, viewWidth, 18);
    ctx.fillStyle = '#cfe8fc';
    ctx.fillRect(0, GROUND_Y + 36, viewWidth, Math.max(0, totalGroundH - 36));

    // Scrolling pixel snowdrifts & tracks
    const gx = -Math.floor(this.groundOffset);
    for (let x = gx; x < viewWidth + 64; x += 64) {
      ctx.fillStyle = '#b9dcf7';
      ctx.fillRect(x + 8, GROUND_Y + 10, 22, 3);
      ctx.fillRect(x + 40, GROUND_Y + 24, 16, 4);
      ctx.fillStyle = '#a5d1f5';
      ctx.fillRect(x + 18, GROUND_Y + 42, 26, 4);
      ctx.fillRect(x + 48, GROUND_Y + 52, 12, 4);
    }

    ctx.restore();
  }
}
