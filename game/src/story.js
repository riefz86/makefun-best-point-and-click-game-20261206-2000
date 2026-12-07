// The story of "Ember & the Last Lantern": every line anyone says and every puzzle rule.
// Nothing here draws or listens for clicks; it only answers "what happens when Ember does
// this?" with a line of dialogue and the effects the world should apply. Marlow remembers:
// what he says about the flint changes once Ember returns his spectacles, and the lamp only
// lights when it has been oiled first and then sparked.

export function freshFlags() {
  return {
    metMarlow: false,
    gaveSpectacles: false,
    chestOpen: false,
    spectaclesTaken: false,
    tookOil: false,
    tookFlint: false,
    oiledLamp: false,
    lampLit: false,
  };
}

function ember(text) {
  return { speaker: 'Ember', text };
}

function marlow(text) {
  return { speaker: 'Marlow', text };
}

/** What Ember says when she simply looks at a hotspot. */
export function describe(id, flags) {
  switch (id) {
    case 'window':
      return ember('The sea is turning silver. Dawn is close — and the ships with it.');
    case 'fireplace':
      return ember('The fire pops and sighs. It has kept this cottage warm for forty winters.');
    case 'portrait':
      return ember('Old Keeper Anselm. He lit this lamp for forty years, and never once let it go dark.');
    case 'marlow':
      return ember('Marlow dozes by the fire, his shawl slipping off one shoulder.');
    case 'table':
      return flags.spectaclesTaken
        ? ember('A candle, a chipped mug, and a letter Marlow never finished.')
        : ember("Marlow's spectacles, smudged with soot. He squints at everything without them.");
    case 'chest':
      return flags.chestOpen
        ? ember('The chest stands open, smelling of oil and cedar.')
        : ember('The old chest. Marlow keeps the lamp oil in it.');
    case 'boot':
      if (flags.tookFlint) return ember('Just an old boot now.');
      if (flags.gaveSpectacles) return ember("Marlow's old boot. Something hard is tucked inside it.");
      return ember('An old boot by the door. It smells of salt and rain.');
    case 'stairs':
      return ember('The stairs wind up to the lamp room. The great lamp waits at the top.');
    case 'lamp':
      if (flags.lampLit) return ember('The lamp turns, throwing its light across the whole bay.');
      if (flags.oiledLamp) return ember('The lamp is oiled and waiting. One spark will wake it.');
      return ember('The great lamp, dark and cold. It needs oil first.');
    case 'lens':
      return ember('Through the lens the whole bay spreads out, black water under a violet sky.');
    case 'sea':
      return ember('Somewhere out there, a ship is counting on this light.');
    case 'downstairs':
      return ember('The stairs wind down to the cottage, warm and smelling of woodsmoke.');
    default:
      return ember('Nothing unusual about it.');
  }
}

/** Talking to Marlow. He only remembers where the flint is once he can see again. */
export function talkTo(id, flags) {
  if (id !== 'marlow') return describe(id, flags);
  if (flags.lampLit) {
    return marlow('There she burns! Forty years I kept that light, and tonight it is yours, Ember.');
  }
  if (flags.gaveSpectacles && !flags.tookFlint) {
    return marlow('The flint? I tucked it in my old boot by the door, for safekeeping. Clever, eh? Go on, take it.');
  }
  if (flags.gaveSpectacles && flags.tookFlint) {
    return marlow('Oil in the lamp, a spark from the flint, and the bay will see us. Up the stairs, Ember.');
  }
  if (!flags.metMarlow) {
    return {
      ...marlow('Ember, good. The great lamp must burn before dawn, or the ships will find the rocks instead of the bay. The oil is in the chest. The flint... ah, where did I put the flint?'),
      effects: { flags: { metMarlow: true } },
    };
  }
  return marlow("My eyes aren't what they were, child. I can't even see my own boots... If only I had my spectacles. They were on the table, I think.");
}

/** Taking something, or opening something that holds something. */
export function takeFrom(id, flags) {
  switch (id) {
    case 'chest':
      if (!flags.chestOpen) {
        return {
          ...ember('Inside, wrapped in cloth: a brass flask of lamp oil. (Oil Flask added to your pack.)'),
          effects: { flags: { chestOpen: true, tookOil: true }, give: 'oil' },
        };
      }
      return ember('Only cedar shavings and an old wick now.');
    case 'table':
      if (!flags.spectaclesTaken) {
        return {
          ...ember('I take the spectacles. Marlow will be glad to see again. (Spectacles added to your pack.)'),
          effects: { flags: { spectaclesTaken: true }, give: 'spectacles' },
        };
      }
      return describe('table', flags);
    case 'boot':
      if (flags.tookFlint) return ember('Just an old boot now.');
      if (!flags.gaveSpectacles) return ember('Just a boot. Nothing in it but a smell of salt.');
      return {
        ...ember('There it is — the flint, tucked in the toe like a secret. (Flint added to your pack.)'),
        effects: { flags: { tookFlint: true }, give: 'flint' },
      };
    default:
      return describe(id, flags);
  }
}

/** Using an inventory object on a hotspot. The lamp's rule is the heart of the game: oil
 * first, then a spark. Everything else answers with a line of its own. */
export function useItem(itemId, targetId, flags) {
  if (itemId === 'spectacles' && targetId === 'marlow') {
    return {
      ...marlow('Ah — my spectacles! The world comes back... and so does my memory. The flint! I tucked it in my old boot by the door. Go on, take it.'),
      effects: { flags: { gaveSpectacles: true }, remove: 'spectacles' },
    };
  }
  if (itemId === 'spectacles') {
    return ember("The spectacles are Marlow's. They belong on his nose, not on the scenery.");
  }
  if (targetId === 'lamp' && itemId === 'oil') {
    if (flags.lampLit) return ember('The lamp burns already.');
    if (flags.oiledLamp) return ember('The lamp is oiled already.');
    return {
      ...ember('The lamp drinks the oil, wick and all. Now it only needs a spark.'),
      effects: { flags: { oiledLamp: true }, remove: 'oil' },
    };
  }
  if (targetId === 'lamp' && itemId === 'flint') {
    if (flags.lampLit) return ember('The lamp burns already.');
    if (!flags.oiledLamp) {
      return ember('A spark lands on a dry wick and dies. The lamp needs oil first.');
    }
    return {
      ...ember('The flint strikes — a spark catches — and the great lamp wakes, throwing gold across the bay!'),
      effects: { flags: { lampLit: true }, remove: 'flint', ending: true },
    };
  }
  if (itemId === 'oil') return ember('No — the oil is for the great lamp, nowhere else.');
  if (itemId === 'flint' && targetId === 'chest') {
    return ember('The chest is oak, not tinder. It would only sulk.');
  }
  if (itemId === 'flint' && targetId === 'fireplace') {
    return ember('The fire is already burning. The lamp is the one that needs a spark.');
  }
  if (itemId === 'flint' && targetId === 'marlow') {
    return marlow("Put that away, child, you'll have my beard off.");
  }
  if (itemId === 'oil' && targetId === 'marlow') {
    return marlow('Oil? On me? Save it for the lamp, Ember.');
  }
  return ember('That does nothing here.');
}
