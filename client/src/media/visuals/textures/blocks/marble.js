/** Naxos marble: temples, steps and columns. */
import { RAMPS } from '../../palette.js';
import { noiseFill, veins, bevel } from '../painters.js';

export const marble = {
  all: (s) => {
    noiseFill(s, RAMPS.marble, { cells: 2, seed: 70, grain: 0.02, contrast: 0.6 });
    veins(s, RAMPS.marbleVein[0], { cells: 2, seed: 71, width: 0.02, strength: 0.55 });
    veins(s, RAMPS.marbleVein[1], { cells: 4, seed: 72, width: 0.012, strength: 0.35 });
    bevel(s, { amount: 0.05 });
  },
};
