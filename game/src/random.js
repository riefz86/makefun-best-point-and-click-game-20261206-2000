// A tiny seeded random source (mulberry32): the game needs no randomness while playing, but
// the fire's flicker, the stars and the sea shimmer all draw from one seed, so a screenshot
// staged with a fixed seed paints the same frame every time.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed set of pseudo-random values in [0, 1), so a painted scene never re-rolls. */
export function fixedTable(seed, count) {
  const random = createRandom(seed);
  const table = [];
  for (let index = 0; index < count; index += 1) table.push(random());
  return table;
}
