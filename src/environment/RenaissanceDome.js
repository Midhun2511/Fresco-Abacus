import { PALETTE, drawRoundedRect } from '../engine/UI.js';

/**
 * Detailed 2D Renaissance dome environment featuring stone columns,
 * wooden scaffolding, fresco paintings, mosaic decorations, ancient
 * calculation boards, water channels, and architectural backgrounds.
 */
export class RenaissanceDome {
  constructor() {
    this.elapsed = 0;
    this.motes = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 197) % 1200) + 40,
      y: ((i * 131) % 620) + 40,
      r: 1.4 + (i % 3) * 0.8,
      speed: 8 + (i % 5) * 3.5,
      phase: i * 0.65,
    }));
    this.debris = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 173) % 1160) + 60,
      y: ((i * 89) % 500),
      size: 2.5 + (i % 4) * 1.2,
      speed: 90 + (i % 5) * 30,
    }));
  }

  update(dt) {
    this.elapsed += dt;
    for (const m of this.motes) {
      m.y -= m.speed * dt;
      m.x += Math.sin(this.elapsed + m.phase) * 5 * dt;
      if (m.y < 30) {
        m.y = 670;
      }
    }
    for (const d of this.debris) {
      d.y += d.speed * dt;
      if (d.y > 690) {
        d.y = -10;
      }
    }
  }

  render(ctx, w, h, { mood = 'bright', collapsingScaffold = false } = {}) {
    ctx.save();

    // 1. Vaulted Dome & Architectural Background
    const sky = ctx.createRadialGradient(w / 2, 110, 40, w / 2, 340, 780);
    if (mood === 'workshop') {
      sky.addColorStop(0, '#5a432f');
      sky.addColorStop(0.5, '#423021');
      sky.addColorStop(1, '#261b12');
    } else {
      sky.addColorStop(0, '#fff4dc');
      sky.addColorStop(0.45, PALETTE.plaster);
      sky.addColorStop(1, '#cdb38b');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    this.drawDomeVault(ctx, w, h, mood);
    this.drawFrescoPaintings(ctx, w, h, mood);
    this.drawMosaicFrieze(ctx, w, h);
    this.drawStoneColumns(ctx, w, h);
    this.drawCalculationBoards(ctx, w, h);
    this.drawWoodenScaffolding(ctx, w, h, collapsingScaffold);
    this.drawWaterChannel(ctx, w, h);
    this.drawMotes(ctx);
    if (collapsingScaffold) {
      this.drawFallingPlaster(ctx, w, h);
    }

    ctx.restore();
  }

  drawDomeVault(ctx, w, h, mood) {
    const cx = w / 2;
    const cy = 105;

    // Animated oculus sunbeams
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(this.elapsed * 0.25) * 0.035);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + this.elapsed * 0.025;
      const alpha = (mood === 'workshop' ? 0.05 : 0.045) + 0.02 * Math.sin(this.elapsed * 1.4 + i);
      ctx.fillStyle = `rgba(224, 179, 84, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 760, angle - 0.075, angle + 0.075);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Concentric dome rings
    ctx.save();
    ctx.strokeStyle = mood === 'workshop' ? 'rgba(224, 179, 84, 0.16)' : 'rgba(184, 83, 53, 0.22)';
    for (let r = 135; r <= 615; r += 120) {
      ctx.lineWidth = r === 135 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dome ribs
    ctx.strokeStyle = mood === 'workshop' ? 'rgba(224, 179, 84, 0.12)' : 'rgba(91, 58, 36, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
      ctx.lineTo(cx + Math.cos(a) * 680, cy + Math.sin(a) * 680);
      ctx.stroke();
    }

    // Oculus
    ctx.fillStyle = mood === 'workshop' ? '#e8d8ba' : '#fff9eb';
    ctx.beginPath();
    ctx.arc(cx, cy, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  drawFrescoPaintings(ctx, w, h, mood) {
    ctx.save();
    const alpha = mood === 'workshop' ? 0.45 : 0.72;
    ctx.globalAlpha = alpha;

    // Left & Right arched fresco lunettes
    const lunettes = [
      { x: 250, y: 215, color: PALETTE.lapis, accent: PALETTE.gold },
      { x: w - 250, y: 215, color: PALETTE.terracotta, accent: PALETTE.ochre },
    ];

    for (const lun of lunettes) {
      ctx.fillStyle = lun.color;
      ctx.beginPath();
      ctx.arc(lun.x, lun.y, 74, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Celestial / geometric fresco motif inside lunette
      ctx.strokeStyle = lun.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(lun.x, lun.y - 28, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lun.x - 36, lun.y - 28);
      ctx.lineTo(lun.x + 36, lun.y - 28);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMosaicFrieze(ctx, w, h) {
    ctx.save();
    const y = 260;
    const tileSize = 18;
    ctx.fillStyle = 'rgba(91, 58, 36, 0.22)';
    ctx.fillRect(0, y, w, tileSize);

    for (let x = 0; x < w; x += tileSize * 2) {
      ctx.fillStyle = (x / (tileSize * 2)) % 2 === 0 ? 'rgba(224, 179, 84, 0.45)' : 'rgba(44, 83, 122, 0.4)';
      ctx.beginPath();
      ctx.moveTo(x + tileSize, y + 2);
      ctx.lineTo(x + tileSize * 2 - 2, y + tileSize / 2);
      ctx.lineTo(x + tileSize, y + tileSize - 2);
      ctx.lineTo(x + 2, y + tileSize / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawStoneColumns(ctx, w, h) {
    const colPositions = [42, w - 92];
    ctx.save();
    for (const x of colPositions) {
      const colW = 50;
      const colTop = 50;
      const colH = h - 105;

      const grad = ctx.createLinearGradient(x, 0, x + colW, 0);
      grad.addColorStop(0, '#b9a586');
      grad.addColorStop(0.45, '#e8dcc6');
      grad.addColorStop(1, '#9e896b');
      ctx.fillStyle = grad;
      ctx.fillRect(x, colTop, colW, colH);

      // Fluting lines
      ctx.strokeStyle = 'rgba(91, 58, 36, 0.25)';
      ctx.lineWidth = 1.5;
      for (let fx = x + 10; fx < x + colW; fx += 10) {
        ctx.beginPath();
        ctx.moveTo(fx, colTop + 16);
        ctx.lineTo(fx, colTop + colH - 16);
        ctx.stroke();
      }

      // Capital & Base
      ctx.fillStyle = '#d4c1a1';
      ctx.strokeStyle = PALETTE.woodDark;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x - 8, colTop - 8, colW + 16, 20, 4);
      ctx.fill();
      ctx.stroke();

      drawRoundedRect(ctx, x - 8, colTop + colH - 12, colW + 16, 20, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCalculationBoards(ctx, w, h) {
    ctx.save();
    // Left wall-mounted ancient calculation board
    const bx = 112;
    const by = 320;
    ctx.fillStyle = '#3b3733';
    drawRoundedRect(ctx, bx, by, 108, 130, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Chalk / pigment markings (Roman numerals & grid)
    ctx.strokeStyle = 'rgba(242, 230, 208, 0.55)';
    ctx.lineWidth = 1.5;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.moveTo(bx + 14, by + 26 * r);
      ctx.lineTo(bx + 94, by + 26 * r);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(242, 230, 208, 0.75)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('I  V  X  L', bx + 54, by + 20);
    ctx.fillText('C  D  M', bx + 54, by + 46);
    ctx.fillText('3 : 4 : 5', bx + 54, by + 98);
    ctx.restore();
  }

  drawWoodenScaffolding(ctx, w, h, collapsing = false) {
    ctx.save();
    const sx = w - 215;
    const sy = 285;
    const sw = 110;
    const sh = 350;

    if (collapsing) {
      const sway = Math.sin(this.elapsed * 5.5) * 0.025;
      ctx.translate(sx + sw / 2, sy + sh);
      ctx.rotate(sway);
      ctx.translate(-(sx + sw / 2), -(sy + sh));
    }

    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 6;
    // Vertical poles
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy + sh);
    ctx.moveTo(sx + sw, sy);
    ctx.lineTo(sx + sw, sy + sh);
    ctx.stroke();

    // Horizontal planks
    ctx.fillStyle = '#734b2f';
    for (const py of [sy + 40, sy + 165, sy + 285]) {
      ctx.fillRect(sx - 8, py, sw + 16, 10);
    }

    // Diagonal cross-braces
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(91, 58, 36, 0.75)';
    ctx.beginPath();
    ctx.moveTo(sx, sy + 45);
    ctx.lineTo(sx + sw, sy + 165);
    ctx.moveTo(sx + sw, sy + 45);
    ctx.lineTo(sx, sy + 165);
    ctx.stroke();
    ctx.restore();
  }

  drawWaterChannel(ctx, w, h) {
    ctx.save();
    const cy = h - 38;
    // Stone trough
    ctx.fillStyle = '#8f7d65';
    ctx.fillRect(0, cy - 6, w, 44);
    ctx.fillStyle = '#2d5c73';
    ctx.fillRect(0, cy, w, 26);

    // Animated water ripples
    ctx.strokeStyle = 'rgba(220, 240, 250, 0.35)';
    ctx.lineWidth = 2;
    for (let x = 20; x < w; x += 90) {
      const offset = Math.sin(this.elapsed * 2.2 + x * 0.05) * 8;
      ctx.beginPath();
      ctx.moveTo(x + offset, cy + 12);
      ctx.lineTo(x + 36 + offset, cy + 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMotes(ctx) {
    ctx.save();
    for (const m of this.motes) {
      const a = 0.22 + 0.18 * Math.sin(this.elapsed * 2 + m.phase);
      ctx.fillStyle = `rgba(224, 179, 84, ${a})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawFallingPlaster(ctx, w, h) {
    ctx.save();
    // Falling plaster particles
    ctx.fillStyle = 'rgba(242, 230, 208, 0.75)';
    for (const d of this.debris) {
      ctx.fillRect(d.x, d.y, d.size, d.size * 1.4);
    }

    // Pulsing structural warning border
    const warnAlpha = 0.08 + 0.07 * Math.sin(this.elapsed * 6);
    ctx.strokeStyle = `rgba(184, 83, 53, ${warnAlpha * 3})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.restore();
  }
}
