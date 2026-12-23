import {
  SURVIVAL_POINTS_PER_SECOND,
  GIFT_POINTS,
  STORAGE_KEYS,
} from './constants';

export class ScoreManager {
  constructor() {
    this.bestScore = this.loadBestScore();
    this.reset();
  }

  loadBestScore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BEST_SCORE);
      const parsed = parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  saveBestScore(val) {
    try {
      localStorage.setItem(STORAGE_KEYS.BEST_SCORE, String(Math.floor(val)));
    } catch {
      // ignore storage errors
    }
  }

  reset() {
    this.survivalScore = 0;
    this.giftBonus = 0;
    this.giftsCollected = 0;
    this.elvesCollected = 0;
    this.isNewBest = false;
  }

  update(dt, speedMultiplier = 1) {
    this.survivalScore += dt * SURVIVAL_POINTS_PER_SECOND * (0.8 + 0.2 * speedMultiplier);
    this.syncBest();
  }

  addGift() {
    this.giftsCollected += 1;
    this.giftBonus += GIFT_POINTS;
    this.syncBest();
  }

  addElf() {
    // Separate counter; does NOT award gift points
    this.elvesCollected += 1;
  }

  getScore() {
    return Math.floor(this.survivalScore) + this.giftBonus;
  }

  syncBest() {
    const current = this.getScore();
    if (current > this.bestScore) {
      this.bestScore = current;
      this.isNewBest = true;
      this.saveBestScore(this.bestScore);
    }
  }
}
