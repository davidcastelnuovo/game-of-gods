/** Bougainvillea: magenta blossoms over dark leaves, climbing white walls. */
import { RAMPS } from '../../palette.js';
import { noiseFill } from '../painters.js';
import { fbm, hash2 } from '../noise.js';
import { fromRamp, shade } from '../color.js';

export const bougainvillea = {
  all: (s) => {
    noiseFill(s, RAMPS.leafDark, { cells: 6, seed: 140, grain: 0.1 });
    s.each((x, y) => {
      const bloom = fbm(x, y, s.size, { cells: 5, octaves: 3, seed: 141 });
      if (bloom < 0.48) return undefined;
      return shade(fromRamp(RAMPS.bougainvillea, hash2(x, y, 142)), 0.85 + bloom * 0.3);
    });
  },
};
