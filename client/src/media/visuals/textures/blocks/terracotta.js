/** Fired clay: roof tiles and planters. */
import { RAMPS } from '../../palette.js';
import { courses, noiseFill, blotches, bevel } from '../painters.js';

export const terracotta = {
  top: (s) => {
    courses(s, RAMPS.terracotta, [RAMPS.terracotta[3]], { rows: 4, cols: 4, seed: 60 });
    blotches(s, { color: RAMPS.terracotta[4], strength: 0.2, seed: 61 });
  },
  side: (s) => {
    noiseFill(s, RAMPS.terracotta, { cells: 3, seed: 62, grain: 0.06, contrast: 0.8 });
    bevel(s, { amount: 0.07 });
  },
};
