/** Island stone: dry-stone walls, paths and cliffs. */
import { RAMPS } from '../../palette.js';
import { stones, noiseFill, veins, speckle, bevel } from '../painters.js';

export const cobble_aegean = {
  all: (s) => {
    stones(s, RAMPS.stone, RAMPS.mortar, { cells: 4, seed: 30, joint: 0.07 });
    bevel(s, { amount: 0.05 });
  },
};

export const stone = {
  all: (s) => {
    noiseFill(s, RAMPS.stone, { cells: 3, seed: 40, grain: 0.08, contrast: 1.1 });
    veins(s, RAMPS.stone[4], { seed: 41, width: 0.02, strength: 0.6 });
    speckle(s, { colors: [RAMPS.stone[2], RAMPS.stone[4]], density: 0.05, seed: 42 });
  },
};
