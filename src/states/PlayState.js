import { CalculationEngine } from '../abacus/CalculationEngine.js';
import { MosaicAbacus } from '../abacus/MosaicAbacus.js';
import { Leonardo, drawInteractionIndicator } from '../characters/Leonardo.js';
import { getLevelDialogue } from '../dialogue/storyData.js';
import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';
import { RenaissanceDome } from '../environment/RenaissanceDome.js';
import { LEVELS, getLevelById } from '../levels/levels.js';
import { TutorialOverlay } from '../tutorial/TutorialOverlay.js';
import { GameHUD } from '../ui/GameHUD.js';

export class PlayState {
  constructor(game) {
    this.game = game;
    this.level = LEVELS[0];
    this.puzzleIndex = 0;
    this.abacus = new MosaicAbacus(2);
    this.calcEngine = new CalculationEngine();
    this.evaluation = null;
    this.buttons = [];
    this.solveTimer = 0;
    this.isSolved = false;
    this.elapsed = 0;
    this.leonardo = new Leonardo({ x: 200, y: 625 });
    this.hud = new GameHUD();
    this.dome = new RenaissanceDome();
    this.tutorial = new TutorialOverlay(game);
    this.levelDuration = 180;
    this.remainingTime = 120;
    this.hintsLeft = 3;
    this.activeHotspot = null;
    this.contextMessage = null;
    this.contextTimer = 0;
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
      this.levelDuration = this.level.duration || 120;
      this.remainingTime = this.levelDuration;
      this.hintsLeft = 3;

      const abacusW = 820;
      const abacusX = (this.game.virtualWidth - abacusW) / 2;
      this.abacus = new MosaicAbacus(
        this.level.columns,
        {
          x: abacusX,
          y: 185,
          w: abacusW,
          h: 365,
        },
        {
          linkedTracks: this.level.linkedTracks,
          restrictedPeg: this.level.restrictedPeg,
          dryingZones: this.level.id >= 4,
        }
      );

      if (this.level.id === 1 && this.puzzleIndex === 0) {
        this.tutorial.start();
      } else {
        this.tutorial.active = false;
      }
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
        label: 'Hint',
        variant: 'secondary',
        onClick: () => {
          this.useHint();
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

  useHint() {
    if (this.hintsLeft <= 0 || !this.evaluation) return;
    const unbalanced = this.evaluation.columns.find((c) => c.status !== 'balanced');
    if (!unbalanced) return;
    this.hintsLeft -= 1;
    const dir = unbalanced.status === 'over' ? 'fewer' : 'more';
    this.contextMessage = `Hint: Set the ${unbalanced.label} track to ${unbalanced.targetDigit} (needs ${dir}).`;
    this.contextTimer = 4.0;
    this.game.audio.playBeadClack(1.15);
  }

  resetAbacus() {
    if (this.isSolved) return;
    this.abacus.reset();
    this.game.audio.playBeadClack(0.8);
  }

  get currentPuzzle() {
    return this.level.puzzles[this.puzzleIndex];
  }

  update(dt) {
    this.elapsed += dt;
    this.dome.update(dt);
    if (!this.isSolved && this.remainingTime > 0) {
      const dryRate = this.level.plasterDryRate || 1;
      this.remainingTime = Math.max(0, this.remainingTime - dt * dryRate);
      if (this.remainingTime <= 0) {
        this.game.changeState('failure', { levelId: this.level.id });
        return;
      }
    }
    const tideInterval = this.level.tideInterval || 12;
    const tideRising = Math.floor(this.elapsed / tideInterval) % 2 === 0;
    const tideStrength = this.level.tideStrength || 0;
    const waveMod = 0.75 + 0.35 * Math.sin(this.elapsed * 0.9);
    const tideForce = tideStrength * waveMod * (tideRising ? 1 : -1);
    this.abacus.update(dt, { tideForce });
    this.evaluation = this.calcEngine.evaluate(this.abacus, this.currentPuzzle.target);
    this.leonardo.update(dt);

    // Check proximity to workshop puzzle objects
    const hotspots = [
      {
        id: 'board',
        x: 165,
        y: 590,
        indicatorY: 530,
        label: '[E] Calculation Board',
        message: 'Leonardo: "Roman numerals & ratios—each rod multiplies by ten!"',
      },
      {
        id: 'abacus',
        x: 640,
        y: 605,
        indicatorY: 550,
        label: '[E] Inspect Abacus',
        message: `Leonardo: "Target is ${this.currentPuzzle.target}. Lapis = 5, Terracotta = 1."`,
      },
      {
        id: 'scaffold',
        x: 1110,
        y: 605,
        indicatorY: 530,
        label: '[E] Scaffolding',
        message: 'Leonardo: "Master Aurelio’s dome frescoes await once this ledger is balanced."',
      },
    ];

    this.activeHotspot = null;
    for (const h of hotspots) {
      if (Math.abs(this.leonardo.x - h.x) < 110) {
        this.activeHotspot = h;
        break;
      }
    }

    if (this.contextTimer > 0) {
      this.contextTimer -= dt;
      if (this.contextTimer <= 0) {
        this.contextMessage = null;
      }
    }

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
      this.abacus.reset();
    } else {
      const timeRatio = this.remainingTime / this.levelDuration;
      let stars = 1;
      if (timeRatio >= 0.45 && this.hintsLeft >= 2) stars = 3;
      else if (timeRatio >= 0.2) stars = 2;

      this.game.completeLevel(this.level.id, LEVELS.length, stars);
      this.game.audio.playVictory();
      const postLines = getLevelDialogue(this.level.id, 'post');
      if (postLines.length > 0) {
        this.game.changeState('dialogue', {
          lines: postLines,
          title: `Level ${this.level.id} Complete`,
          onComplete: () => {
            if (this.level.id === LEVELS.length) {
              this.game.changeState('finalSummary');
            } else {
              this.game.changeState('victory', { levelId: this.level.id, stars });
            }
          },
        });
      } else {
        if (this.level.id === LEVELS.length) {
          this.game.changeState('finalSummary');
        } else {
          this.game.changeState('victory', { levelId: this.level.id, stars });
        }
      }
    }
  }

  checkSolution() {
    if (this.isSolved) return;
    if (this.abacus.getTotalValue() === this.currentPuzzle.target) {
      this.isSolved = true;
      this.solveTimer = 0;
      this.tutorial.onPuzzleSolved();
      this.game.audio.playChime();
    }
  }

  handleInput(event) {
    if (this.tutorial.handleInput(event)) return;
    for (const btn of this.buttons) {
      if (btn.handleInput(event)) return;
    }

    if (event.type === 'keyup') {
      this.leonardo.handleKey(event.code, false);
      return;
    }

    if (event.type === 'keydown') {
      this.leonardo.handleKey(event.code, true);
      if (event.code === 'KeyE' && this.activeHotspot) {
        this.contextMessage = this.activeHotspot.message;
        this.contextTimer = 3.5;
        this.game.audio.playBeadClack(1.1);
        return;
      }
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
      if (this.abacus.onPointerDown(event.x, event.y)) {
        this.game.audio.playBeadClack(1.05);
      } else if (event.y >= 570) {
        this.leonardo.setTarget(event.x, event.y);
      }
    } else if (event.type === 'pointermove' && !this.isSolved) {
      this.abacus.onPointerMove(event.x);
    } else if (event.type === 'pointerup' && !this.isSolved) {
      if (this.abacus.onPointerUp()) {
        this.game.audio.playBeadClack(0.9);
        this.tutorial.onTileMoved(this.abacus.getTotalValue());
        this.checkSolution();
      }
    }
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    this.dome.render(ctx, w, h, {
      mood: 'bright',
      collapsingScaffold: Boolean(this.level.collapsingScaffold),
    });

    this.hud.render(ctx, w, h, {
      levelId: this.level.id,
      levelTitle: this.level.title,
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: this.level.puzzles.length,
      targetSum: this.currentPuzzle.target,
      actualSum: this.abacus.getTotalValue(),
      remainingTime: this.remainingTime,
      dryingPercent: (1 - this.remainingTime / this.levelDuration) * 100,
      tideRising: Math.floor(this.elapsed / (this.level.tideInterval || 12)) % 2 === 0,
      hintsLeft: this.hintsLeft,
      isSolved: this.isSolved,
    });

    // Abacus & column-sum balance badges
    this.abacus.render(ctx);
    if (this.evaluation) {
      this.calcEngine.renderColumnBadges(ctx, this.abacus, this.evaluation);
    }
    this.tutorial.render(ctx);

    // Interactive Leonardo & proximity indicators
    this.leonardo.render(ctx);
    if (this.activeHotspot) {
      drawInteractionIndicator(
        ctx,
        this.activeHotspot.x,
        this.activeHotspot.indicatorY,
        this.activeHotspot.label,
        this.elapsed
      );
    }

    if (this.contextMessage) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 248, 236, 0.95)';
      drawRoundedRect(ctx, w / 2 - 290, h - 108, 580, 40, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.terracotta;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.contextMessage, w / 2, h - 88);
      ctx.restore();
    }

    // Current total readout at bottom
    ctx.save();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `Target: ${this.currentPuzzle.target}   •   Current Sum: ${this.abacus.getTotalValue()}`,
      w / 2,
      h - 44
    );
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }
  }
}
