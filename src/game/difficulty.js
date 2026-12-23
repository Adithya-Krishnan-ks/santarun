import {
  BASE_SPEED,
  POINTS_PER_LEVEL,
  SPEED_MULTIPLIERS,
  MAX_SPEED_MULTIPLIER,
  ELF_SLOWDOWN_DURATION,
} from './constants';

export class DifficultyManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.level = 1;
    this.currentSpeed = BASE_SPEED;
    this.targetSpeed = BASE_SPEED;
    this.slowdownTimer = 0; // remaining seconds of elf speed reduction
    this.slowdownActive = false;
    this.justLeveledUp = false;
  }

  getSpeedForLevel(level) {
    const clampedLevel = Math.max(1, level);
    const idx = clampedLevel - 1;
    const mult =
      idx < SPEED_MULTIPLIERS.length
        ? SPEED_MULTIPLIERS[idx]
        : MAX_SPEED_MULTIPLIER;
    return BASE_SPEED * mult;
  }

  /**
   * Activates or refreshes the 5-second elf slowdown power-up.
   * Restores speed to previous difficulty level's speed (never below Level 1).
   */
  activateElfSlowdown() {
    this.slowdownTimer = ELF_SLOWDOWN_DURATION;
    this.slowdownActive = true;
  }

  update(dt, score) {
    this.justLeveledUp = false;
    const computedLevel = Math.floor(score / POINTS_PER_LEVEL) + 1;

    if (computedLevel > this.level) {
      this.level = computedLevel;
      this.justLeveledUp = true;
    }

    if (this.slowdownActive) {
      this.slowdownTimer -= dt;
      if (this.slowdownTimer <= 0) {
        this.slowdownTimer = 0;
        this.slowdownActive = false;
      }
    }

    // If elf slowdown is active, use previous level's speed (clamped to Level 1 minimum)
    const effectiveLevel = this.slowdownActive
      ? Math.max(1, this.level - 1)
      : this.level;

    this.targetSpeed = this.getSpeedForLevel(effectiveLevel);

    // Smooth gradual speed interpolation so transitions never feel abrupt
    const lerpRate = this.slowdownActive ? 6.5 : 3.2;
    this.currentSpeed += (this.targetSpeed - this.currentSpeed) * Math.min(1, dt * lerpRate);
    // Clamp strictly to [BASE_SPEED, BASE_SPEED * MAX_SPEED_MULTIPLIER]
    this.currentSpeed = Math.max(
      BASE_SPEED,
      Math.min(BASE_SPEED * MAX_SPEED_MULTIPLIER, this.currentSpeed)
    );
  }

  getSpeedMultiplier() {
    return this.currentSpeed / BASE_SPEED;
  }

  getSlowdownProgress() {
    if (!this.slowdownActive) return 0;
    return Math.max(0, Math.min(1, this.slowdownTimer / ELF_SLOWDOWN_DURATION));
  }
}
