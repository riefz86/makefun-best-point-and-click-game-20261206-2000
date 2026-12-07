// The screenshot scenes behind ?shot=title|cottage|lamp|dawn. Each one sets the world to a
// fixed, hand-chosen moment of a real playthrough — inventory, flags, dialogue and where
// Ember stands — then paints it at a fixed time, so the same seed always gives the same
// frame. Nothing here is faked: the dialogue lines and the inventory are states the story
// itself can reach.
import { SCENE_COTTAGE, SCENE_LAMP } from './config.js';
import { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export const SHOT_TIME = 2.4;

/** Put `world` into the named scene and return the screen to draw and a fake cursor to show. */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'title') {
    state.screen = SCREEN_TITLE;
    state.player.x = 640;
    state.player.y = 620;
    return { screen: SCREEN_TITLE, cursor: null };
  }
  if (name === 'lamp') {
    state.screen = SCREEN_PLAY;
    state.scene = SCENE_LAMP;
    state.flags.metMarlow = true;
    state.flags.gaveSpectacles = true;
    state.flags.chestOpen = true;
    state.flags.spectaclesTaken = true;
    state.flags.tookOil = true;
    state.flags.tookFlint = true;
    state.inventory = ['oil', 'flint'];
    state.player.x = 470;
    state.player.y = 520;
    state.dialogue = {
      speaker: 'Ember',
      text: 'The great lamp, dark and cold. One flask of oil, one spark — and the bay will see us.',
    };
    return { screen: SCREEN_PLAY, cursor: { x: 640, y: 330, label: 'Look at Great Lamp' } };
  }
  if (name === 'dawn') {
    state.screen = SCREEN_ENDING;
    state.scene = SCENE_LAMP;
    state.flags.metMarlow = true;
    state.flags.gaveSpectacles = true;
    state.flags.chestOpen = true;
    state.flags.spectaclesTaken = true;
    state.flags.tookOil = true;
    state.flags.tookFlint = true;
    state.flags.oiledLamp = true;
    state.flags.lampLit = true;
    state.inventory = [];
    state.player.x = 520;
    state.player.y = 620;
    return { screen: SCREEN_ENDING, cursor: null };
  }
  // The cover's companion: the cottage mid-game, Marlow remembering, pack full.
  state.screen = SCREEN_PLAY;
  state.scene = SCENE_COTTAGE;
  state.flags.metMarlow = true;
  state.flags.gaveSpectacles = true;
  state.flags.chestOpen = true;
  state.flags.spectaclesTaken = true;
  state.flags.tookOil = true;
  state.flags.tookFlint = true;
  state.inventory = ['oil', 'flint'];
  state.player.x = 460;
  state.player.y = 520;
  state.dialogue = {
    speaker: 'Marlow',
    text: 'The flint? I tucked it in my old boot by the door, for safekeeping. Clever, eh? Go on, take it.',
  };
  return { screen: SCREEN_PLAY, cursor: { x: 371, y: 400, label: 'Talk to Old Marlow' } };
}
