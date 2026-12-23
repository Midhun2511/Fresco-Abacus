import { Game } from './engine/Game.js';
import { MenuState } from './states/MenuState.js';
import { LevelSelectState } from './states/LevelSelectState.js';
import { PlayState } from './states/PlayState.js';
import { PauseState } from './states/PauseState.js';
import { VictoryState } from './states/VictoryState.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas, {
    virtualWidth: 1280,
    virtualHeight: 720,
  });

  game.registerState('menu', new MenuState(game));
  game.registerState('levelSelect', new LevelSelectState(game));
  game.registerState('play', new PlayState(game));
  game.registerState('pause', new PauseState(game));
  game.registerState('victory', new VictoryState(game));

  game.changeState('menu');
  game.start();
});
