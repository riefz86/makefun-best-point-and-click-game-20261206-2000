// Mouse input: turns pointer events on the canvas into logical game coordinates, tracks
// which hotspot the pointer rests on, and answers what the cursor should say. The cursor
// itself is drawn by the renderer (a verb label that follows the pointer), so the game can
// name its verb instead of relying on the browser's few built-in cursors.
import { VIEW } from './config.js';

export function createInput(canvas, world) {
  const pointer = { x: 0, y: 0, inside: false, hover: null, down: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function refreshHover() {
    pointer.hover = pointer.inside ? world.hotspotAt(pointer.x, pointer.y) : null;
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toLogical(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.inside = true;
    refreshHover();
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    pointer.hover = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toLogical(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.down = true;
    world.click(pos.x, pos.y);
    refreshHover();
  });

  canvas.addEventListener('pointerup', () => {
    pointer.down = false;
  });

  /** The verb label for the cursor: what clicking here would do, or where Ember would walk. */
  function cursorLabel() {
    if (!pointer.inside) return null;
    if (pointer.hover) {
      const spot = pointer.hover;
      const verb = world.verbFor(spot);
      const item = world.state.selectedItem;
      if (item) return `Use ${itemName(item)} on ${spot.label}`;
      return `${verb} ${spot.label}`;
    }
    if (pointer.y >= 648) return 'Pack';
    return 'Walk here';
  }

  function itemName(item) {
    return item === 'oil' ? 'Oil Flask' : item === 'flint' ? 'Flint' : 'Spectacles';
  }

  return { pointer, cursorLabel };
}
