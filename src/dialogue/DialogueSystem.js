import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';

/**
 * Reusable Canvas dialogue system with character portraits, speech boxes,
 * and typewriter text animations.
 */
export class DialogueSystem {
  constructor(game, { lines = [], onComplete = null } = {}) {
    this.game = game;
    this.lines = lines;
    this.onComplete = onComplete;
    this.index = 0;
    this.charIndex = 0;
    this.elapsed = 0;
    this.charsPerSecond = 52;

    this.skipButton = new Button({
      x: game.virtualWidth - 180,
      y: 36,
      w: 130,
      h: 42,
      label: 'Skip →',
      variant: 'ghost',
      onClick: () => {
        this.game.audio.playBeadClack(0.95);
        this.finish();
      },
    });
  }

  get currentLine() {
    return this.lines[this.index] || null;
  }

  get isLineComplete() {
    const line = this.currentLine;
    return !line || this.charIndex >= line.text.length;
  }

  finish() {
    if (this.onComplete) {
      this.onComplete();
    }
  }

  advance() {
    const line = this.currentLine;
    if (!line) {
      this.finish();
      return;
    }

    if (!this.isLineComplete) {
      this.charIndex = line.text.length;
      return;
    }

    this.game.audio.playBeadClack(1.05);
    if (this.index + 1 < this.lines.length) {
      this.index += 1;
      this.charIndex = 0;
    } else {
      this.finish();
    }
  }

  update(dt) {
    this.elapsed += dt;
    const line = this.currentLine;
    if (line && this.charIndex < line.text.length) {
      this.charIndex = Math.min(line.text.length, this.charIndex + dt * this.charsPerSecond);
    }
  }

  handleInput(event) {
    if (this.skipButton.handleInput(event)) return true;

    if (event.type === 'pointerdown') {
      this.advance();
      return true;
    }
    if (event.type === 'keydown') {
      if (event.key === 'Enter' || event.key === ' ') {
        this.advance();
        return true;
      }
      if (event.key === 'Escape') {
        this.finish();
        return true;
      }
    }
    return false;
  }

  drawPortrait(ctx, x, y, speakerId, isActive) {
    const isAurelio = speakerId === 'aurelio';
    const name = isAurelio ? 'Master Aurelio' : 'Leonardo';
    const role = isAurelio ? 'Fresco Master' : 'Apprentice';
    const robeColor = isAurelio ? PALETTE.terracotta : PALETTE.lapis;
    const hairColor = isAurelio ? '#d8d2c7' : '#4a3222';

    ctx.save();
    ctx.globalAlpha = isActive ? 1 : 0.45;
    const bob = isActive ? Math.sin(this.elapsed * 2.4) * 3 : 0;
    ctx.translate(x, y + bob);

    // Robe
    ctx.fillStyle = robeColor;
    ctx.beginPath();
    ctx.moveTo(-54, 110);
    ctx.quadraticCurveTo(-46, 18, 0, 14);
    ctx.quadraticCurveTo(46, 18, 54, 110);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Head
    ctx.fillStyle = '#e7c19e';
    ctx.beginPath();
    ctx.arc(0, -18, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Beard
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(0, -24, 33, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();

    if (isAurelio) {
      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.quadraticCurveTo(0, 34, 20, -6);
      ctx.closePath();
      ctx.fill();
    }

    // Nameplate
    ctx.fillStyle = '#fff8ec';
    drawRoundedRect(ctx, -76, 120, 152, 38, 10);
    ctx.fill();
    ctx.strokeStyle = isActive ? PALETTE.gold : PALETTE.wood;
    ctx.lineWidth = isActive ? 2.5 : 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 0, 133);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(role, 0, 149);
    ctx.restore();
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    const line = this.currentLine;
    if (!line) return;

    // Portraits
    this.drawPortrait(ctx, 270, 310, 'leonardo', line.speaker === 'leonardo');
    this.drawPortrait(ctx, w - 270, 310, 'aurelio', line.speaker === 'aurelio');

    // Speech box
    ctx.save();
    ctx.fillStyle = PALETTE.plaster;
    drawRoundedRect(ctx, 90, h - 210, w - 180, 170, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.stroke();

    const speakerLabel =
      line.speaker === 'aurelio'
        ? 'Master Aurelio'
        : line.speaker === 'leonardo'
          ? 'Leonardo'
          : 'Narrator';

    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(speakerLabel, 125, h - 188);

    const visibleText = line.text.slice(0, Math.floor(this.charIndex));
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '21px Georgia, serif';
    this.drawWrappedText(ctx, visibleText, 125, h - 150, w - 250, 30);

    // Continue prompt
    if (this.isLineComplete) {
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 5);
      ctx.fillStyle = `rgba(142, 59, 35, ${pulse})`;
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('Click or press Space to continue ▸', w - 125, h - 66);
    }
    ctx.restore();

    this.skipButton.render(ctx);
  }

  drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line, x, curY);
        line = words[i] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
  }
}
