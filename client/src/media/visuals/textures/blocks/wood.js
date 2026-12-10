/** Sun-weathered wood: beams, posts, olive trunks. */
import { RAMPS } from '../../palette.js';
import { bevel } from '../painters.js';
import { shade, fromRamp } from '../color.js';
import { fbm } from '../noise.js';

export const wood = {
  top: (s) => {
    const c = s.size / 2;
    s.each((x, y) => {
      const r = Math.hypot(x - c + 0.5, y - c + 0.5) + fbm(x, y, s.size, { cells: 3, seed: 130 }) * 3;
      return shade(fromRamp(RAMPS.wood, (r % 4) / 4), r % 4 < 1 ? 0.8 : 1);
    });
    bevel(s, { amount: 0.1 });
  },
  side: (s) => {
    s.each((x, y) => {
      const g = fbm(x * 4, y * 0.5, s.size, { cells: 2, octaves: 3, seed: 131 });
      return shade(fromRamp(RAMPS.wood, g), 0.9 + 0.2 * g);
    });
  },
};
