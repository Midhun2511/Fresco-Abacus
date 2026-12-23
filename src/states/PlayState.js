import { AbacusModel } from '../abacus/AbacusModel.js';
import { AbacusRenderer } from '../abacus/AbacusRenderer.js';
import { getLevelDialogue } from '../dialogue/storyData.js';
import { Button, PALETTE, drawFrescoBackground, drawRoundedRect } from '../engine/UI.js';
import { LEVELS, getLevelById } from '../levels/levels.js';

export class PlayState {
  constructor(game) {
    this.game = game;
    this.level = LEVELS[0];
    this.puzzleIndex = 0;
    this.model = new AbacusModel(2);
    this.renderer = new AbacusRenderer(this.model);
    this.buttons = [];
    this.solveTimer = 0;
    this.isSolved = false;
  }

  enter({ levelId = 1, resume = false, skipDialogue = false } = {}) {
    if (!resume && !skipDialogue) {
      const preLines = getLevelDialogue(levelId, 'pre');
      if (preLines.length > 0) {
        const lvl = getLevelById(levelId);
        this.game.changeState('dialogue', {
          lines: preLines,
          title: `Level ${lvl.id}: ${lvl.title}`,
          onComplete: () => {
            this.game.changeState('play', { levelId, skipDialogue: true });
          },
        });
        return;
      }
    }

    if (!resume) {
      this.level = getLevelById(levelId);
      this.puzzleIndex = 0;
      this.isSolved = false;
      this.solveTimer = 0;

      const abacusW = Math.min(860, 260 + this.level.columns * 150);
      const abacusX = (this.game.virtualWidth - abacusW) / 2;
      this.model = new AbacusModel(this.level.columns);
      this.renderer = new AbacusRenderer(this.model, {
        x: abacusX,
        y: 185,
        w: abacusW,
        h: 410,
      });
    }

    this.buttons = [
      new Button({
        x: 52,
        y: 36,
        w: 120,
        h: 44,
        label: 'Pause',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.9);
          this.game.changeState('pause', { levelId: this.level.id });
        },
      }),
      new Button({
        x: this.game.virtualWidth - 290,
        y: 36,
        w: 116,
        h: 44,
        label: 'Reset',
        variant: 'ghost',
        onClick: () => {
          this.resetAbacus();
        },
      }),
      new Button({
        x: this.game.virtualWidth - 160,
        y: 36,
        w: 110,
        h: 44,
        label: this.game.audio.muted ? 'Unmute' : 'Mute',
        variant: 'ghost',
        onClick: () => {
          const muted = this.game.audio.toggleMute();
          this.buttons[2].label = muted ? 'Unmute' : 'Mute';
        },
      }),
    ];
  }

  exit() {}

  resetAbacus() {
    if (this.isSolved) return;
    this.model.reset();
    this.game.audio.playBeadClack(0.8);
  }

  get currentPuzzle() {
    return this.level.puzzles[this.puzzleIndex];
  }

  update(dt) {
    this.renderer.update(dt);

    if (this.isSolved) {
      this.solveTimer += dt;
      if (this.solveTimer >= 0.75) {
        this.advancePuzzle();
      }
    }
  }

  advancePuzzle() {
    this.isSolved = false;
    this.solveTimer = 0;

    if (this.puzzleIndex + 1 < this.level.puzzles.length) {
      this.puzzleIndex += 1;
      this.model.reset();
    } else {
      this.game.completeLevel(this.level.id, LEVELS.length);
      this.game.audio.playVictory();
      const postLines = getLevelDialogue(this.level.id, 'post');
      if (postLines.length > 0) {
        this.game.changeState('dialogue', {
          lines: postLines,
          title: `Level ${this.level.id} Complete`,
          onComplete: () => {
            this.game.changeState('victory', { levelId: this.level.id });
          },
        });
      } else {
        this.game.changeState('victory', { levelId: this.level.id });
      }
    }
  }

  checkSolution() {
    if (this.isSolved) return;
    if (this.model.getTotalValue() === this.currentPuzzle.target) {
      this.isSolved = true;
      this.solveTimer = 0;
      this.game.audio.playChime();
    }
  }

  handleInput(event) {
    for (const btn of this.buttons) {
      if (btn.handleInput(event)) return;
    }

    if (event.type === 'keydown') {
      if (event.key === 'Escape' || event.key === 'p' || event.key === 'P') {
        this.game.changeState('pause', { levelId: this.level.id });
        return;
      }
      if (event.key === 'r' || event.key === 'R') {
        this.resetAbacus();
        return;
      }
      if (event.key === 'm' || event.key === 'M') {
        this.buttons[2].label = this.game.audio.muted ? 'Unmute' : 'Mute';
        return;
      }
    }

    if (event.type === 'pointerdown' && !this.isSolved) {
      const hit = this.renderer.hitTest(event.x, event.y);
      if (hit) {
        if (hit.type === 'heaven') {
          this.model.toggleHeaven(hit.col);
          this.game.audio.playBeadClack(1.15);
        } else {
          this.model.clickEarth(hit.col, hit.beadIndex);
          this.game.audio.playBeadClack(0.95);
        }
        this.checkSolution();
      }
    }
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    drawFrescoBackground(ctx, w, h);

    ctx.save();
    // Level header
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Level ${this.level.id}: ${this.level.title}`, w / 2, 52);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(
      `Puzzle ${this.puzzleIndex + 1} of ${this.level.puzzles.length}`,
      w / 2,
      82
    );

    // Target prompt banner
    const bannerW = 460;
    const bannerH = 62;
    const bannerX = w / 2 - bannerW / 2;
    const bannerY = 104;

    ctx.fillStyle = this.isSolved ? '#dce8cf' : '#fff8ec';
    drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 14);
    ctx.fill();

    ctx.strokeStyle = this.isSolved ? PALETTE.olive : PALETTE.terracotta;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = this.isSolved ? PALETTE.olive : PALETTE.terracottaDark;
    ctx.font = 'bold 30px Georgia, serif';
    const label = this.isSolved
      ? `✓ Matched: ${this.currentPuzzle.target}`
      : `Set: ${this.currentPuzzle.prompt}`;
    ctx.fillText(label, w / 2, bannerY + bannerH / 2 + 1);

    ctx.restore();

    // Abacus
    this.renderer.render(ctx);

    // Current total readout at bottom
    ctx.save();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Current Value: ${this.model.getTotalValue()}`, w / 2, h - 44);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
