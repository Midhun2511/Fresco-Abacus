import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';

export class PauseState {
  constructor(game) {
    this.game = game;
    this.levelId = 1;
    this.buttons = [];
  }

  enter({ levelId = 1 } = {}) {
    this.levelId = levelId;
    const cx = this.game.virtualWidth / 2;

    this.buttons = [
      new Button({
        x: cx - 140,
        y: 290,
        w: 280,
        h: 56,
        label: 'Resume',
        variant: 'primary',
        onClick: () => {
          this.game.audio.playBeadClack(1.05);
          this.game.changeState('play', { levelId: this.levelId, resume: true });
        },
      }),
      new Button({
        x: cx - 140,
        y: 364,
        w: 280,
        h: 56,
        label: 'Restart Level',
        variant: 'secondary',
        onClick: () => {
          this.game.audio.playBeadClack(0.95);
          this.game.changeState('play', { levelId: this.levelId, resume: false });
        },
      }),
      new Button({
        x: cx - 140,
        y: 438,
        w: 280,
        h: 56,
        label: 'Level Select',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.9);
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
    if (event.type === 'keydown' && (event.key === 'Escape' || event.key === 'p' || event.key === 'P')) {
      this.game.changeState('play', { levelId: this.levelId, resume: true });
    }
  }

  render(ctx) {
    // Render underlying play state
    const playState = this.game.states.get('play');
    if (playState) {
      playState.render(ctx);
    }

    const { virtualWidth: w, virtualHeight: h } = this.game;
    ctx.save();
    ctx.fillStyle = 'rgba(43, 33, 24, 0.55)';
    ctx.fillRect(0, 0, w, h);

    // Modal card
    ctx.fillStyle = PALETTE.plaster;
    drawRoundedRect(ctx, w / 2 - 210, 180, 420, 355, 20);
    ctx.fill();

    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Paused', w / 2, 236);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
