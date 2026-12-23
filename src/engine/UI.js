/**
 * Reusable Canvas UI helpers: fresco background, rounded rectangles,
 * and interactive buttons.
 */
export const PALETTE = {
  plaster: '#f2e6d0',
  plasterDark: '#e4d2b4',
  terracotta: '#b85335',
  terracottaDark: '#8e3b23',
  ochre: '#d49a3a',
  lapis: '#2c537a',
  lapisLight: '#3c6e9e',
  olive: '#5c6e46',
  ink: '#2b2118',
  inkMuted: '#6a5847',
  gold: '#e0b354',
  wood: '#5b3a24',
  woodDark: '#3d2516',
};

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawFrescoBackground(ctx, width, height) {
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.4,
    80,
    width * 0.5,
    height * 0.5,
    width * 0.75
  );
  grad.addColorStop(0, PALETTE.plaster);
  grad.addColorStop(1, PALETTE.plasterDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative fresco border
  ctx.save();
  ctx.strokeStyle = 'rgba(184, 83, 53, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, width - 40, height - 40);
  ctx.strokeStyle = 'rgba(44, 83, 122, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.restore();
}

export class Button {
  constructor({ x, y, w, h, label, variant = 'primary', onClick, disabled = false }) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.label = label;
    this.variant = variant;
    this.onClick = onClick;
    this.disabled = disabled;
    this.hovered = false;
  }

  contains(px, py) {
    return px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h;
  }

  handleInput(event) {
    if (this.disabled) {
      this.hovered = false;
      return false;
    }
    if (event.type === 'pointermove') {
      this.hovered = this.contains(event.x, event.y);
      return false;
    }
    if (event.type === 'pointerdown' && this.contains(event.x, event.y)) {
      if (this.onClick) this.onClick();
      return true;
    }
    return false;
  }

  render(ctx) {
    ctx.save();
    let bg = PALETTE.terracotta;
    let border = PALETTE.terracottaDark;
    let text = '#fff8ec';

    if (this.variant === 'secondary') {
      bg = PALETTE.lapis;
      border = '#1d3954';
    } else if (this.variant === 'ghost') {
      bg = 'rgba(255, 248, 236, 0.7)';
      border = PALETTE.wood;
      text = PALETTE.ink;
    }

    if (this.disabled) {
      bg = '#cbbba2';
      border = '#a6967d';
      text = '#7c6e5a';
    } else if (this.hovered) {
      ctx.translate(0, -2);
    }

    // Shadow
    if (!this.disabled) {
      ctx.fillStyle = 'rgba(43, 33, 24, 0.22)';
      drawRoundedRect(ctx, this.x, this.y + 4, this.w, this.h, 12);
      ctx.fill();
    }

    ctx.fillStyle = bg;
    drawRoundedRect(ctx, this.x, this.y, this.w, this.h, 12);
    ctx.fill();

    ctx.strokeStyle = border;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = text;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.label, this.x + this.w / 2, this.y + this.h / 2 + 1);
    ctx.restore();
  }
}
