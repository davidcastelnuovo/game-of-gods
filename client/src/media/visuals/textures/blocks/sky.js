/** Blocks of the sky realm (Olympus): soft cloud, Iris' rainbow, and polished gold. */
import { RAMPS } from '../../palette.js';
import { noiseFill, blotches, stripes, bevel, speckle } from '../painters.js';

/** Billowy white, a touch shaded underneath. */
export const cloud = {
  all: (s) => {
    noiseFill(s, RAMPS.cloudBlock, { cells: 3, seed: 610, grain: 0.02, contrast: 0.7 });
    blotches(s, { color: RAMPS.cloudBlock[3], strength: 0.35, seed: 611, threshold: 0.62 });
  },
  top: (s) => noiseFill(s, RAMPS.cloudBlock.slice(0, 3), { cells: 3, seed: 612, grain: 0.02, contrast: 0.6 }),
};

/** Seven colour bands across every side, a bright arc of colour on top. */
const bands = (s) => {
  const n = s.size, k = RAMPS.rainbow.length;
  stripes(s, RAMPS.rainbow.map((color, i) => ({ from: Math.floor((i * n) / k), to: Math.floor(((i + 1) * n) / k), color })), { seed: 620 });
};
export const rainbow = {
  side: (s) => { bands(s); bevel(s, { amount: 0.06 }); },
  top: (s) => { bands(s); speckle(s, { colors: [0xFFFFFF], density: 0.02, seed: 621 }); },
};

/** Polished gold with soft highlights: statues, acroteria, Zeus' throne. */
export const gold = {
  all: (s) => {
    noiseFill(s, RAMPS.gold, { cells: 3, seed: 630, grain: 0.04, contrast: 0.8 });
    speckle(s, { colors: [RAMPS.gold[4]], density: 0.03, seed: 631 });
    bevel(s, { amount: 0.14 });
  },
};
