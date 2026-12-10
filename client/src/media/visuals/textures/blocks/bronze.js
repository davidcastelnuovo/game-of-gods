/** Cast bronze with green patina: temple doors, braziers, statues. */
import { RAMPS } from '../../palette.js';
import { noiseFill, blotches, frame, bevel } from '../painters.js';
import { shade } from '../color.js';

const cast = (seed) => (s) => {
  noiseFill(s, RAMPS.bronze, { cells: 3, seed, grain: 0.05, contrast: 0.9 });
  blotches(s, { color: RAMPS.patina[0], strength: 0.75, seed: seed + 1, threshold: 0.6 });
  blotches(s, { color: RAMPS.patina[2], strength: 0.4, cells: 6, seed: seed + 2, threshold: 0.66 });
};

export const bronze = {
  side: (s) => {
    const n = s.size, inset = Math.max(3, n / 8);
    cast(280)(s);
    frame(s, RAMPS.bronze.slice(2, 3), { width: 2, seed: 281 });
    // Rivet heads along the frame.
    for (let i = inset; i < n - 2; i += inset) {
      for (const [x, y] of [[i, 3], [i, n - 4], [3, i], [n - 4, i]]) s.set(x, y, shade(RAMPS.bronze[4], 1.1));
    }
    bevel(s, { amount: 0.12 });
  },
  top: (s) => { cast(282)(s); bevel(s, { amount: 0.12 }); },
};
