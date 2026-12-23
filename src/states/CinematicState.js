import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';

const SCENES = [
  {
    speaker: 'Narrator',
    title: 'Florence, 1478',
    text: 'High beneath the painted dome of Santa Maria, scaffolding creaks in the morning light. A young apprentice, Leonardo, mixes ochre and lapis pigments.',
    leftActive: true,
    rightActive: false,
  },
  {
    speaker: 'Master Aurelio',
    title: 'The Master’s Challenge',
    text: '“Numbers are the hidden bones of beauty, Leonardo. Before you paint the heavens, you must learn to reckon them upon the plaster.”',
    leftActive: false,
    rightActive: true,
  },
  {
    speaker: 'Leonardo',
    title: 'The Fresco Abacus',
    text: '“An abacus carved into the workshop frame? Five above, ones below… Show me the proportions, Master Aurelio, and I shall master every sum.”',
    leftActive: true,
    rightActive: true,
  },
];

/**
 * Opening cinematic introducing Leonardo and Master Aurelio before
 * transitioning to the Renaissance main menu.
 */
export class CinematicState {
  constructor(game) {
    this.game = game;
    this.sceneIndex = 0;
    this.elapsed = 0;
    this.charIndex = 0;
    this.buttons = [];
  }

  enter() {
    this.sceneIndex = 0;
    this.elapsed = 0;
    this.charIndex = 0;

    this.buttons = [
      new Button({
        x: this.game.virtualWidth - 190,
        y: 36,
        w: 140,
        h: 44,
        label: 'Skip →',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.95);
          this.game.changeState('menu');
        },
      }),
      new Button({
        x: this.game.virtualWidth - 230,
        y: this.game.virtualHeight - 96,
        w: 170,
        h: 48,
        label: 'Continue',
        variant: 'primary',
        onClick: () => {
          this.advance();
        },
      }),
    ];
  }

  exit() {}

  advance() {
    const current = SCENES[this.sceneIndex];
    if (this.charIndex < current.text.length) {
      this.charIndex = current.text.length;
      return;
    }

    this.game.audio.playBeadClack(1.05);
    if (this.sceneIndex + 1 < SCENES.length) {
      this.sceneIndex += 1;
      this.charIndex = 0;
    } else {
      this.game.changeState('menu');
    }
  }

  update(dt) {
    this.elapsed += dt;
    const current = SCENES[this.sceneIndex];
    if (this.charIndex < current.text.length) {
      this.charIndex = Math.min(current.text.length, this.charIndex + dt * 48);
    }
  }

  handleInput(event) {
    for (const btn of this.buttons) {
      if (btn.handleInput(event)) return;
    }
    if (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' ')) {
      this.advance();
    } else if (event.type === 'keydown' && event.key === 'Escape') {
      this.game.changeState('menu');
    }
  }

  drawCharacter(ctx, x, y, name, role, robeColor, hairColor, active, isElder) {
    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.45;
    const bob = active ? Math.sin(this.elapsed * 2.2) * 3 : 0;
    ctx.translate(x, y + bob);

    // Pedestal / robe
    ctx.fillStyle = robeColor;
    ctx.beginPath();
    ctx.moveTo(-58, 120);
    ctx.quadraticCurveTo(-50, 20, 0, 15);
    ctx.quadraticCurveTo(50, 20, 58, 120);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Head
    ctx.fillStyle = '#e7c19e';
    ctx.beginPath();
    ctx.arc(0, -18, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Beard
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(0, -24, 35, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();

    if (isElder) {
      // Master Aurelio's beard
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.quadraticCurveTo(0, 36, 22, -6);
      ctx.closePath();
      ctx.fill();
    }

    // Nameplate
    ctx.fillStyle = '#fff8ec';
    drawRoundedRect(ctx, -78, 130, 156, 40, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 0, 144);
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(role, 0, 160);

    ctx.restore();
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;

    // Warm cathedral interior gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3a2b1e');
    bg.addColorStop(0.6, '#6e4e35');
    bg.addColorStop(1, '#2b2118');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Sunbeam from oculus
    ctx.save();
    const beamAlpha = 0.12 + Math.sin(this.elapsed * 1.5) * 0.03;
    ctx.fillStyle = `rgba(242, 230, 208, ${beamAlpha})`;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 90, 0);
    ctx.lineTo(w / 2 + 90, 0);
    ctx.lineTo(w / 2 + 340, h);
    ctx.lineTo(w / 2 - 340, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const scene = SCENES[this.sceneIndex];

    // Characters
    this.drawCharacter(
      ctx,
      300,
      310,
      'Leonardo',
      'Apprentice',
      PALETTE.lapis,
      '#4a3222',
      scene.leftActive,
      false
    );
    this.drawCharacter(
      ctx,
      w - 300,
      310,
      'Master Aurelio',
      'Fresco Master',
      PALETTE.terracotta,
      '#d8d2c7',
      scene.rightActive,
      true
    );

    // Dialogue parchment box
    ctx.save();
    ctx.fillStyle = PALETTE.plaster;
    drawRoundedRect(ctx, 80, h - 205, w - 160, 165, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${scene.speaker} — ${scene.title}`, 115, h - 182);

    // Word-wrapped typewriter text
    const visibleText = scene.text.slice(0, Math.floor(this.charIndex));
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '21px Georgia, serif';
    this.drawWrappedText(ctx, visibleText, 115, h - 142, w - 360, 30);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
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
