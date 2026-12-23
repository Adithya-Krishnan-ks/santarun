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
// 4. SANTA + SLEIGH + 2 ANIMATED REINDEER RENDERER (Supports Custom Face!)
// ============================================================================
function drawReindeer(ctx, ox, oy, frame, isRudolph, ducking, p = 2) {
  const bob = (frame === 1 || frame === 3 ? -1 : 0) + (ducking ? 3 : 0);
  const y = oy + bob;

  // Antlers (golden/tan pixel branches)
  pRect(ctx, ox + 17, y - 6, 1, 4, '#d9a066', p);
  pRect(ctx, ox + 15, y - 5, 2, 1, '#d9a066', p);
  pRect(ctx, ox + 18, y - 5, 2, 1, '#f0c28b', p);
  pRect(ctx, ox + 19, y - 6, 1, 2, '#f0c28b', p);

  // Tail
  pRect(ctx, ox + 1, y + 6, 2, 2, '#ffffff', p);
  pRect(ctx, ox + 2, y + 7, 1, 2, '#7a4924', p);

  // Body outline & coat
  pRect(ctx, ox + 2, y + 5, 14, 7, '#1a1c2c', p);
  pRect(ctx, ox + 3, y + 6, 12, 5, '#9c5a2b', p);
  pRect(ctx, ox + 4, y + 6, 10, 2, '#bd743c', p); // back highlight
  pRect(ctx, ox + 5, y + 10, 8, 1, '#e8c49b', p); // cream belly

  // Neck & Head
  pRect(ctx, ox + 13, y, 7, 7, '#1a1c2c', p);
  pRect(ctx, ox + 14, y + 1, 5, 6, '#9c5a2b', p);
  pRect(ctx, ox + 15, y + 1, 4, 2, '#bd743c', p);
  // Snout
  pRect(ctx, ox + 19, y + 2, 4, 4, '#1a1c2c', p);
  pRect(ctx, ox + 19, y + 3, 3, 2, '#c78149', p);
  // Eye
  pRect(ctx, ox + 17, y + 2, 1, 1, '#1a1c2c', p);
  pRect(ctx, ox + 17, y + 1, 1, 1, '#ffffff', p);
  // Nose (Rudolph glows bright festive red!)
  if (isRudolph) {
    pRect(ctx, ox + 21, y + 2, 3, 3, '#ff2a4b', p);
    pRect(ctx, ox + 22, y + 2, 1, 1, '#ffd8de', p);
  } else {
    pRect(ctx, ox + 21, y + 3, 2, 2, '#2b1b17', p);
  }

  // Festive red harness & golden bell
  pRect(ctx, ox + 13, y + 5, 2, 6, '#e63946', p);
  pRect(ctx, ox + 12, y + 7, 4, 1, '#e63946', p);
  pRect(ctx, ox + 14, y + 8, 2, 2, '#ffd43b', p);

  // Galloping 4-frame legs
  const legPatterns = [
    // [backL_dx, backL_dy, backR_dx, backR_dy, frontL_dx, frontL_dy, frontR_dx, frontR_dy]
    [-2, 0, 1, 1, 2, 0, -1, 1],
    [-1, 1, 2, 0, 1, 1, 0, 0],
    [1, 0, -2, 1, -1, 0, 2, 1],
    [0, 1, -1, 0, 0, 1, 1, 0],
  ];
  const lp = legPatterns[frame % 4];
  const drawLeg = (lx, ly, darker) => {
    pRect(ctx, lx, ly, 2, 5, darker ? '#6b3b19' : '#9c5a2b', p);
    pRect(ctx, lx, ly + 4, 2, 2, '#1a1c2c', p); // hoof
  };
  drawLeg(ox + 4 + lp[0], y + 11 + lp[1], true);
  drawLeg(ox + 6 + lp[2], y + 11 + lp[3], false);
  drawLeg(ox + 12 + lp[4], y + 11 + lp[5], true);
  drawLeg(ox + 14 + lp[6], y + 11 + lp[7], false);
}

/**
 * Draw Santa in his red sleigh pulled by 2 animated reindeer.
 * Draws directly onto target ctx at (x, y) in logical canvas pixels.
 * When customFaceCanvas is supplied, renders the player's face clearly inside Santa's head
 * (slightly larger than default pixel face, framed by Santa's hat on top and white beard below).
 */
