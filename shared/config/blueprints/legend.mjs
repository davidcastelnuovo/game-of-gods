/**
 * Shared symbols for blueprint drawings. A blueprint may add or override symbols in
 * its own `legend`. Ids match client/src/config/blocks.js.
 */
export const LEGEND = {
  W: 'whitewash',
  O: 'plaster_ochre',
  S: 'blue_shutter',
  G: 'blue_window',
  D: 'blue_door',
  B: 'blue_dome',
  T: 'roof_tiles',
  t: 'terracotta',
  M: 'marble',
  m: 'marble_floor',
  C: 'marble_column',
  I: 'marble_capital',
  F: 'marble_frieze',
  L: 'limestone',
  f: 'flagstone',
  k: 'stone',
  w: 'wood',
  p: 'dock_planks',
  H: 'kaiki_hull',
  Y: 'yacht_hull',
  K: 'sailcloth',
  g: 'glass',
  P: 'bougainvillea',
  e: 'leaves',
  Z: 'bronze',
  A: 'gold',        // accent: a temple's god swaps it (see client structures)
  _: null,          // clear whatever is there
};

/** Symbols that leave a cell untouched. */
export const EMPTY = ['.', ' '];
