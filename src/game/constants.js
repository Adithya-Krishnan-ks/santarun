export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 450;
export const GROUND_Y = 382;

export const PLAYER_X = 96;
export const PLAYER_WIDTH = 116;
export const PLAYER_HEIGHT = 66;
export const PLAYER_DUCK_HEIGHT = 48;

export const GRAVITY = 2050;
export const FAST_FALL_GRAVITY = 4200;
export const JUMP_VELOCITY = -805;
export const COYOTE_TIME = 0.075;
export const JUMP_BUFFER_TIME = 0.105;

export const BASE_SPEED = 275; // px/sec at Level 1
export const POINTS_PER_LEVEL = 200;
export const SURVIVAL_POINTS_PER_SECOND = 14;
export const GIFT_POINTS = 10;

export const ELF_SLOWDOWN_DURATION = 5.0; // exact 5 seconds

export const SPEED_MULTIPLIERS = [
  1.0,  // Level 1 (0 - 199)
  1.1,  // Level 2 (200 - 399)
  1.2,  // Level 3 (400 - 599)
  1.3,  // Level 4 (600 - 799)
  1.4,  // Level 5 (800 - 999)
  1.48, // Level 6
  1.56, // Level 7
  1.64, // Level 8
  1.72, // Level 9
  1.8,  // Level 10
  1.86, // Level 11
  1.92, // Level 12+ cap
];

export const MAX_SPEED_MULTIPLIER = 1.92;

export const STORAGE_KEYS = {
  BEST_SCORE: 'santas_christmas_run_best_score_v1',
  SETTINGS: 'santas_christmas_run_settings_v1',
};

export const GIFT_PALETTES = [
  { name: 'red', box: '#e63946', dark: '#a81c28', light: '#ff6b78', ribbon: '#ffd43b', ribbonDark: '#d99b00' },
  { name: 'blue', box: '#228be6', dark: '#145da0', light: '#66b2ff', ribbon: '#ffffff', ribbonDark: '#cfe3ff' },
  { name: 'yellow', box: '#fcc419', dark: '#cc8f00', light: '#ffe066', ribbon: '#e63946', ribbonDark: '#a81c28' },
  { name: 'purple', box: '#9c36b5', dark: '#671d7a', light: '#d07ae6', ribbon: '#ffd43b', ribbonDark: '#d99b00' },
  { name: 'green', box: '#2b9348', dark: '#18632e', light: '#55c473', ribbon: '#ff4d5a', ribbonDark: '#b81d2b' },
];

export const ELF_PALETTES = [
  { name: 'green', tunic: '#24a148', dark: '#14662c', trim: '#ffd43b', hat: '#24a148', canopy: '#e63946', canopyAlt: '#ffffff' },
  { name: 'red', tunic: '#e63946', dark: '#9e1925', trim: '#74c0fc', hat: '#e63946', canopy: '#24a148', canopyAlt: '#ffd43b' },
  { name: 'blue', tunic: '#228be6', dark: '#135591', trim: '#ffd43b', hat: '#228be6', canopy: '#ff6b6b', canopyAlt: '#ffffff' },
  { name: 'purple', tunic: '#9c36b5', dark: '#621c75', trim: '#69db7c', hat: '#9c36b5', canopy: '#ffd43b', canopyAlt: '#ffffff' },
];
