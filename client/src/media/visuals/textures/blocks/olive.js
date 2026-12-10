/** Olive foliage: silvery-green leaves with gaps of shadow. */
import { RAMPS } from '../../palette.js';
import { noiseFill, speckle } from '../painters.js';

export const leaves = {
  material: { alphaTest: 0.5 },
  all: (s) => {
    noiseFill(s, RAMPS.olive, { cells: 6, seed: 120, grain: 0.12, contrast: 1.3 });
    speckle(s, { colors: [RAMPS.olive[4], 0xB9C29A], density: 0.08, seed: 121 });
    speckle(s, { colors: [RAMPS.olive[3]], density: 0.06, seed: 122 });
  },
};
