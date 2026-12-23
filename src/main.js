import { Game } from './engine/Game.js';
import { CinematicState } from './states/CinematicState.js';
import { MenuState } from './states/MenuState.js';
import { LevelSelectState } from './states/LevelSelectState.js';
import { InstructionsState } from './states/InstructionsState.js';
import { SettingsState } from './states/SettingsState.js';
import { DialogueState } from './states/DialogueState.js';
import { PlayState } from './states/PlayState.js';
import { PauseState } from './states/PauseState.js';
import { VictoryState } from './states/VictoryState.js';
import { FailureState } from './states/FailureState.js';
import { FinalSummaryState } from './states/FinalSummaryState.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas, {
    virtualWidth: 1280,
    virtualHeight: 720,
  });

  game.registerState('cinematic', new CinematicState(game));
  game.registerState('menu', new MenuState(game));
  game.registerState('levelSelect', new LevelSelectState(game));
  game.registerState('instructions', new InstructionsState(game));
  game.registerState('settings', new SettingsState(game));
  game.registerState('dialogue', new DialogueState(game));
  game.registerState('play', new PlayState(game));
  game.registerState('pause', new PauseState(game));
  game.registerState('victory', new VictoryState(game));
  game.registerState('failure', new FailureState(game));
  game.registerState('finalSummary', new FinalSummaryState(game));

  game.changeState('cinematic');
  game.start();
});
