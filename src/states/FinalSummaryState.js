import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';
import { RenaissanceDome } from '../environment/RenaissanceDome.js';
import { LEVELS } from '../levels/levels.js';

/**
 * Final completion screen displaying the restored Renaissance dome
 * and a summary of all five level results.
 */
export class FinalSummaryState {
  constructor(game) {
    this.game = game;
    this.dome = new RenaissanceDome();
    this.buttons = [];
  }

  enter() {
    const cx = this.game.virtualWidth / 2;
    this.buttons = [
      new Button({
        x: cx - 220,
        y: 590,
        w: 200,
        h: 52,
        label: 'Level Select',
        variant: 'secondary',
        onClick: () => {
          this.game.audio.playBeadClack(1.0);
          this.game.changeState('levelSelect');
        },
      }),
      new Button({
        x: cx + 20,
        y: 590,
        w: 200,
        h: 52,
        label: 'Main Menu',
        variant: 'primary',
        onClick: () => {
          this.game.audio.playBeadClack(1.05);
          this.game.changeState('menu');
        },
      }),
    ];
  }

  exit() {}

  update(dt) {
    this.dome.update(dt);
  }

  handleInput(event) {
    for (const btn of this.buttons) {
      if (btn.handleInput(event)) return;
    }
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    this.dome.render(ctx, w, h, { mood: 'bright' });

    ctx.save();
    // Main summary parchment
    ctx.fillStyle = 'rgba(255, 248, 236, 0.94)';
    drawRoundedRect(ctx, w / 2 - 360, 70, 720, 490, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = PALETTE.olive;
    ctx.font = 'bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('The Dome Is Restored!', w / 2, 122);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText(
      '“You have mastered every proportion, Leonardo.” — Master Aurelio',
      w / 2,
      164
    );

    // All 5 level results
    LEVELS.forEach((lvl, idx) => {
      const ry = 215 + idx * 64;
      ctx.fillStyle = '#f2e6d0';
      drawRoundedRect(ctx, w / 2 - 300, ry, 600, 50, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.wood;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Level ${lvl.id}: ${lvl.title}`, w / 2 - 278, ry + 25);

      const stars = this.game.progress.stars[lvl.id] || 0;
      const starStr = '★ '.repeat(stars) + '☆ '.repeat(3 - stars);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(starStr.trim(), w / 2 + 278, ry + 25);
    });
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
