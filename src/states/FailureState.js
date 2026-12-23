import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';
import { LEVELS, getLevelById } from '../levels/levels.js';

export class FailureState {
  constructor(game) {
    this.game = game;
    this.level = LEVELS[0];
    this.buttons = [];
  }

  enter({ levelId = 1, reason = 'The plaster dried before the reckoning was complete.' } = {}) {
    this.level = getLevelById(levelId);
    this.reason = reason;
    const cx = this.game.virtualWidth / 2;

    this.buttons = [
      new Button({
        x: cx - 150,
        y: 370,
        w: 300,
        h: 58,
        label: 'Retry Level',
        variant: 'primary',
        onClick: () => {
          this.game.audio.playBeadClack(1.05);
          this.game.changeState('play', { levelId: this.level.id, skipDialogue: true });
        },
      }),
      new Button({
        x: cx - 150,
        y: 446,
        w: 300,
        h: 54,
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
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    drawFrescoBackground(ctx, w, h);

    ctx.save();
    ctx.fillStyle = '#fff8ec';
    drawRoundedRect(ctx, w / 2 - 310, 140, 620, 180, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.terracotta;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Chamber Incomplete', w / 2, 200);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(this.reason, w / 2, 260);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
