import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';
import { LEVELS } from '../levels/levels.js';

export class LevelSelectState {
  constructor(game) {
    this.game = game;
    this.buttons = [];
  }

  enter() {
    this.buttons = [];
    const startX = 140;
    const cardW = 188;
    const cardH = 240;
    const gap = 20;
    const y = 220;

    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= this.game.progress.unlockedLevel;
      const completed = this.game.progress.completedLevels.includes(lvl.id);
      const x = startX + idx * (cardW + gap);

      this.buttons.push(
        new Button({
          x: x + 19,
          y: y + cardH - 64,
          w: cardW - 38,
          h: 46,
          label: unlocked ? (completed ? 'Replay' : 'Start') : 'Locked',
          variant: completed ? 'secondary' : 'primary',
          disabled: !unlocked,
          onClick: () => {
            this.game.audio.playBeadClack(1.05);
            this.game.changeState('play', { levelId: lvl.id });
          },
        })
      );
    });

    this.buttons.push(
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
      })
    );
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
    ctx.fillText('Select a Level', w / 2, 110);

    const startX = 140;
    const cardW = 188;
    const cardH = 240;
    const gap = 20;
    const y = 220;

    LEVELS.forEach((lvl, idx) => {
      const x = startX + idx * (cardW + gap);
      const unlocked = lvl.id <= this.game.progress.unlockedLevel;
      const completed = this.game.progress.completedLevels.includes(lvl.id);

      ctx.fillStyle = unlocked ? '#fff8ec' : '#dfd2bc';
      drawRoundedRect(ctx, x, y, cardW, cardH, 16);
      ctx.fill();

      ctx.strokeStyle = completed ? PALETTE.olive : unlocked ? PALETTE.wood : '#b0a18a';
      ctx.lineWidth = completed ? 3.5 : 2;
      ctx.stroke();

      ctx.fillStyle = PALETTE.terracotta;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(`Level ${lvl.id}`, x + cardW / 2, y + 36);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(lvl.title, x + cardW / 2, y + 82);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText(lvl.subtitle, x + cardW / 2, y + 114);

      if (completed) {
        ctx.fillStyle = PALETTE.olive;
        ctx.font = 'bold 14px Georgia, serif';
        ctx.fillText('✓ Completed', x + cardW / 2, y + 148);
      }
    });
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
