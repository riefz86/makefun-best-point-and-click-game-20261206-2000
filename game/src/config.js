// Shared constants for "Ember & the Last Lantern": the canvas size, the palette, the walk
// speed, and every hotspot's place in each scene. Nothing here draws or decides rules; it
// only names the numbers the other modules share, so a scene can be re-laid-out from one file.
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 470;
export const WALK_SPEED = 260;
export const STEP = 1 / 60;
export const BEST_KEY = 'ember-last-lantern-best';

// A warm dusk palette: the cottage glows amber against a violet night, the lamp room is cold
// blue until the lantern is lit and turns gold.
export const PALETTE = {
  wallTop: '#8a5a34',
  wallBottom: '#5e3a22',
  floorLight: '#8a5f38',
  floorDark: '#6e4a2a',
  floorLine: '#54371e',
  skyDuskTop: '#2b1748',
  skyDuskMid: '#7a3a68',
  skyDuskLow: '#e8825a',
  seaNight: '#1d2f4d',
  seaDawn: '#e8a35c',
  fireCore: '#ffd76a',
  fireMid: '#ff8c2e',
  fireEdge: '#c33d12',
  parchment: '#f2e3c2',
  ink: '#2e2118',
  uiBar: '#241a12',
  uiBarEdge: '#4a3520',
  gold: '#e8b23a',
  emberCoat: '#2c3e63',
  emberScarf: '#c0392b',
  marlowShawl: '#4a6741',
};

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

// Hotspots: where they sit on screen, where Ember stands to use them, and the verb the
// cursor shows. `rect` is the hover box; `stand` is the floor point Ember walks to.
export const HOTSPOTS = {
  cottage: [
    { id: 'window', verb: 'Look at', label: 'Window', rect: [848, 88, 306, 214], stand: [1000, 560] },
    { id: 'fireplace', verb: 'Look at', label: 'Fireplace', rect: [58, 248, 206, 224], stand: [300, 600] },
    { id: 'portrait', verb: 'Look at', label: 'Portrait', rect: [578, 96, 96, 134], stand: [626, 560] },
    { id: 'marlow', verb: 'Talk to', label: 'Old Marlow', rect: [296, 318, 150, 164], stand: [520, 600] },
    { id: 'table', verb: 'Look at', label: 'Table', rect: [498, 408, 168, 96], stand: [582, 590] },
    { id: 'chest', verb: 'Open', label: 'Wooden Chest', rect: [716, 462, 168, 118], stand: [800, 620] },
    { id: 'boot', verb: 'Look at', label: 'Old Boot', rect: [992, 588, 92, 62], stand: [1036, 640] },
    { id: 'stairs', verb: 'Go up', label: 'Lamp Room Stairs', rect: [1140, 148, 122, 324], stand: [1180, 600] },
  ],
  lamp: [
    { id: 'lamp', verb: 'Look at', label: 'Great Lamp', rect: [540, 150, 200, 380], stand: [640, 620] },
    { id: 'lens', verb: 'Look at', label: 'Lens Window', rect: [120, 120, 260, 220], stand: [300, 600] },
    { id: 'sea', verb: 'Look at', label: 'Night Sea', rect: [900, 120, 260, 220], stand: [980, 600] },
    { id: 'downstairs', verb: 'Go down', label: 'Stairs Down', rect: [52, 300, 120, 260], stand: [180, 620] },
  ],
};

export const ITEMS = {
  oil: { name: 'Oil Flask', blurb: 'A brass flask, sloshing with lamp oil.' },
  flint: { name: 'Flint', blurb: 'A grey flint, sharp as a secret.' },
  spectacles: { name: 'Spectacles', blurb: "Marlow's round spectacles, smudged with soot." },
};
