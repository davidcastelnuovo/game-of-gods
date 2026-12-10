/** Louvred wooden shutters set in a whitewashed reveal: the blue and green of island houses. */
import { RAMPS } from '../../palette.js';
import { noiseFill, louvers, frame, bevel } from '../painters.js';
import { shade, fromRamp } from '../color.js';
import { hash2 } from '../noise.js';

const shutterFace = (ramp, seed) => (s) => {
  const n = s.size, mid = n / 2, stile = Math.max(2, n / 16);
  noiseFill(s, ramp, { cells: 3, seed, grain: 0.05, contrast: 0.5 });
  louvers(s, ramp, { pitch: Math.max(3, n / 10), fromRow: stile * 2, toRow: n - stile * 2, seed: seed + 1 });
  // Two leaves meeting in the middle: dark gap, raised stiles either side.
  s.each((x, y) => {
    if (Math.abs(x + 0.5 - mid) < 0.6) return shade(ramp[3], 0.7);
    if (Math.abs(x + 0.5 - mid) < stile + 0.6 || x < stile * 2 || x >= n - stile * 2) {
      return shade(fromRamp(ramp, hash2(x, y, seed + 2) * 0.6), 1.04);
    }
    return undefined;
  });
  frame(s, RAMPS.whitewash.slice(0, 3), { width: stile / 2 + 1, seed: seed + 3 });
  // Hinge pins and a latch.
  s.set(stile + 1, Math.floor(n * 0.2), 0x2A2A2A); s.set(stile + 1, Math.floor(n * 0.8), 0x2A2A2A);
  s.set(Math.floor(mid) - 2, Math.floor(mid), 0x2A2A2A);
};

const shutter = (ramp, seed) => ({
  side: shutterFace(ramp, seed),
  top: (s) => { noiseFill(s, ramp, { cells: 3, seed: seed + 5, grain: 0.05, contrast: 0.5 }); bevel(s, { amount: 0.08 }); },
});

export const blue_shutter = shutter(RAMPS.aegeanBlue, 210);
export const green_shutter = shutter(RAMPS.shutterGreen, 220);
