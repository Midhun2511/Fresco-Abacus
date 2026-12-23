import { PALETTE, drawRoundedRect } from '../engine/UI.js';

const PLACE_NAMES = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten-Thousands'];

/**
 * Renders an AbacusModel inside a given bounding box, with smooth bead
 * animations and pointer hit-testing.
 */
export class AbacusRenderer {
  constructor(model, bounds = { x: 240, y: 170, w: 800, h: 430 }) {
    this.model = model;
    this.bounds = bounds;
    this.animState = [];
    this.syncAnimationState(true);
  }

  syncAnimationState(snap = false) {
    const cols = this.model.columns;
    if (snap || this.animState.length !== cols) {
      this.animState = Array.from({ length: cols }, (_, i) => ({
        heaven: this.model.state[i].heaven ? 1 : 0,
        earth: Array.from({ length: 4 }, (__, b) => (b < this.model.state[i].earth ? 1 : 0)),
      }));
    }
  }

  update(dt) {
    this.syncAnimationState(false);
    const speed = Math.min(1, dt * 16);

    for (let c = 0; c < this.model.columns; c++) {
      const targetHeaven = this.model.state[c].heaven ? 1 : 0;
      this.animState[c].heaven += (targetHeaven - this.animState[c].heaven) * speed;

      const earthCount = this.model.state[c].earth;
      for (let b = 0; b < 4; b++) {
        const targetEarth = b < earthCount ? 1 : 0;
        this.animState[c].earth[b] += (targetEarth - this.animState[c].earth[b]) * speed;
      }
    }
  }

  getLayout() {
    const { x, y, w, h } = this.bounds;
    const cols = this.model.columns;
    const padX = 48;
    const padY = 26;
    const innerX = x + padX;
    const innerY = y + padY;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;

    const barY = innerY + innerH * 0.28;
    const barH = 14;
    const colSpacing = innerW / cols;
    const beadW = Math.min(76, colSpacing * 0.62);
    const beadH = 34;

    const heavenTopY = innerY + 26;
    const heavenBottomY = barY - beadH * 0.65;

    const earthTopStart = barY + barH + beadH * 0.65;
    const earthBottomEnd = innerY + innerH - 22;
    const earthGap = beadH + 6;

    return {
      x,
      y,
      w,
      h,
      innerX,
      innerY,
      innerW,
      innerH,
      barY,
      barH,
      colSpacing,
      beadW,
      beadH,
      heavenTopY,
      heavenBottomY,
      earthTopStart,
      earthBottomEnd,
      earthGap,
    };
  }

  getBeadCenter(col, type, beadIndex = 0) {
    const L = this.getLayout();
    const cx = L.innerX + L.colSpacing * (col + 0.5);

    if (type === 'heaven') {
      const t = this.animState[col]?.heaven ?? 0;
      const cy = L.heavenTopY + (L.heavenBottomY - L.heavenTopY) * t;
      return { cx, cy };
    }

    const t = this.animState[col]?.earth[beadIndex] ?? 0;
    const activeY = L.earthTopStart + beadIndex * L.earthGap;
    const inactiveY = L.earthBottomEnd - (3 - beadIndex) * L.earthGap;
    const cy = inactiveY + (activeY - inactiveY) * t;
    return { cx, cy };
  }

  hitTest(px, py) {
    const L = this.getLayout();
    const halfW = L.beadW * 0.55;
    const halfH = L.beadH * 0.6;

    for (let c = 0; c < this.model.columns; c++) {
      const hPos = this.getBeadCenter(c, 'heaven');
      if (Math.abs(px - hPos.cx) <= halfW && Math.abs(py - hPos.cy) <= halfH) {
        return { type: 'heaven', col: c, beadIndex: 0 };
      }

      for (let b = 0; b < 4; b++) {
        const ePos = this.getBeadCenter(c, 'earth', b);
        if (Math.abs(px - ePos.cx) <= halfW && Math.abs(py - ePos.cy) <= halfH) {
          return { type: 'earth', col: c, beadIndex: b };
        }
      }
    }
    return null;
  }

  drawBead(ctx, cx, cy, w, h, color, highlight) {
    ctx.save();
    // Drop shadow
    ctx.fillStyle = 'rgba(43, 33, 24, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, w * 0.5, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bead body
    const grad = ctx.createLinearGradient(cx, cy - h * 0.5, cx, cy + h * 0.5);
    grad.addColorStop(0, highlight);
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, PALETTE.ink);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.5, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(43, 33, 24, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Specular glint
    ctx.fillStyle = 'rgba(255, 250, 240, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.14, cy - h * 0.16, w * 0.16, h * 0.1, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  render(ctx) {
    const L = this.getLayout();
    const cols = this.model.columns;

    ctx.save();

    // Outer frame shadow
    ctx.fillStyle = 'rgba(43, 33, 24, 0.25)';
    drawRoundedRect(ctx, L.x + 4, L.y + 8, L.w, L.h, 18);
    ctx.fill();

    // Inner recessed plaster backing
    ctx.fillStyle = '#e7d7bc';
    drawRoundedRect(ctx, L.x + 12, L.y + 12, L.w - 24, L.h - 24, 10);
    ctx.fill();

    // Vertical brass rods
    for (let c = 0; c < cols; c++) {
      const cx = L.innerX + L.colSpacing * (c + 0.5);
      const rodGrad = ctx.createLinearGradient(cx - 4, 0, cx + 4, 0);
      rodGrad.addColorStop(0, '#8f6b29');
      rodGrad.addColorStop(0.5, PALETTE.gold);
      rodGrad.addColorStop(1, '#7a591e');
      ctx.fillStyle = rodGrad;
      ctx.fillRect(cx - 4, L.y + 16, 8, L.h - 32);
    }

    // Reckoning bar
    const barGrad = ctx.createLinearGradient(0, L.barY, 0, L.barY + L.barH);
    barGrad.addColorStop(0, '#734b2f');
    barGrad.addColorStop(0.5, PALETTE.wood);
    barGrad.addColorStop(1, PALETTE.woodDark);
    ctx.fillStyle = barGrad;
    ctx.fillRect(L.x + 14, L.barY, L.w - 28, L.barH);

    // Beads
    for (let c = 0; c < cols; c++) {
      const hPos = this.getBeadCenter(c, 'heaven');
      this.drawBead(ctx, hPos.cx, hPos.cy, L.beadW, L.beadH, PALETTE.lapis, '#588ec2');

      for (let b = 0; b < 4; b++) {
        const ePos = this.getBeadCenter(c, 'earth', b);
        this.drawBead(ctx, ePos.cx, ePos.cy, L.beadW, L.beadH, PALETTE.terracotta, '#df7a5b');
      }
    }

    // Wooden frame border
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 18;
    drawRoundedRect(ctx, L.x + 9, L.y + 9, L.w - 18, L.h - 18, 16);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, L.x, L.y, L.w, L.h, 18);
    ctx.stroke();

    // Place-value labels & column digit readouts below frame
    for (let c = 0; c < cols; c++) {
      const cx = L.innerX + L.colSpacing * (c + 0.5);
      const placeIdx = cols - 1 - c;
      const placeLabel = PLACE_NAMES[placeIdx] || `10^${placeIdx}`;
      const colVal = this.model.getColumnValue(c);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(placeLabel, cx, L.y + L.h + 10);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(String(colVal), cx, L.y + L.h + 30);
    }

    ctx.restore();
  }
}
