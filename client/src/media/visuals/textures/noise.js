/**
 * Tileable noise for block textures. The core noise lives in shared/world/noise.mjs
 * (also used by the world generator); this file adds the texture-space helpers.
 */
import { hash2, fbm2 } from '../../../../../shared/world/noise.mjs';

export { hash2 };

const wrap = (v, p) => ((v % p) + p) % p;

/**
 * Fractal noise in [0, 1] for pixel (x, y) of a `size` texture.
 * `cells` is the base lattice count across the texture (bigger = finer detail).
 */
export function fbm(x, y, size, { cells = 4, octaves = 4, seed = 0 } = {}) {
  return fbm2((x / size) * cells, (y / size) * cells, { octaves, period: cells, seed });
}

/**
 * Tileable Voronoi: distance to nearest and second-nearest cell point, plus the cell id.
 * Used for stones and cobbles.
 */
export function voronoi(x, y, size, { cells = 4, seed = 0 } = {}) {
  const u = (x / size) * cells, v = (y / size) * cells;
  const cx = Math.floor(u), cy = Math.floor(v);
  let d1 = Infinity, d2 = Infinity, id = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const gx = cx + i, gy = cy + j;
      const wx = wrap(gx, cells), wy = wrap(gy, cells);
      const px = gx + 0.15 + 0.7 * hash2(wx, wy, seed);
      const py = gy + 0.15 + 0.7 * hash2(wx, wy, seed + 7);
      const d = Math.hypot(u - px, v - py);
      if (d < d1) { d2 = d1; d1 = d; id = wy * cells + wx; }
      else if (d < d2) { d2 = d; }
    }
  }
  return { d1, d2, edge: d2 - d1, id };
}
