import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';
import { LEVELS, getLevelById } from '../levels/levels.js';

export class VictoryState {
  constructor(game) {
    this.game = game;
    this.level = LEVELS[0];
    this.buttons = [];
  }

  enter({ levelId = 1, stars = 3 } = {}) {
    this.level = getLevelById(levelId);
    this.stars = stars;
    const hasNext = levelId < LEVELS.length;
    const cx = this.game.virtualWidth / 2;

    this.buttons = [];
    if (hasNext) {
      this.buttons.push(
        new Button({
          x: cx - 150,
          y: 360,
          w: 300,
          h: 60,
          label: `Next: Level ${levelId + 1}`,
          variant: 'primary',
          onClick: () => {
            this.game.audio.playBeadClack(1.1);
            this.game.changeState('play', { levelId: levelId + 1 });
          },
        })
      );
    }

    this.buttons.push(
      new Button({
        x: cx - 150,
        y: hasNext ? 438 : 370,
        w: 300,
        h: 56,
        label: 'Replay Level',
        variant: 'secondary',
        onClick: () => {
          this.game.audio.playBeadClack(0.95);
          this.game.changeState('play', { levelId: this.level.id });
        },
      }),
      new Button({
        x: cx - 150,
        y: hasNext ? 512 : 444,
        w: 300,
        h: 56,
        label: 'Level Select',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.9);
          this.game.changeState('levelSelect');
        },
      })
    );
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
    drawRoundedRect(ctx, w / 2 - 300, 130, 600, 180, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.olive;
    ctx.lineWidth = 4;
    ctx.stroke();

    const isFinal = this.level.id === LEVELS.length;
    ctx.fillStyle = PALETTE.olive;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isFinal ? 'Dome Stabilized — Blueprint Restored!' : 'Level Complete!',
      w / 2,
      195
    );

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '22px Georgia, serif';
    ctx.fillText(
      `Level ${this.level.id}: ${this.level.title} cleared`,
      w / 2,
      242
    );

    const starText = '★ '.repeat(this.stars) + '☆ '.repeat(3 - this.stars);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(starText.trim(), w / 2, 284);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
