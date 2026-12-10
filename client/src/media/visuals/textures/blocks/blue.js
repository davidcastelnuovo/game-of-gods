/** Aegean blue: church domes, doors and shutters. */
import { RAMPS } from '../../palette.js';
import { noiseFill, courses, blotches, bevel, band, planks } from '../painters.js';
import { shade, fromRamp } from '../color.js';
import { hash2 } from '../noise.js';

const paint = (seed) => (s) => {
  noiseFill(s, RAMPS.aegeanBlue, { cells: 3, seed, grain: 0.04, contrast: 0.6 });
  blotches(s, { color: RAMPS.aegeanBlue[4], strength: 0.25, seed: seed + 1 });
};

export const blue_dome = {
  top: (s) => { paint(50)(s); bevel(s, { amount: 0.06 }); },
  side: (s) => {
    courses(s, RAMPS.aegeanBlue, [RAMPS.aegeanBlue[3]], { rows: 4, cols: 2, seed: 51 });
    bevel(s, { amount: 0.06 });
  },
};

/** Painted plank door with a white frame. */
export const blue_door = {
  all: (s) => {
    planks(s, RAMPS.aegeanBlue, { count: 4, seed: 52 });
    band(s, 0, 2, (x, y) => fromRamp(RAMPS.whitewash, hash2(x, y, 54)));
    band(s, s.size - 2, s.size, (x, y) => fromRamp(RAMPS.whitewash, hash2(x, y, 55)));
  },
};

/** Window: blue frame and mullions around pale glass. */
export const blue_window = {
  material: { transparent: true, opacity: 0.85 },
  all: (s) => {
    const n = s.size, f = Math.max(2, n / 10), mid = n / 2;
    s.each((x, y) => {
      const frame = x < f || y < f || x >= n - f || y >= n - f;
      const bar = Math.abs(x - mid) < f / 2 || Math.abs(y - mid) < f / 2;
      if (frame || bar) return fromRamp(RAMPS.aegeanBlue, hash2(x, y, 56) * 0.6);
      const glint = (x - y + n) % 9 === 0 ? 1.15 : 1;
      return shade(fromRamp(RAMPS.glass, hash2(x, y, 57)), glint);
    });
  },
};

