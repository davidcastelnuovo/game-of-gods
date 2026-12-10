/** Fired clay: roof tiles and planters. */
import { RAMPS } from '../../palette.js';
import { courses, noiseFill, blotches, bevel } from '../painters.js';
import { shade, fromRamp } from '../color.js';
import { hash2 } from '../noise.js';

/** Curved barrel tiles in overlapping rows, each with a rounded highlight and a shadowed lip. */
const barrelTiles = (seed) => (s) => {
  const w = s.size / 4, h = s.size / 4;
  s.each((x, y) => {
    const col = Math.floor(x / w), row = Math.floor((y + (col % 2) * h / 2) / h);
    const base = fromRamp(RAMPS.terracotta, hash2(col, row, seed));
    const round = 0.78 + 0.32 * Math.sin(Math.PI * ((x % w) + 0.5) / w);
    const lip = (y + (col % 2) * h / 2) % h;
    return shade(base, round * (lip === h - 1 ? 0.62 : lip === 0 ? 1.1 : 1));
  });
  blotches(s, { color: RAMPS.dryGrass[3], strength: 0.18, seed: seed + 1, threshold: 0.68 }); // lichen
};

export const roof_tiles = { all: barrelTiles(350) };

export const terracotta = {
  top: (s) => {
    courses(s, RAMPS.terracotta, [RAMPS.terracotta[3]], { rows: 4, cols: 4, seed: 60 });
    blotches(s, { color: RAMPS.terracotta[4], strength: 0.2, seed: 61 });
  },
  side: (s) => {
    noiseFill(s, RAMPS.terracotta, { cells: 3, seed: 62, grain: 0.06, contrast: 0.8 });
    bevel(s, { amount: 0.07 });
  },
};