export function drawSantaSleigh(ctx, x, y, options = {}) {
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

  // Subtle tilt when jumping or crashing
  if (crashed) {
    ctx.translate(36 * p, 24 * p);
    ctx.rotate(-0.14);
    ctx.translate(-36 * p, -24 * p);
  } else if (isJumping) {
    ctx.translate(40 * p, 24 * p);
    ctx.rotate(-0.07);
    ctx.translate(-40 * p, -24 * p);
  }

  const sleighY = ducking ? 12 : 9;
  const santaY = ducking ? 9 : 2;
  const bounce = isJumping ? 0 : (frame % 2 === 0 ? 0 : 1);

  // ---- REINDEER TEAM (2 galloping reindeer in front) ----
  // Reins from sleigh to both reindeer
  const reinStartX = 28;
  const reinStartY = sleighY + 8 + bounce;
  pRect(ctx, reinStartX, reinStartY + 1, 30, 1, '#5c3317', p);
  pRect(ctx, reinStartX + 16, reinStartY + 2, 32, 1, '#ffd43b', p); // jingle bells line
  // Back reindeer (Dasher)
  drawReindeer(ctx, 41, 17 + (ducking ? 2 : 0), (frame + 2) % 4, false, ducking, p);
  // Lead reindeer (Rudolph with glowing red nose!)
  drawReindeer(ctx, 59, 16 + (ducking ? 2 : 0), frame, true, ducking, p);

  // ---- GIFT SACK IN BACK OF SLEIGH ----
  const sy = sleighY + bounce;
  pRect(ctx, 3, sy + 2, 12, 11, '#1a1c2c', p);
  pRect(ctx, 4, sy + 3, 10, 9, '#8c4a27', p);
  pRect(ctx, 5, sy + 4, 4, 6, '#b06438', p); // sack highlight
  // Mini gifts peeking out of sack
  pRect(ctx, 5, sy - 1, 4, 4, '#24a148', p);
  pRect(ctx, 6, sy - 1, 1, 4, '#ffd43b', p);
  pRect(ctx, 9, sy, 4, 3, '#339af0', p);
  pRect(ctx, 10, sy, 1, 3, '#ffffff', p);
  pRect(ctx, 7, sy + 1, 4, 3, '#ffd43b', p);

  // ---- SANTA BODY (inside sleigh) ----
  const by = santaY + bounce;
  // Red coat torso
  pRect(ctx, 14, by + 11, 12, 10, '#1a1c2c', p);
  pRect(ctx, 15, by + 12, 10, 8, '#e62e3d', p);
  pRect(ctx, 16, by + 12, 4, 6, '#ff5263', p); // red coat highlight
  pRect(ctx, 19, by + 12, 2, 8, '#ffffff', p); // white center fur trim
  pRect(ctx, 15, by + 17, 10, 2, '#1a1c2c', p); // belt
  pRect(ctx, 19, by + 17, 3, 2, '#ffd43b', p); // gold belt buckle
  // Extended arm & black mitten holding reins
  pRect(ctx, 24, by + 14, 5, 3, '#1a1c2c', p);
  pRect(ctx, 24, by + 15, 4, 2, '#e62e3d', p);
  pRect(ctx, 27, by + 14, 3, 3, '#1a1c2c', p); // glove
  pRect(ctx, 27, by + 15, 2, 1, '#3d405b', p);

  // ---- ORNATE RED SLEIGH (foreground shell) ----
  // Curved gold runners
  pRect(ctx, 2, sy + 19, 34, 2, '#1a1c2c', p);
  pRect(ctx, 3, sy + 20, 32, 1, '#ffd43b', p);
  pRect(ctx, 34, sy + 18, 4, 2, '#ffd43b', p);
  pRect(ctx, 36, sy + 16, 3, 2, '#ffd43b', p);
  pRect(ctx, 35, sy + 15, 2, 1, '#fff3bf', p); // curled runner tip
  // Runner struts
  pRect(ctx, 8, sy + 16, 2, 4, '#d99b00', p);
  pRect(ctx, 26, sy + 16, 2, 4, '#d99b00', p);

  // Sleigh main hull
  pRect(ctx, 1, sy + 8, 33, 9, '#1a1c2c', p);
  pRect(ctx, 2, sy + 9, 31, 7, '#d62839', p);
  pRect(ctx, 3, sy + 10, 29, 3, '#f03e4d', p);
  // Curved back backrest
  pRect(ctx, 0, sy + 4, 5, 6, '#1a1c2c', p);
  pRect(ctx, 1, sy + 5, 3, 5, '#d62839', p);
  // Curved front dashboard
  pRect(ctx, 30, sy + 5, 6, 9, '#1a1c2c', p);
  pRect(ctx, 31, sy + 6, 4, 8, '#d62839', p);
  // Golden decorative trim along sleigh
  pRect(ctx, 1, sy + 8, 34, 1, '#ffd43b', p);
  pRect(ctx, 3, sy + 15, 29, 1, '#ffd43b', p);
  pRect(ctx, 10, sy + 11, 14, 2, '#ffd43b', p); // gold swirl emblem
  pRect(ctx, 12, sy + 12, 10, 1, '#fff3bf', p);

  // ---- SANTA HEAD: ORIGINAL PIXEL ART OR PERSONALISED FACE ----
  if (customFaceCanvas) {
    // Slightly larger head region so player's face is super clear & recognizable!
    const faceSize = 13 * p; // 26x26 logical pixels!
    const faceX = Math.round(14 * p);
    const faceY = Math.round((by - 1) * p);

    // Subtle dark pixel outline around custom face
    ctx.save();
    ctx.beginPath();
    ctx.arc(faceX + faceSize / 2, faceY + faceSize / 2, faceSize / 2 + 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1c2c';
    ctx.fill();

    // Clip to clean circular/oval head aperture
    ctx.beginPath();
    ctx.arc(faceX + faceSize / 2, faceY + faceSize / 2, faceSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(customFaceCanvas, faceX, faceY, faceSize, faceSize);
    ctx.restore();

    // Fluffy white Santa beard cradling the chin/lower cheeks (does not cover eyes/nose/mouth!)
    pRect(ctx, 15, by + 10, 10, 4, '#1a1c2c', p);
    pRect(ctx, 16, by + 10, 8, 3, '#ffffff', p);
    pRect(ctx, 17, by + 12, 6, 2, '#e8f1ff', p);
    pRect(ctx, 18, by + 13, 4, 2, '#ffffff', p);

    // Classic pixel-art Santa hat perched snugly right above forehead!
    // White fur brim
    pRect(ctx, 13, by - 3, 14, 3, '#1a1c2c', p);
    pRect(ctx, 14, by - 2, 12, 2, '#ffffff', p);
    pRect(ctx, 15, by - 1, 10, 1, '#e3eeff', p);
    // Red conical hat body trailing back
    pRect(ctx, 13, by - 7, 12, 4, '#1a1c2c', p);
    pRect(ctx, 14, by - 6, 10, 3, '#e62e3d', p);
    pRect(ctx, 16, by - 6, 5, 1, '#ff6b78', p);
    pRect(ctx, 11, by - 6, 4, 3, '#e62e3d', p);
    // Fluffy white pom-pom
    pRect(ctx, 9, by - 5, 3, 3, '#1a1c2c', p);
    pRect(ctx, 9, by - 4, 2, 2, '#ffffff', p);
  } else {
    // Original 16-bit Pixel Santa Head
    // Beard base
    pRect(ctx, 15, by + 7, 11, 7, '#1a1c2c', p);
    pRect(ctx, 16, by + 8, 9, 5, '#ffffff', p);
    pRect(ctx, 17, by + 12, 7, 2, '#e3eeff', p);
    pRect(ctx, 18, by + 13, 5, 1, '#ffffff', p);

    // Face skin
    pRect(ctx, 16, by + 3, 9, 6, '#1a1c2c', p);
    pRect(ctx, 17, by + 4, 7, 4, '#ffd3b6', p);
    // Rosy cheek & nose
    pRect(ctx, 21, by + 6, 2, 2, '#ff758f', p);
    pRect(ctx, 23, by + 5, 2, 2, '#ff4d6d', p); // Santa nose
    // Twinkling eye
    pRect(ctx, 21, by + 4, 1, 2, '#1a1c2c', p);
    pRect(ctx, 21, by + 4, 1, 1, '#ffffff', p);
    // Mustache
    pRect(ctx, 18, by + 7, 7, 2, '#ffffff', p);
    pRect(ctx, 20, by + 9, 3, 1, '#d62839', p); // jolly smile

    // Santa Hat
    pRect(ctx, 15, by + 1, 11, 3, '#1a1c2c', p);
    pRect(ctx, 16, by + 2, 9, 2, '#ffffff', p); // fur band
    pRect(ctx, 15, by - 3, 9, 4, '#1a1c2c', p);
    pRect(ctx, 16, by - 2, 7, 3, '#e62e3d', p);
    pRect(ctx, 18, by - 2, 4, 1, '#ff6b78', p);
    pRect(ctx, 12, by - 2, 4, 3, '#e62e3d', p);
    // Pom-pom
    pRect(ctx, 10, by - 1, 3, 3, '#1a1c2c', p);
    pRect(ctx, 10, by, 2, 2, '#ffffff', p);
  }

  ctx.restore();
}

// ============================================================================
// 5. START-SCREEN RUNNING SANTA SPRITE (Inspired by user's attached concept!)
// ============================================================================
export function drawRunningSantaHero(ctx, x, y, frame = 0, customFaceCanvas = null, scale = 4) {
  const p = scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));

  const stride = frame % 4;
  const bob = stride === 1 || stride === 3 ? -1 : 0;

  // Big Red Gift Sack over back
  pRect(ctx, 1, 11 + bob, 14, 15, '#1a1c2c', p);
  pRect(ctx, 2, 12 + bob, 12, 13, '#b81d2b', p);
  pRect(ctx, 3, 13 + bob, 8, 9, '#e62e3d', p);
  pRect(ctx, 4, 14 + bob, 4, 4, '#ff5967', p);
  // Gifts peeking from top of sack (green, gold, red, blue)
  pRect(ctx, 5, 7 + bob, 5, 5, '#1a1c2c', p);
  pRect(ctx, 6, 8 + bob, 3, 3, '#24a148', p);
  pRect(ctx, 7, 8 + bob, 1, 3, '#ffd43b', p);
  pRect(ctx, 9, 8 + bob, 4, 4, '#1a1c2c', p);
  pRect(ctx, 10, 9 + bob, 2, 2, '#228be6', p);
  pRect(ctx, 3, 9 + bob, 4, 4, '#1a1c2c', p);
  pRect(ctx, 4, 10 + bob, 2, 2, '#ffd43b', p);

  // Back leg
  const backLegX = stride === 0 ? 7 : stride === 1 ? 10 : stride === 2 ? 14 : 11;
  const backLegY = stride === 0 ? 25 : stride === 1 ? 26 : stride === 2 ? 25 : 26;
  pRect(ctx, backLegX, backLegY + bob, 5, 6, '#1a1c2c', p);
  pRect(ctx, backLegX + 1, backLegY + bob, 3, 4, '#b81d2b', p);
  pRect(ctx, backLegX - 1, backLegY + 4 + bob, 6, 4, '#1a1c2c', p); // boot
  pRect(ctx, backLegX, backLegY + 5 + bob, 2, 1, '#ffd43b', p); // boot buckle

  // Torso (red coat + white fur trim + black belt + gold buckle)
  pRect(ctx, 12, 14 + bob, 11, 13, '#1a1c2c', p);
  pRect(ctx, 13, 15 + bob, 9, 11, '#e62e3d', p);
  pRect(ctx, 14, 15 + bob, 4, 7, '#ff5263', p);
  pRect(ctx, 17, 15 + bob, 2, 11, '#ffffff', p);
  pRect(ctx, 13, 21 + bob, 9, 2, '#1a1c2c', p);
  pRect(ctx, 17, 21 + bob, 3, 2, '#ffd43b', p);
  pRect(ctx, 12, 25 + bob, 11, 2, '#ffffff', p); // coat bottom fur

  // Front leg (animated running stride)
  const frontLegX = stride === 0 ? 18 : stride === 1 ? 15 : stride === 2 ? 11 : 15;
  const frontLegY = stride === 0 ? 25 : stride === 1 ? 26 : stride === 2 ? 25 : 26;
  pRect(ctx, frontLegX, frontLegY + bob, 5, 6, '#1a1c2c', p);
  pRect(ctx, frontLegX + 1, frontLegY + bob, 3, 4, '#e62e3d', p);
  pRect(ctx, frontLegX, frontLegY + 4 + bob, 6, 4, '#1a1c2c', p);
  pRect(ctx, frontLegX + 3, frontLegY + 5 + bob, 2, 1, '#ffd43b', p);

  // Arms swinging
  const armSwing = stride === 0 ? -1 : stride === 2 ? 1 : 0;
  pRect(ctx, 21, 16 + armSwing + bob, 6, 4, '#1a1c2c', p);
  pRect(ctx, 21, 17 + armSwing + bob, 4, 2, '#e62e3d', p);
  pRect(ctx, 25, 16 + armSwing + bob, 3, 3, '#1a1c2c', p); // front mitten
  pRect(ctx, 12, 15 - armSwing + bob, 5, 4, '#1a1c2c', p); // hand holding sack
  pRect(ctx, 13, 16 - armSwing + bob, 3, 2, '#3d405b', p);

  // Santa Head (original or custom face!)
  if (customFaceCanvas) {
    const faceSize = 11 * p;
    const faceX = Math.round(13 * p);
    const faceY = Math.round((4 + bob) * p);

    ctx.save();
    ctx.beginPath();
    ctx.arc(faceX + faceSize / 2, faceY + faceSize / 2, faceSize / 2 + 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1c2c';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(faceX + faceSize / 2, faceY + faceSize / 2, faceSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(customFaceCanvas, faceX, faceY, faceSize, faceSize);
    ctx.restore();

    // Beard below chin
    pRect(ctx, 14, 13 + bob, 9, 4, '#1a1c2c', p);
    pRect(ctx, 15, 13 + bob, 7, 3, '#ffffff', p);
    pRect(ctx, 16, 15 + bob, 5, 2, '#e6f0ff', p);

    // Santa Hat on top
    pRect(ctx, 12, 2 + bob, 13, 3, '#1a1c2c', p);
    pRect(ctx, 13, 3 + bob, 11, 2, '#ffffff', p);
    pRect(ctx, 12, -1 + bob, 11, 4, '#1a1c2c', p);
    pRect(ctx, 13, 0 + bob, 9, 3, '#e62e3d', p);
    pRect(ctx, 9, 1 + bob, 4, 3, '#e62e3d', p);
    pRect(ctx, 7, 2 + bob, 3, 3, '#ffffff', p);
  } else {
    // Beard
    pRect(ctx, 15, 10 + bob, 10, 8, '#1a1c2c', p);
    pRect(ctx, 16, 11 + bob, 8, 6, '#ffffff', p);
    pRect(ctx, 17, 16 + bob, 6, 2, '#e2edff', p);
    // Face
    pRect(ctx, 15, 6 + bob, 9, 6, '#1a1c2c', p);
    pRect(ctx, 16, 7 + bob, 7, 4, '#ffd3b6', p);
    pRect(ctx, 20, 8 + bob, 1, 2, '#1a1c2c', p);
    pRect(ctx, 22, 9 + bob, 2, 2, '#ff5c77', p);
    pRect(ctx, 17, 11 + bob, 7, 2, '#ffffff', p);
    // Hat
    pRect(ctx, 14, 4 + bob, 11, 3, '#1a1c2c', p);
    pRect(ctx, 15, 5 + bob, 9, 2, '#ffffff', p);
    pRect(ctx, 14, 1 + bob, 9, 4, '#1a1c2c', p);
    pRect(ctx, 15, 2 + bob, 7, 3, '#e62e3d', p);
    pRect(ctx, 11, 2 + bob, 4, 3, '#e62e3d', p);
    pRect(ctx, 9, 3 + bob, 3, 3, '#1a1c2c', p);
    pRect(ctx, 9, 4 + bob, 2, 2, '#ffffff', p);
  }

  ctx.restore();
}
