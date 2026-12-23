import { GIFT_PALETTES, ELF_PALETTES } from './constants';

/**
 * Utility: create an offscreen crisp pixel-art canvas from an ASCII/character grid.
 */
function createPixelSprite(grid, palette, scale = 2) {
  const rows = grid.length;
  const cols = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = cols * scale;
  canvas.height = rows * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  return canvas;
}

/**
 * Helper for integer pixel drawing on a scaled pixel grid.
 */
function pRect(ctx, x, y, w, h, color, p = 2) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) * p, Math.round(y) * p, Math.round(w) * p, Math.round(h) * p);
}

// ============================================================================
// 1. GIFT BOX SPRITES (5 festive colourways, 16-bit shading + ribbon bow)
// ============================================================================
const GIFT_GRID = [
  '....BBBB..BBBB....',
  '...BRRRBBBBrrRB...',
  '....BBBBrrBBBB....',
  '.OOOOOOOOOOOOOOOO.',
  '.OLLLLLLrrLLLLLLO.',
  '.ObbbbbbRRbbbbbbO.',
  '.OOOOOOOOOOOOOOOO.',
  '..ObbbbbrrbbbbbO..',
  '..ObbbbbRRbbbbbO..',
  '..ObbbbbRRbbbbbO..',
  '..OrrrrrRRrrrrrO..',
  '..ObbbbbRRbbbbbO..',
  '..OdddddrrdddddO..',
  '..OdddddrrdddddO..',
  '..OOOOOOOOOOOOOO..',
];

let cachedGifts = null;
export function getGiftSprites() {
  if (cachedGifts) return cachedGifts;
  cachedGifts = GIFT_PALETTES.map((g) =>
    createPixelSprite(
      GIFT_GRID,
      {
        O: '#1a1c2c',
        b: g.box,
        d: g.dark,
        L: g.light,
        R: g.ribbon,
        r: g.ribbonDark,
        B: '#1a1c2c',
      },
      2
    )
  );
  return cachedGifts;
}

// ============================================================================
// 2. FALLING ELF SPRITES (4 outfit colours x 2 animation frames, with chute)
// ============================================================================
function buildElfSprite(palette, frame = 0) {
  const p = 2;
  const canvas = document.createElement('canvas');
  canvas.width = 24 * p;
  canvas.height = 30 * p;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Mini festive candy-striped parachute canopy
  pRect(ctx, 5, 1, 14, 1, '#1a1c2c', p);
  pRect(ctx, 3, 2, 18, 1, '#1a1c2c', p);
  pRect(ctx, 2, 3, 20, 4, '#1a1c2c', p);
  pRect(ctx, 5, 2, 14, 1, palette.canopy, p);
  pRect(ctx, 3, 3, 5, 3, palette.canopy, p);
  pRect(ctx, 8, 3, 4, 3, palette.canopyAlt, p);
  pRect(ctx, 12, 3, 4, 3, palette.canopy, p);
  pRect(ctx, 16, 3, 5, 3, palette.canopyAlt, p);
  // Highlight on top of canopy
  pRect(ctx, 6, 2, 4, 1, '#ffffff', p);
  // Parachute strings
  const sway = frame === 0 ? 0 : 1;
  pRect(ctx, 4, 7, 1, 3, '#fff3bf', p);
  pRect(ctx, 5, 10, 1, 3, '#fff3bf', p);
  pRect(ctx, 6 + sway, 13, 1, 3, '#fff3bf', p);
  pRect(ctx, 19, 7, 1, 3, '#fff3bf', p);
  pRect(ctx, 18, 10, 1, 3, '#fff3bf', p);
  pRect(ctx, 17 - sway, 13, 1, 3, '#fff3bf', p);

  // Elf pointy hat
  const hx = 9 + (frame === 0 ? 0 : 1);
  pRect(ctx, hx + 5, 9, 2, 2, '#ffd43b', p); // bell
  pRect(ctx, hx + 2, 10, 4, 2, '#1a1c2c', p);
  pRect(ctx, hx + 3, 10, 2, 2, palette.hat, p);
  pRect(ctx, hx, 12, 6, 2, '#1a1c2c', p);
  pRect(ctx, hx + 1, 12, 4, 2, palette.hat, p);
  // Hat white trim
  pRect(ctx, 8, 14, 8, 2, '#1a1c2c', p);
  pRect(ctx, 9, 14, 6, 1, '#ffffff', p);

  // Elf head + pointy ears
  pRect(ctx, 7, 16, 10, 5, '#1a1c2c', p);
  pRect(ctx, 9, 15, 6, 6, '#ffd8b0', p);
  pRect(ctx, 7, 17, 2, 2, '#ffd8b0', p); // left ear
  pRect(ctx, 15, 17, 2, 2, '#ffd8b0', p); // right ear
  // Eyes + rosy cheeks + smile
  pRect(ctx, 10, 17, 1, 1, '#1a1c2c', p);
  pRect(ctx, 13, 17, 1, 1, '#1a1c2c', p);
  pRect(ctx, 9, 18, 1, 1, '#ff8787', p);
  pRect(ctx, 14, 18, 1, 1, '#ff8787', p);
  pRect(ctx, 11, 19, 2, 1, '#c92a2a', p);

  // Elf tunic + belt
  pRect(ctx, 7, 21, 10, 5, '#1a1c2c', p);
  pRect(ctx, 8, 21, 8, 4, palette.tunic, p);
  pRect(ctx, 8, 21, 8, 1, palette.trim, p); // collar
  pRect(ctx, 8, 23, 8, 1, '#1a1c2c', p); // belt
  pRect(ctx, 11, 23, 2, 1, '#ffd43b', p); // buckle

  // Raised waving hands holding strings
  pRect(ctx, 6, 16 + (frame === 0 ? 0 : 1), 2, 3, palette.tunic, p);
  pRect(ctx, 16, 16 + (frame === 0 ? 1 : 0), 2, 3, palette.tunic, p);
  pRect(ctx, 6, 15 + (frame === 0 ? 0 : 1), 2, 1, '#ffd8b0', p);
  pRect(ctx, 16, 15 + (frame === 0 ? 1 : 0), 2, 1, '#ffd8b0', p);

  // Kicking legs & boots
  const leftKick = frame === 0 ? 0 : 1;
  const rightKick = frame === 0 ? 1 : 0;
  pRect(ctx, 8, 26, 3, 2 + leftKick, '#ffffff', p);
  pRect(ctx, 8, 27, 3, 1, palette.dark, p);
  pRect(ctx, 13, 26, 3, 2 + rightKick, '#ffffff', p);
  pRect(ctx, 13, 27, 3, 1, palette.dark, p);
  // Boots
  pRect(ctx, 7, 28 - rightKick, 4, 2, '#1a1c2c', p);
  pRect(ctx, 13, 28 - leftKick, 4, 2, '#1a1c2c', p);

  return canvas;
}

