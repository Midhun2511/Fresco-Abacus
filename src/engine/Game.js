import { Input } from './Input.js';
import { Audio } from './Audio.js';

/**
 * Core single-screen Canvas game engine with responsive virtual-coordinate
 * scaling, DPI awareness, and a reusable state machine.
 */
export class Game {
  constructor(canvas, { virtualWidth = 1280, virtualHeight = 720 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.virtualWidth = virtualWidth;
    this.virtualHeight = virtualHeight;

    // Viewport transform state (updated on resize)
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = 1;

    this.states = new Map();
    this.currentState = null;
    this.currentStateName = null;

    this.audio = new Audio();
    this.input = new Input(this);

    // Persistent progress
    this.progress = this.loadProgress();

    this._rafId = null;
    this._lastTime = 0;
    this._onResize = this.resize.bind(this);
    this._loop = this.loop.bind(this);
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem('fresco_abacus_progress');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
          completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
          stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
        };
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    return { unlockedLevel: 1, completedLevels: [], stars: {} };
  }

  saveProgress() {
    try {
      localStorage.setItem('fresco_abacus_progress', JSON.stringify(this.progress));
    } catch {
      // Ignore storage errors
    }
  }

  completeLevel(levelId, totalLevels, stars = 1) {
    if (!this.progress.completedLevels.includes(levelId)) {
      this.progress.completedLevels.push(levelId);
    }
    const prevStars = this.progress.stars[levelId] || 0;
    this.progress.stars[levelId] = Math.max(prevStars, stars);
    if (levelId >= this.progress.unlockedLevel && levelId < totalLevels) {
      this.progress.unlockedLevel = levelId + 1;
    }
    this.saveProgress();
  }

  registerState(name, stateInstance) {
    this.states.set(name, stateInstance);
  }

  changeState(name, params = {}) {
    const nextState = this.states.get(name);
    if (!nextState) {
      throw new Error(`Unknown game state: "${name}"`);
    }
    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit();
    }
    this.currentState = nextState;
    this.currentStateName = name;
    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(params);
    }
  }

  start() {
    window.addEventListener('resize', this._onResize);
    this.resize();
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    window.removeEventListener('resize', this._onResize);
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this.input.destroy();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    const cssWidth = Math.max(1, Math.floor(rect.width));
    const cssHeight = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(cssWidth * this.dpr);
    this.canvas.height = Math.floor(cssHeight * this.dpr);

    const scaleX = cssWidth / this.virtualWidth;
    const scaleY = cssHeight / this.virtualHeight;
    this.scale = Math.min(scaleX, scaleY);

    this.offsetX = (cssWidth - this.virtualWidth * this.scale) * 0.5;
    this.offsetY = (cssHeight - this.virtualHeight * this.scale) * 0.5;
  }

  screenToVirtual(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.offsetX) / this.scale;
    const y = (clientY - rect.top - this.offsetY) / this.scale;
    return { x, y };
  }

  loop(now) {
    const dt = Math.min((now - this._lastTime) / 1000, 0.05);
    this._lastTime = now;

    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt);
    }

    this.render();
    this._rafId = requestAnimationFrame(this._loop);
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Letterbox background
    const cssW = this.canvas.width / this.dpr;
    const cssH = this.canvas.height / this.dpr;
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(0, 0, cssW, cssH);

    // Virtual coordinate transform
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // Clip to virtual stage
    ctx.beginPath();
    ctx.rect(0, 0, this.virtualWidth, this.virtualHeight);
    ctx.clip();

    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(ctx);
    }

    ctx.restore();
  }
}
