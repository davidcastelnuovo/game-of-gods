/**
 * Deterministic, tileable noise for block textures.
 * Every function wraps on `period` so a texture repeats seamlessly across blocks.
 */

/** Integer hash → [0, 1). Same inputs always give the same value. */
export function hash2(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const wrap = (v, p) => ((v % p) + p) % p;
const smooth = (t) => t * t * (3 - 2 * t);

/** Value noise on a `period`×`period` lattice, sampled at (u, v) in lattice units. */
export function valueNoise(u, v, period, seed = 0) {
  const x0 = Math.floor(u), y0 = Math.floor(v);
  const fx = smooth(u - x0), fy = smooth(v - y0);
  const c = (x, y) => hash2(wrap(x, period), wrap(y, period), seed);
  const a = c(x0, y0), b = c(x0 + 1, y0), d = c(x0, y0 + 1), e = c(x0 + 1, y0 + 1);
  return (a + (b - a) * fx) + ((d + (e - d) * fx) - (a + (b - a) * fx)) * fy;
}

/**
 * Fractal noise in [0, 1] for pixel (x, y) of a `size` texture.
 * `cells` is the base lattice count across the texture (bigger = finer detail).
 */
export function fbm(x, y, size, { cells = 4, octaves = 4, seed = 0 } = {}) {
  let sum = 0, amp = 0.5, norm = 0, period = cells;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise((x / size) * period, (y / size) * period, period, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    period *= 2;
  }
  return sum / norm;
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