let cachedElves = null;
export function getElfSprites() {
  if (cachedElves) return cachedElves;
  cachedElves = ELF_PALETTES.map((pal) => [
    buildElfSprite(pal, 0),
    buildElfSprite(pal, 1),
  ]);
  return cachedElves;
}

// ============================================================================
// 3. PINE TREE OBSTACLE SPRITES (4 styles x 4 size archetypes)
// ============================================================================
function drawSinglePine(ctx, cx, bottomY, tiers, baseWidth, style, p = 2) {
  const trunkW = Math.max(4, Math.floor(baseWidth * 0.24));
  const trunkH = Math.max(5, Math.floor(tiers * 1.8));
  const trunkX = Math.floor(cx - trunkW / 2);
  const trunkY = bottomY - trunkH;

  // Trunk with dark outline + wood highlight
  pRect(ctx, trunkX - 1, trunkY, trunkW + 2, trunkH, '#1a1c2c', p);
  pRect(ctx, trunkX, trunkY, trunkW, trunkH, '#6b3e26', p);
  pRect(ctx, trunkX + 1, trunkY, Math.max(1, Math.floor(trunkW / 3)), trunkH, '#8c5334', p);

  let currentBottom = trunkY + 1;
  const tierHeight = 7;

  for (let t = 0; t < tiers; t++) {
    const progress = t / Math.max(1, tiers - 1);
    const tierW = Math.max(6, Math.round(baseWidth * (1 - progress * 0.65)));
    const topW = t === tiers - 1 ? 2 : Math.max(4, Math.round(tierW * 0.35));

    for (let row = 0; row < tierHeight; row++) {
      const ratio = row / (tierHeight - 1);
      const w = Math.round(tierW - (tierW - topW) * ratio);
      const rx = Math.round(cx - w / 2);
      const ry = currentBottom - row;

      // Outline
      pRect(ctx, rx - 1, ry, w + 2, 1, '#0e2a1b', p);
      // Main foliage
      const green = row < 2 ? '#126b32' : row < 5 ? '#1c9644' : '#2db858';
      pRect(ctx, rx, ry, w, 1, green, p);
      // Left sunlit edge highlight
      if (w >= 4) {
        pRect(ctx, rx, ry, Math.max(1, Math.floor(w * 0.28)), 1, '#39cc66', p);
      }
      // Snow caps on upper rows of each tier
      if (row >= tierHeight - 2) {
        const snowW = Math.max(2, w - 1);
        const sx = Math.round(cx - snowW / 2);
        pRect(ctx, sx, ry, snowW, 1, row === tierHeight - 1 ? '#ffffff' : '#d8f0ff', p);
      }
    }

    // Decorations per style
    if (style === 'ornaments' && t < tiers) {
      const spread = Math.max(2, Math.floor(tierW * 0.3));
      const oy = currentBottom - 2;
      const colors = ['#ff3b5c', '#ffd43b', '#4dabf7'];
      pRect(ctx, cx - spread, oy, 2, 2, colors[t % 3], p);
      pRect(ctx, cx + spread - 1, oy - 1, 2, 2, colors[(t + 1) % 3], p);
      if (tierW > 12) {
        pRect(ctx, cx, oy - 2, 2, 2, colors[(t + 2) % 3], p);
      }
    } else if (style === 'lights') {
      const spread = Math.max(2, Math.floor(tierW * 0.34));
      const oy = currentBottom - 2;
      pRect(ctx, cx - spread, oy, 2, 1, '#ff922b', p);
      pRect(ctx, cx, oy - 1, 2, 1, '#ffe066', p);
      pRect(ctx, cx + spread - 1, oy, 2, 1, '#ff922b', p);
    }

    currentBottom -= tierHeight - 2;
  }

  // Tree peak tip
  const peakY = currentBottom - 2;
  pRect(ctx, cx - 1, peakY, 2, 2, '#0e2a1b', p);
  pRect(ctx, cx - 1, peakY, 2, 1, '#ffffff', p);

  // Golden star for star-topped pine
  if (style === 'star') {
    pRect(ctx, cx - 1, peakY - 4, 2, 4, '#ffd43b', p);
    pRect(ctx, cx - 2, peakY - 3, 4, 2, '#ffd43b', p);
    pRect(ctx, cx - 1, peakY - 3, 2, 1, '#fff9db', p);
  }
}

