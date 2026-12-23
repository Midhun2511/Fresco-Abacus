import { DialogueSystem } from '../dialogue/DialogueSystem.js';
import { PALETTE } from '../engine/UI.js';

/**
 * Reusable game state that presents a character dialogue sequence
 * over a warm Renaissance workshop backdrop.
 */
export class DialogueState {
  constructor(game) {
    this.game = game;
    this.dialogue = null;
    this.title = '';
  }

  enter({ lines = [], title = '', onComplete = null } = {}) {
    this.title = title;
    this.dialogue = new DialogueSystem(this.game, { lines, onComplete });
  }

  exit() {
    this.dialogue = null;
  }

  update(dt) {
    if (this.dialogue) {
      this.dialogue.update(dt);
    }
  }

  handleInput(event) {
    if (this.dialogue) {
      this.dialogue.handleInput(event);
    }
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;

    // Warm workshop backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3a2b1e');
    bg.addColorStop(0.65, '#6e4e35');
    bg.addColorStop(1, '#2b2118');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (this.title) {
      ctx.save();
      ctx.fillStyle = PALETTE.plaster;
      ctx.font = 'bold 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.title, w / 2, 56);
      ctx.restore();
    }

    if (this.dialogue) {
      this.dialogue.render(ctx);
    }
  }
}
