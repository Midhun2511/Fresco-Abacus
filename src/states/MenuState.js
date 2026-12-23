import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';

export class MenuState {
  constructor(game) {
    this.game = game;
    this.buttons = [];
  }

  enter() {
    const cx = this.game.virtualWidth / 2;
    this.buttons = [
      new Button({
        x: cx - 150,
        y: 380,
        w: 300,
        h: 64,
        label: 'Play',
        variant: 'primary',
        onClick: () => {
          this.game.audio.playBeadClack(1.1);
          this.game.changeState('play', { levelId: this.game.progress.unlockedLevel });
        },
      }),
      new Button({
        x: cx - 150,
        y: 464,
        w: 300,
        h: 58,
        label: 'Select Level',
        variant: 'secondary',
        onClick: () => {
          this.game.audio.playBeadClack(0.95);
          this.game.changeState('levelSelect');
        },
      }),
    ];
  }

  exit() {}

  update() {}

  handleInput(event) {
    for (const btn of this.buttons) {
      if (btn.handleInput(event)) return;
    }
    if (event.type === 'keydown' && event.key === 'Enter') {
      this.game.changeState('play', { levelId: this.game.progress.unlockedLevel });
    }
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    drawFrescoBackground(ctx, w, h);

    // Decorative fresco arch
    ctx.save();
    ctx.strokeStyle = 'rgba(184, 83, 53, 0.35)';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, w / 2 - 340, 90, 680, 220, 24);
    ctx.stroke();

    // Title
    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 68px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FRESCO ABACUS', w / 2, 175);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('Tactile Arithmetic on Warm Plaster', w / 2, 238);

    // Controls hint
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Click beads to slide  •  M to mute  •  Esc to pause', w / 2, h - 60);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
