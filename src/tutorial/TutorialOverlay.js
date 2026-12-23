import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';

const TUTORIAL_STEPS = [
  {
    speaker: 'Master Aurelio',
    text: 'Select any mosaic tile on the Ones track and drag it right, past the dashed reckoning line.',
  },
  {
    speaker: 'Master Aurelio',
    text: 'Watch the column-sum badge on the right! Lapis tiles count as 5, terracotta tiles count as 1.',
  },
  {
    speaker: 'Master Aurelio',
    text: 'Now balance the Ones track to 7 (one 5-tile and two 1-tiles) to complete your first puzzle!',
  },
];

/**
 * Interactive beginner tutorial overlay for Level 1, Puzzle 1.
 */
export class TutorialOverlay {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.step = 0;
    this.dismissButton = new Button({
      x: game.virtualWidth - 210,
      y: 112,
      w: 150,
      h: 36,
      label: 'Skip Tutorial',
      variant: 'ghost',
      onClick: () => {
        this.active = false;
      },
    });
  }

  start() {
    this.active = true;
    this.step = 0;
  }

  onTileMoved(totalValue) {
    if (!this.active) return;
    if (this.step === 0 && totalValue > 0) {
      this.step = 1;
    } else if (this.step === 1 && totalValue > 0) {
      this.step = 2;
    }
  }

  onPuzzleSolved() {
    this.active = false;
  }

  handleInput(event) {
    if (!this.active) return false;
    return this.dismissButton.handleInput(event);
  }

  render(ctx) {
    if (!this.active) return;
    const { virtualWidth: w } = this.game;
    const current = TUTORIAL_STEPS[this.step];
    if (!current) return;

    ctx.save();
    const boxW = 620;
    const boxH = 64;
    const bx = w / 2 - boxW / 2;
    const by = 562;

    ctx.fillStyle = 'rgba(255, 248, 236, 0.96)';
    drawRoundedRect(ctx, bx, by, boxW, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${current.speaker} (Tutorial ${this.step + 1}/3):`, bx + 18, by + 10);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(current.text, bx + 18, by + 33);
    ctx.restore();

    this.dismissButton.render(ctx);
  }
}
