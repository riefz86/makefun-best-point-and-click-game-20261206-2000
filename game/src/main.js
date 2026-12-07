// Boot and the one loop: input is read through events, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between three screens:
// title, play and ending, and between the cottage and the lamp room.
//
// ?shot=title|cottage|lamp|dawn stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot. The scenes are deterministic: the
// stars and the sea shimmer come from fixed tables and the shot paints at one fixed time.
import { STEP } from './config.js';
import { createWorld, SCREEN_ENDING, SCREEN_TITLE } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';
import { createAudio } from './audio.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  if (scene.cursor) renderer.setFakeCursor(scene.cursor.x, scene.cursor.y, scene.cursor.label);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, null, SHOT_TIME);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  window.__game = world.state;
  let best = 0;
  try {
    best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    best = 0;
  }
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  // A click's sound follows what the click did: a step, a find, or the lamp waking.
  canvas.addEventListener('pointerdown', () => {
    const before = world.state.flags.lampLit;
    const had = world.state.inventory.length;
    window.setTimeout(() => {
      if (world.state.flags.lampLit && !before) audio.light();
      else if (world.state.inventory.length > had) audio.pickup();
      else audio.click();
    }, 0);
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      // The clock runs on the title and in play, so the fire flickers and Marlow dozes even
      // before the game starts; it rests on the ending screen.
      if (world.state.screen !== SCREEN_ENDING) world.step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(world.state, input, world.state.time);
    if (world.state.screen === SCREEN_ENDING && best === 0) {
      best = 1;
      try {
        window.localStorage.setItem(BEST_KEY, '1');
      } catch {
        // Storage can be off: the ending still shows.
      }
      announce('The lantern burns bright. Dawn breaks over Grey Gull Bay. The End.');
    }
  }

  announce('Ember and the Last Lantern. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
