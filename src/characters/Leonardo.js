import { PALETTE, drawRoundedRect } from '../engine/UI.js';

/**
 * Interactive 2D character representation of Leonardo with keyboard/mouse
 * movement, walking animations, and proximity interaction indicators.
 */
export class Leonardo {
  constructor({ x = 220, y = 615, bounds = { minX: 110, maxX: 1170, minY: 585, maxY: 650 } } = {}) {
    this.x = x;
    this.y = y;
    this.bounds = bounds;
    this.speed = 240;
    this.facing = 1; // 1 = right, -1 = left
    this.target = null;
    this.keys = { left: false, right: false, up: false, down: false };
    this.walkPhase = 0;
    this.idlePhase = 0;
    this.isMoving = false;
  }

  setTarget(x, y) {
    this.target = {
      x: Math.max(this.bounds.minX, Math.min(this.bounds.maxX, x)),
      y: Math.max(this.bounds.minY, Math.min(this.bounds.maxY, y)),
    };
  }

  handleKey(code, isDown) {
    if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = isDown;
    if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = isDown;
    if (code === 'ArrowUp' || code === 'KeyW') this.keys.up = isDown;
    if (code === 'ArrowDown' || code === 'KeyS') this.keys.down = isDown;
    if (isDown && (this.keys.left || this.keys.right || this.keys.up || this.keys.down)) {
      this.target = null;
    }
  }

  update(dt) {
    let dx = 0;
    let dy = 0;

    if (this.keys.left) dx -= 1;
    if (this.keys.right) dx += 1;
    if (this.keys.up) dy -= 1;
    if (this.keys.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.x += dx * this.speed * dt;
      this.y += dy * this.speed * dt;
      if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
      this.isMoving = true;
    } else if (this.target) {
      const tx = this.target.x - this.x;
      const ty = this.target.y - this.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 6) {
        this.target = null;
        this.isMoving = false;
      } else {
        this.x += (tx / dist) * this.speed * dt;
        this.y += (ty / dist) * this.speed * dt;
        if (Math.abs(tx) > 2) this.facing = tx > 0 ? 1 : -1;
        this.isMoving = true;
      }
    } else {
      this.isMoving = false;
    }

    this.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.x));
    this.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.y));

    if (this.isMoving) {
      this.walkPhase += dt * 11;
    } else {
      this.idlePhase += dt * 2.5;
    }
  }

  render(ctx) {
    ctx.save();
    const bob = this.isMoving ? Math.abs(Math.sin(this.walkPhase)) * -5 : Math.sin(this.idlePhase) * 1.5;
    const stride = this.isMoving ? Math.sin(this.walkPhase) * 9 : 0;

    ctx.translate(this.x, this.y + bob);

    // Ground shadow
    ctx.fillStyle = 'rgba(43, 33, 24, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 12 - bob, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(this.facing, 1);

    // Legs / Boots
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 - stride * 0.6, 10);
    ctx.moveTo(6, -8);
    ctx.lineTo(6 + stride * 0.6, 10);
    ctx.stroke();

    // Lapis Tunic / Robe
    ctx.fillStyle = PALETTE.lapis;
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.quadraticCurveTo(-15, -42, 0, -44);
    ctx.quadraticCurveTo(15, -42, 18, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Arm swing
    ctx.strokeStyle = PALETTE.lapisLight;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(2, -36);
    ctx.lineTo(8 + stride * 0.7, -16);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#e7c19e';
    ctx.beginPath();
    ctx.arc(0, -56, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Hair
    ctx.fillStyle = '#4a3222';
    ctx.beginPath();
    ctx.arc(-1, -59, 14.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Draws a pulsing interaction indicator above a nearby puzzle object.
 */
export function drawInteractionIndicator(ctx, x, y, label, elapsed) {
  ctx.save();
  const pulse = Math.sin(elapsed * 4) * 3;
  const w = 136;
  const h = 30;
  ctx.fillStyle = 'rgba(255, 248, 236, 0.94)';
  drawRoundedRect(ctx, x - w / 2, y + pulse - h / 2, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.terracottaDark;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + pulse + 1);
  ctx.restore();
}
