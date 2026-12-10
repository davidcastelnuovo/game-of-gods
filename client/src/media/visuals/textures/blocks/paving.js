/** Island paving: slate flagstones with whitewashed joints, and black-and-white pebble mosaic. */
import { RAMPS } from '../../palette.js';
import { stones, noiseFill, bevel } from '../painters.js';
import { shade, fromRamp } from '../color.js';
import { voronoi, hash2 } from '../noise.js';

const slateSide = (seed) => (s) => {
  noiseFill(s, RAMPS.slate, { cells: 3, seed, grain: 0.08, contrast: 1 });
  bevel(s, { amount: 0.06 });
};

export const flagstone = {
  swatch: 'top',
  top: (s) => stones(s, RAMPS.slate, RAMPS.whitewash.slice(0, 2), { cells: 3, seed: 290, joint: 0.09 }),
  side: slateSide(291),
};

/** Small rounded pebbles set in rings of dark and light around the block centre. */
export const pebble_mosaic = {
  swatch: 'top',
  top: (s) => {
    const c = s.size / 2, ring = s.size / 8;
    s.each((x, y) => {
      const v = voronoi(x, y, s.size, { cells: 10, seed: 300 });
      if (v.edge < 0.12) return fromRamp(RAMPS.sand.slice(2, 5), hash2(x, y, 301)); // mortar
      const dark = Math.floor(Math.hypot(x + 0.5 - c, y + 0.5 - c) / ring) % 2 === 1;
      const base = fromRamp(dark ? RAMPS.pebbleDark : RAMPS.whitewash.slice(1, 4), hash2(v.id, 0, 302));
      return shade(base, v.d1 < 0.18 ? 1.12 : (v.edge < 0.2 ? 0.85 : 1)); // round highlight, rim
    });
  },
  side: slateSide(303),
};