let cachedTrees = null;
export function getPineTreeSprites() {
  if (cachedTrees) return cachedTrees;
  const p = 2;
  const styles = ['snow', 'ornaments', 'star', 'lights'];
  const variants = [
    { key: 'small', w: 22, h: 28, tiers: 3, baseW: 16, twin: false },
    { key: 'medium', w: 28, h: 36, tiers: 4, baseW: 22, twin: false },
    { key: 'tall', w: 32, h: 43, tiers: 5, baseW: 26, twin: false },
    { key: 'twin', w: 42, h: 35, tiers: 4, baseW: 20, twin: true },
  ];

  cachedTrees = [];
  for (const v of variants) {
    for (const style of styles) {
      const canvas = document.createElement('canvas');
      canvas.width = v.w * p;
      canvas.height = v.h * p;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;

      if (v.twin) {
        drawSinglePine(ctx, 12, v.h, 3, 17, style, p);
        drawSinglePine(ctx, 29, v.h, 4, 20, style === 'star' ? 'ornaments' : style, p);
      } else {
        drawSinglePine(ctx, Math.floor(v.w / 2), v.h, v.tiers, v.baseW, style, p);
      }

      cachedTrees.push({
        key: `${v.key}_${style}`,
        size: v.key,
        style,
        canvas,
        width: canvas.width,
        height: canvas.height,
      });
    }
  }
  return cachedTrees;
}

