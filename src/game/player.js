import {
  GROUND_Y,
  PLAYER_X,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_DUCK_HEIGHT,
  GRAVITY,
  FAST_FALL_GRAVITY,
  JUMP_VELOCITY,
  COYOTE_TIME,
  JUMP_BUFFER_TIME,
} from './constants';
import { drawRunningSanta } from './sprites';

export class Player {
  constructor() {
    this.customFaceCanvas = null;
    this.reset();
  }

  setCustomFace(canvas) {
    this.customFaceCanvas = canvas || null;
  }

  setViewportWidth(viewWidth) {
    // Keep Santa well-positioned with generous obstacle lookahead in both portrait & landscape
    this.x = Math.round(Math.max(44, Math.min(PLAYER_X, viewWidth * 0.13)));
  }

  reset() {
    this.x = PLAYER_X;
    this.width = PLAYER_WIDTH;
    this.height = PLAYER_HEIGHT;
    this.y = GROUND_Y - this.height;
    this.vy = 0;

    this.isGrounded = true;
    this.isDucking = false;
    this.crashed = false;

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.animTimer = 0;
    this.animFrame = 0;
  }

  requestJump() {
    if (this.crashed) return;
    this.jumpBufferTimer = JUMP_BUFFER_TIME;
  }

  setDucking(ducking) {
    if (this.crashed) return;
    this.isDucking = Boolean(ducking);
  }

  /**
   * Executes jump if grounded or within coyote window.
   * Returns true when a jump actually fires (so engine can play jump SFX).
   */
  update(dt, worldSpeed) {
    if (this.crashed) return false;

    let jumped = false;

    if (this.isGrounded) {
      this.coyoteTimer = COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Consume buffered jump strictly once while grounded / coyote window (no mid-air multi-jumps!)
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = JUMP_VELOCITY;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      jumped = true;
    }

    // Apply gravity (faster fall when holding Down in mid-air, like Chrome Dino!)
    const activeGravity = !this.isGrounded && this.isDucking ? FAST_FALL_GRAVITY : GRAVITY;
    this.vy += activeGravity * dt;
    this.y += this.vy * dt;

    // Keep feet/runners aligned cleanly to ground level
    const groundTop = GROUND_Y - PLAYER_HEIGHT;
    if (this.y >= groundTop) {
      this.y = groundTop;
      this.vy = 0;
      this.isGrounded = true;
    }

    // Gallop frame rate scales smoothly with game speed
    const frameDuration = Math.max(0.065, 0.13 - (worldSpeed - 275) * 0.00018);
    this.animTimer += dt;
    if (this.animTimer >= frameDuration) {
      this.animTimer -= frameDuration;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    return jumped;
  }

  /**
   * Compact, responsive Chrome-Dino style hitbox centered on Santa's body
   * (excluding outer gift sack corner and hat pom-pom).
   */
  getObstacleHitbox() {
    const duckOffset = this.isDucking && this.isGrounded ? PLAYER_HEIGHT - PLAYER_DUCK_HEIGHT : 0;
    return {
      x: this.x + 12,
      y: this.y + 12 + duckOffset,
      width: this.width - 22,
      height: this.height - 16 - duckOffset,
    };
  }

  /**
   * Generous collection hitbox for gifts and elves so pickups feel rewarding.
   */
  getCollectHitbox() {
    const duckOffset = this.isDucking && this.isGrounded ? 10 : 0;
    return {
      x: this.x + 2,
      y: this.y + 2 + duckOffset,
      width: this.width - 4,
      height: this.height - 2 - duckOffset,
    };
  }

  render(ctx) {
    // Ground contact shadow beneath Santa's boots
    const heightAboveGround = Math.max(0, GROUND_Y - PLAYER_HEIGHT - this.y);
    const shadowScale = Math.max(0.42, 1 - heightAboveGround / 250);
    const shadowW = Math.round(44 * shadowScale);
    const shadowX = Math.round(this.x + 6 + (44 - shadowW) / 2);

    ctx.save();
    ctx.fillStyle = 'rgba(20, 62, 128, 0.24)';
    ctx.fillRect(shadowX, GROUND_Y + 2, shadowW, 5);
    ctx.restore();

    // Render running Santa Claus with his sack of gifts (with custom face if set!)
    drawRunningSanta(ctx, this.x, this.y, {
      frame: this.animFrame,
      ducking: this.isDucking && this.isGrounded,
      isJumping: !this.isGrounded,
      crashed: this.crashed,
      customFaceCanvas: this.customFaceCanvas,
      scale: 2,
    });
  }
}
