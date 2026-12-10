/** Mediterranean ground: sun-dried grass over red-brown earth. */
import { RAMPS } from '../../palette.js';
import { noiseFill, speckle, raggedTop } from '../painters.js';
import { fromRamp, shade } from '../color.js';
import { hash2 } from '../noise.js';

const earth = (seed) => (s) => {
  noiseFill(s, RAMPS.earth, { cells: 4, seed, grain: 0.08 });
  speckle(s, { colors: [RAMPS.stone[1], RAMPS.stone[3]], density: 0.04, seed: seed + 1 });
};

const grassTop = (s) => {
  noiseFill(s, RAMPS.dryGrass, { cells: 5, seed: 100, grain: 0.1, contrast: 1.2 });
  speckle(s, { colors: [RAMPS.sand[0], RAMPS.earth[2]], density: 0.04, seed: 101 });
};

export const grass = {
  top: grassTop,
  side: (s) => {
    earth(102)(s);
    raggedTop(s, 4, (x, y) => shade(fromRamp(RAMPS.dryGrass, hash2(x, y, 103)), 1 - y * 0.04), { seed: 104 });
  },
  bottom: earth(105),
};

export const dirt = { all: earth(110) };
