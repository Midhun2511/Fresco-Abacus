import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';

export class SettingsState {
  constructor(game) {
    this.game = game;
    this.buttons = [];
    this.resetConfirmed = false;
  }

  enter() {
    this.resetConfirmed = false;
    const cx = this.game.virtualWidth / 2;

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
      new Button({
        x: cx - 160,
        y: 250,
        w: 320,
        h: 56,
        label: this.game.audio.muted ? 'Sound: Muted' : 'Sound: On',
        variant: 'secondary',
        onClick: () => {
          const muted = this.game.audio.toggleMute();
          this.buttons[1].label = muted ? 'Sound: Muted' : 'Sound: On';
          if (!muted) this.game.audio.playBeadClack(1.05);
        },
      }),
      new Button({
        x: cx - 160,
        y: 330,
        w: 320,
        h: 56,
        label: 'Replay Opening Cinematic',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(1.0);
          this.game.changeState('cinematic');
        },
      }),
      new Button({
        x: cx - 160,
        y: 410,
        w: 320,
        h: 56,
        label: 'Reset Level Progress',
        variant: 'primary',
        onClick: () => {
          this.game.progress = { unlockedLevel: 1, completedLevels: [] };
          this.game.saveProgress();
          this.resetConfirmed = true;
          this.game.audio.playBeadClack(0.8);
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
    ctx.fillText('Settings', w / 2, 118);

    ctx.fillStyle = '#fff8ec';
    drawRoundedRect(ctx, w / 2 - 240, 190, 480, 340, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3;
    ctx.stroke();

    if (this.resetConfirmed) {
      ctx.fillStyle = PALETTE.olive;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('✓ Progress reset to Level 1', w / 2, 495);
    }
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