// ============================================================================
// 4. RUNNING SANTA CLAUS WITH GIFT SACK (Gameplay, Customizer Preview & Start Screen)
//    Supports running 4-frame stride, jumping, ducking, crashing, and Custom Face!
// ============================================================================
export function drawRunningSanta(ctx, x, y, options = {}) {
  const {
    frame = 0,
    ducking = false,
    isJumping = false,
    crashed = false,
    customFaceCanvas = null,
    scale = 2,
  } = options;

  const p = scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));

  if (crashed) {
    ctx.translate(14 * p, 18 * p);
    ctx.rotate(-0.22);
    ctx.translate(-14 * p, -18 * p);
  } else if (isJumping) {
    ctx.translate(14 * p, 18 * p);
    ctx.rotate(-0.06);
    ctx.translate(-14 * p, -18 * p);
  }

  const stride = frame % 4;
  const crouchY = ducking ? 7 : 0;
  const bob = isJumping ? -1 : (stride === 1 || stride === 3 ? -1 : 0);
  const oy = bob + crouchY;

  // ---- BIG RED GIFT SACK OVER SANTA'S BACK ----
  pRect(ctx, 0, 10 + oy, 13, 14, '#1a1c2c', p);
  pRect(ctx, 1, 11 + oy, 11, 12, '#b81d2b', p);
  pRect(ctx, 2, 12 + oy, 7, 8, '#e62e3d', p);
  pRect(ctx, 3, 13 + oy, 3, 4, '#ff5967', p); // sack highlight
  // Colourful wrapped gifts peeking out of top of sack!
  pRect(ctx, 4, 6 + oy, 5, 5, '#1a1c2c', p);
  pRect(ctx, 5, 7 + oy, 3, 3, '#24a148', p); // green gift
  pRect(ctx, 6, 7 + oy, 1, 3, '#ffd43b', p); // gold ribbon
  pRect(ctx, 8, 7 + oy, 4, 4, '#1a1c2c', p);
  pRect(ctx, 9, 8 + oy, 2, 2, '#228be6', p); // blue gift
  pRect(ctx, 2, 8 + oy, 4, 4, '#1a1c2c', p);
  pRect(ctx, 3, 9 + oy, 2, 2, '#ffd43b', p); // yellow gift

  // ---- LEGS & BOOTS (4-frame run cycle or mid-air jump stride) ----
  const legBaseY = ducking ? 26 : 24;
  let backLegX;
  let backLegY;
  let frontLegX;
  let frontLegY;

  if (isJumping) {
    // Dynamic airborne leap pose
    backLegX = 7;
    backLegY = legBaseY - 1;
    frontLegX = 18;
    frontLegY = legBaseY - 2;
  } else {
    backLegX = stride === 0 ? 7 : stride === 1 ? 10 : stride === 2 ? 15 : 11;
    backLegY = stride === 0 ? legBaseY : stride === 1 ? legBaseY + 1 : stride === 2 ? legBaseY : legBaseY + 1;
    frontLegX = stride === 0 ? 18 : stride === 1 ? 15 : stride === 2 ? 10 : 15;
    frontLegY = stride === 0 ? legBaseY : stride === 1 ? legBaseY + 1 : stride === 2 ? legBaseY : legBaseY + 1;
  }

  // Back leg
  pRect(ctx, backLegX, backLegY + bob, 5, 5, '#1a1c2c', p);
  pRect(ctx, backLegX + 1, backLegY + bob, 3, 4, '#b81d2b', p);
  pRect(ctx, backLegX - 1, backLegY + 4 + bob, 6, 4, '#1a1c2c', p); // boot
  pRect(ctx, backLegX, backLegY + 5 + bob, 2, 1, '#ffd43b', p); // gold buckle

  // ---- TORSO (Red Santa coat + white fur trim + black belt + gold buckle) ----
  const torsoH = ducking ? 10 : 12;
  pRect(ctx, 11, 13 + oy, 11, torsoH, '#1a1c2c', p);
  pRect(ctx, 12, 14 + oy, 9, torsoH - 2, '#e62e3d', p);
  pRect(ctx, 13, 14 + oy, 4, Math.max(4, torsoH - 5), '#ff5263', p);
  pRect(ctx, 16, 14 + oy, 2, torsoH - 2, '#ffffff', p); // white center fur
  pRect(ctx, 12, 19 + oy, 9, 2, '#1a1c2c', p); // belt
  pRect(ctx, 16, 19 + oy, 3, 2, '#ffd43b', p); // gold belt buckle
  pRect(ctx, 11, 13 + torsoH - 1 + oy, 11, 2, '#ffffff', p); // white coat hem

  // Front leg
  pRect(ctx, frontLegX, frontLegY + bob, 5, 5, '#1a1c2c', p);
  pRect(ctx, frontLegX + 1, frontLegY + bob, 3, 4, '#e62e3d', p);
  pRect(ctx, frontLegX, frontLegY + 4 + bob, 6, 4, '#1a1c2c', p); // boot
  pRect(ctx, frontLegX + 3, frontLegY + 5 + bob, 2, 1, '#ffd43b', p); // gold buckle

  // ---- ARMS & MITTENS ----
  const armSwing = isJumping ? -2 : stride === 0 ? -1 : stride === 2 ? 1 : 0;
  // Front swinging arm
  pRect(ctx, 20, 15 + armSwing + oy, 6, 4, '#1a1c2c', p);
  pRect(ctx, 20, 16 + armSwing + oy, 4, 2, '#e62e3d', p);
  pRect(ctx, 24, 15 + armSwing + oy, 3, 3, '#1a1c2c', p); // black mitten
  // Hand holding gift sack over shoulder
  pRect(ctx, 11, 14 + oy, 5, 4, '#1a1c2c', p);
  pRect(ctx, 12, 15 + oy, 3, 2, '#3d405b', p);

  // ---- SANTA HEAD (Original 16-bit Pixel Santa OR Player's Personalised Face!) ----
  const headX = ducking ? 1 : 0;
  if (customFaceCanvas) {
    // Slightly larger face aperture so uploaded face is clearly recognizable during gameplay!
    const faceSize = 12 * p; // 24x24 logical pixels in gameplay!
    const faceX = Math.round((11 + headX) * p);
    const faceY = Math.round((2 + oy) * p);

    ctx.save();
    ctx.beginPath();
    ctx.arc(faceX + faceSize / 2, faceY + faceSize / 2, faceSize / 2 + 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1c2c';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(faceX + faceSize / 2, faceY + faceSize / 2, faceSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(customFaceCanvas, faceX, faceY, faceSize, faceSize);
    ctx.restore();

    // Fluffy white Santa beard below chin
    pRect(ctx, 12 + headX, 12 + oy, 10, 4, '#1a1c2c', p);
    pRect(ctx, 13 + headX, 12 + oy, 8, 3, '#ffffff', p);
    pRect(ctx, 14 + headX, 14 + oy, 6, 2, '#e6f0ff', p);

    // Classic Santa hat right above forehead
    pRect(ctx, 10 + headX, 0 + oy, 14, 3, '#1a1c2c', p);
    pRect(ctx, 11 + headX, 1 + oy, 12, 2, '#ffffff', p);
    pRect(ctx, 10 + headX, -4 + oy, 12, 4, '#1a1c2c', p);
    pRect(ctx, 11 + headX, -3 + oy, 10, 3, '#e62e3d', p);
    pRect(ctx, 13 + headX, -3 + oy, 5, 1, '#ff6b78', p);
    pRect(ctx, 8 + headX, -2 + oy, 4, 3, '#e62e3d', p);
    pRect(ctx, 6 + headX, -1 + oy, 3, 3, '#1a1c2c', p);
    pRect(ctx, 6 + headX, 0 + oy, 2, 2, '#ffffff', p);
  } else {
    // Original 16-bit Pixel Santa Head
    // Fluffy layered beard
    pRect(ctx, 14 + headX, 9 + oy, 10, 8, '#1a1c2c', p);
    pRect(ctx, 15 + headX, 10 + oy, 8, 6, '#ffffff', p);
    pRect(ctx, 16 + headX, 15 + oy, 6, 2, '#e2edff', p);
    // Face skin
    pRect(ctx, 14 + headX, 5 + oy, 9, 6, '#1a1c2c', p);
    pRect(ctx, 15 + headX, 6 + oy, 7, 4, '#ffd3b6', p);
    // Eye + rosy cheek + nose
    if (crashed) {
      // Surprised X-eye on crash
      pRect(ctx, 19 + headX, 7 + oy, 2, 2, '#1a1c2c', p);
    } else {
      pRect(ctx, 19 + headX, 7 + oy, 1, 2, '#1a1c2c', p);
      pRect(ctx, 19 + headX, 7 + oy, 1, 1, '#ffffff', p);
    }
    pRect(ctx, 19 + headX, 9 + oy, 2, 1, '#ff758f', p);
    pRect(ctx, 21 + headX, 8 + oy, 2, 2, '#ff4d6d', p); // red nose
    // Mustache
    pRect(ctx, 16 + headX, 10 + oy, 7, 2, '#ffffff', p);
    // Red Santa Hat + white brim + floppy pom-pom
    pRect(ctx, 13 + headX, 3 + oy, 11, 3, '#1a1c2c', p);
    pRect(ctx, 14 + headX, 4 + oy, 9, 2, '#ffffff', p);
    pRect(ctx, 13 + headX, 0 + oy, 9, 4, '#1a1c2c', p);
    pRect(ctx, 14 + headX, 1 + oy, 7, 3, '#e62e3d', p);
    pRect(ctx, 16 + headX, 1 + oy, 4, 1, '#ff6b78', p);
    pRect(ctx, 10 + headX, 1 + oy, 4, 3, '#e62e3d', p);
    pRect(ctx, 8 + headX, 2 + oy, 3, 3, '#1a1c2c', p);
    pRect(ctx, 8 + headX, 3 + oy, 2, 2, '#ffffff', p);
  }

  ctx.restore();
}

export function drawRunningSantaHero(ctx, x, y, frame = 0, customFaceCanvas = null, scale = 4) {
  drawRunningSanta(ctx, x, y, {
    frame,
    customFaceCanvas,
    scale,
  });
}
