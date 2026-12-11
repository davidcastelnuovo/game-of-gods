/** Beach sand with shell and pebble flecks. */
import { RAMPS } from '../../palette.js';
import { noiseFill, speckle } from '../painters.js';

export const sand = {
  all: (s) => {
    noiseFill(s, RAMPS.sand, { cells: 6, seed: 90, grain: 0.07, contrast: 0.8 });
    speckle(s, { colors: [RAMPS.whitewash[0], RAMPS.stone[3]], density: 0.03, seed: 91 });
  },
};
