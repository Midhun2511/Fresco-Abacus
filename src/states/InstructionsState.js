import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';

export class InstructionsState {
  constructor(game) {
    this.game = game;
    this.buttons = [];
  }

  enter() {
    this.buttons = [
      new Button({
        x: 60,
        y: 52,
        w: 140,
        h: 48,
        label: '← Back',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.9);
          this.game.changeState('menu');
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
    if (event.type === 'keydown' && event.key === 'Escape') {
      this.game.changeState('menu');
    }
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    drawFrescoBackground(ctx, w, h);

    ctx.save();
    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('How to Use the Fresco Abacus', w / 2, 108);

    ctx.fillStyle = '#fff8ec';
    drawRoundedRect(ctx, 160, 165, w - 320, 440, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3;
    ctx.stroke();

    const lines = [
      '1. Each vertical brass rod represents a place value: Ones, Tens, Hundreds, Thousands.',
      '2. The top Lapis bead (Heaven) is worth 5 when slid down to the wooden bar.',
      '3. Each bottom Terracotta bead (Earth) is worth 1 when slid up to the wooden bar.',
      '4. Click any bead to slide it. Clicking an Earth bead slides all beads between it and the bar.',
      '5. Match the target number or arithmetic sum shown in the banner to advance!',
      '6. Shortcuts: Esc or P to Pause  •  R to Reset Abacus  •  M to Mute Sound.',
    ];

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 200, 225 + idx * 58);
    });
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
