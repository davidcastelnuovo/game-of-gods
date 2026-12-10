/** Lime-washed plaster: the white walls of every Cycladic house. */
import { RAMPS } from '../../palette.js';
import { noiseFill, blotches, veins, grimeBottom, bevel } from '../painters.js';

const plaster = (seed) => (s) => {
  noiseFill(s, RAMPS.whitewash.slice(0, 3), { cells: 3, seed, grain: 0.015, contrast: 0.5 });
  blotches(s, { color: RAMPS.whitewash[4], strength: 0.1, seed: seed + 1, threshold: 0.62 });
  veins(s, RAMPS.whitewash[4], { seed: seed + 2, width: 0.008, strength: 0.3 });
};

export const whitewash = {
  top: (s) => { plaster(10)(s); bevel(s, { amount: 0.04 }); },
  side: (s) => {
    plaster(20)(s);
    grimeBottom(s, { color: RAMPS.stone[1], rows: 3, strength: 0.25, seed: 21 });
    bevel(s, { amount: 0.04 });
  },
};
