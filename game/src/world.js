// The game's state and its rules of motion, with no drawing and no browser in it: where
// Ember stands, where she is walking, what she carries, which scene she is in, and what
// happens when an action finishes. Clicking a hotspot makes her walk to its stand point
// first and only then act, so walking and using answer at once, as a point-and-click should.
import { HOTSPOTS, SCENE_COTTAGE, SCENE_LAMP, WALK_SPEED } from './config.js';
import { describe, freshFlags, takeFrom, talkTo, useItem } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

const SCENE_START = {
  [SCENE_COTTAGE]: { x: 640, y: 620 },
  [SCENE_LAMP]: { x: 400, y: 620 },
};

export function createWorld() {
  const flags = freshFlags();
  const state = {
    screen: SCREEN_TITLE,
    scene: SCENE_COTTAGE,
    player: { x: 640, y: 620, moving: false, facing: 1, bob: 0 },
    walkTarget: null,
    pendingAction: null,
    inventory: [],
    selectedItem: null,
    dialogue: null,
    flags,
    time: 0,
    litAt: 0,
  };

  function hotspots() {
    return HOTSPOTS[state.scene];
  }

  function hotspotAt(x, y) {
    for (const spot of hotspots()) {
      const [rx, ry, rw, rh] = spot.rect;
      if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spot;
    }
    return null;
  }

  function walkTo(x, y) {
    state.walkTarget = { x: Math.max(40, Math.min(1240, x)), y: Math.max(500, Math.min(690, y)) };
  }

  function say(line) {
    state.dialogue = line;
  }

  function applyEffects(effects) {
    if (!effects) return;
    if (effects.flags) Object.assign(state.flags, effects.flags);
    if (effects.give && !state.inventory.includes(effects.give)) state.inventory.push(effects.give);
    if (effects.remove) {
      state.inventory = state.inventory.filter((item) => item !== effects.remove);
      if (state.selectedItem === effects.remove) state.selectedItem = null;
    }
    if (effects.goto) {
      state.scene = effects.goto;
      state.player.x = SCENE_START[effects.goto].x;
      state.player.y = SCENE_START[effects.goto].y;
      state.walkTarget = null;
      state.pendingAction = null;
    }
    if (effects.ending) {
      state.litAt = state.time;
      state.screen = SCREEN_ENDING;
    }
  }

  function doAction(action) {
    const { kind, spot, item } = action;
    if (spot.id === 'stairs') {
      applyEffects({ goto: SCENE_LAMP });
      return;
    }
    if (spot.id === 'downstairs') {
      applyEffects({ goto: SCENE_COTTAGE });
      return;
    }
    let result;
    if (kind === 'use') result = useItem(item, spot.id, state.flags);
    else if (kind === 'talk') result = talkTo(spot.id, state.flags);
    else if (kind === 'take') result = takeFrom(spot.id, state.flags);
    else result = describe(spot.id, state.flags);
    if (result) {
      say({ speaker: result.speaker, text: result.text });
      applyEffects(result.effects);
    }
  }

  /** Decide the verb for a hotspot: taking when it holds something, talking to Marlow,
   * going where the stairs lead, looking at everything else. */
  function verbFor(spot) {
    if (state.selectedItem) return 'Use';
    if (spot.id === 'chest') return state.flags.chestOpen ? 'Look at' : 'Open';
    if (spot.id === 'table') return state.flags.spectaclesTaken ? 'Look at' : 'Take';
    if (spot.id === 'boot') return state.flags.gaveSpectacles && !state.flags.tookFlint ? 'Take' : 'Look at';
    if (spot.id === 'marlow') return 'Talk to';
    if (spot.id === 'stairs') return 'Go up';
    if (spot.id === 'downstairs') return 'Go down';
    return 'Look at';
  }

  function kindFor(spot) {
    if (state.selectedItem) return 'use';
    if (spot.id === 'marlow') return 'talk';
    if (spot.id === 'chest' || spot.id === 'table' || spot.id === 'boot') return 'take';
    return 'look';
  }

  /** A click at logical (x, y): dismiss dialogue first, then inventory, then walk or act. */
  function click(x, y) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      return 'start';
    }
    if (state.screen === SCREEN_ENDING) {
      reset();
      return 'restart';
    }
    if (state.dialogue) {
      state.dialogue = null;
      return 'dismiss';
    }
    // The inventory strip: pick an item up, or put it back down. Slots sit at x = 84 + i*76,
    // as the renderer draws them.
    if (y >= 648) {
      const index = Math.floor((x - 84) / 76);
      if (index >= 0 && index < state.inventory.length && x >= 84) {
        const item = state.inventory[index];
        state.selectedItem = state.selectedItem === item ? null : item;
        return 'inventory';
      }
      state.selectedItem = null;
      return 'inventory';
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      const [sx, sy] = spot.stand;
      walkTo(sx, sy);
      state.pendingAction = { kind: kindFor(spot), spot, item: state.selectedItem };
      return 'hotspot';
    }
    walkTo(x, y);
    state.pendingAction = null;
    return 'walk';
  }

  function step(dt) {
    state.time += dt;
    const player = state.player;
    if (state.walkTarget) {
      const dx = state.walkTarget.x - player.x;
      const dy = state.walkTarget.y - player.y;
      const dist = Math.hypot(dx, dy);
      const stepLen = WALK_SPEED * dt;
      if (dist <= stepLen) {
        player.x = state.walkTarget.x;
        player.y = state.walkTarget.y;
        state.walkTarget = null;
        player.moving = false;
        if (state.pendingAction) {
          const action = state.pendingAction;
          state.pendingAction = null;
          doAction(action);
        }
      } else {
        player.x += (dx / dist) * stepLen;
        player.y += (dy / dist) * stepLen;
        player.facing = dx >= 0 ? 1 : -1;
        player.moving = true;
        player.bob += dt * 10;
      }
    } else {
      player.moving = false;
    }
  }

  function reset() {
    const fresh = freshFlags();
    Object.keys(state.flags).forEach((key) => delete state.flags[key]);
    Object.assign(state.flags, fresh);
    state.screen = SCREEN_TITLE;
    state.scene = SCENE_COTTAGE;
    state.player.x = 640;
    state.player.y = 620;
    state.walkTarget = null;
    state.pendingAction = null;
    state.inventory = [];
    state.selectedItem = null;
    state.dialogue = null;
    state.time = 0;
    state.litAt = 0;
  }

  return { state, hotspots, hotspotAt, verbFor, click, step, reset, say };
}
