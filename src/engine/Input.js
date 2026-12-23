/**
 * Unified pointer and keyboard input manager that maps screen coordinates
 * into the game's virtual coordinate space and forwards events to the active state.
 */
export class Input {
  constructor(game) {
    this.game = game;
    this.pointer = { x: -1, y: -1, down: false };

    this._onPointerMove = this.handlePointerMove.bind(this);
    this._onPointerDown = this.handlePointerDown.bind(this);
    this._onPointerUp = this.handlePointerUp.bind(this);
    this._onKeyDown = this.handleKeyDown.bind(this);
    this._onKeyUp = this.handleKeyUp.bind(this);

    const canvas = game.canvas;
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  destroy() {
    const canvas = this.game.canvas;
    canvas.removeEventListener('pointermove', this._onPointerMove);
    canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }

  handlePointerMove(e) {
    const pos = this.game.screenToVirtual(e.clientX, e.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.dispatch({ type: 'pointermove', x: pos.x, y: pos.y });
  }

  handlePointerDown(e) {
    const pos = this.game.screenToVirtual(e.clientX, e.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.down = true;
    this.game.audio.unlock();
    this.dispatch({ type: 'pointerdown', x: pos.x, y: pos.y, button: e.button });
  }

  handlePointerUp(e) {
    const pos = this.game.screenToVirtual(e.clientX, e.clientY);
    this.pointer.x = pos.x;
    this.pointer.y = pos.y;
    this.pointer.down = false;
    this.dispatch({ type: 'pointerup', x: pos.x, y: pos.y, button: e.button });
  }

  handleKeyDown(e) {
    if (e.key === 'm' || e.key === 'M') {
      this.game.audio.toggleMute();
    }
    this.dispatch({ type: 'keydown', key: e.key, code: e.code });
  }

  handleKeyUp(e) {
    this.dispatch({ type: 'keyup', key: e.key, code: e.code });
  }

  dispatch(event) {
    const state = this.game.currentState;
    if (state && typeof state.handleInput === 'function') {
      state.handleInput(event);
    }
  }
}
