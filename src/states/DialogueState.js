import { DialogueSystem } from '../dialogue/DialogueSystem.js';
import { PALETTE } from '../engine/UI.js';
import { RenaissanceDome } from '../environment/RenaissanceDome.js';

/**
 * Reusable game state that presents a character dialogue sequence
 * over the Renaissance dome workshop backdrop.
 */
export class DialogueState {
  constructor(game) {
    this.game = game;
    this.dialogue = null;
    this.title = '';
    this.dome = new RenaissanceDome();
  }

  enter({ lines = [], title = '', onComplete = null } = {}) {
    this.title = title;
    this.dialogue = new DialogueSystem(this.game, { lines, onComplete });
  }

  exit() {
    this.dialogue = null;
  }

  update(dt) {
    this.dome.update(dt);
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
    this.dome.render(ctx, w, h, { mood: 'workshop' });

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
