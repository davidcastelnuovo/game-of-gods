/** Santorini basalt and pumice: dark cliffs and black beaches. */
import { RAMPS } from '../../palette.js';
import { noiseFill, speckle } from '../painters.js';

export const volcanic = {
  all: (s) => {
    noiseFill(s, RAMPS.volcanic, { cells: 4, seed: 80, grain: 0.1, contrast: 1.1 });
    speckle(s, { colors: [RAMPS.volcanic[3], RAMPS.terracotta[3]], density: 0.06, seed: 81 });
  },
};
