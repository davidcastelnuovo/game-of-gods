/**
 * Deterministic noise shared by the world generator and the texture painters.
 * Pass `period` to make it wrap (seamless textures); leave it out for open terrain.
 */

/** Integer hash → [0, 1). */
export function hash2(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const wrap = (v, p) => (p ? ((v % p) + p) % p : v);
const smooth = (t) => t * t * (3 - 2 * t);

/** Value noise on an integer lattice, sampled at (u, v) in lattice units. */
export function valueNoise(u, v, period = 0, seed = 0) {
  const x0 = Math.floor(u), y0 = Math.floor(v);
  const fx = smooth(u - x0), fy = smooth(v - y0);
  const c = (x, y) => hash2(wrap(x, period), wrap(y, period), seed);
  const top = c(x0, y0) + (c(x0 + 1, y0) - c(x0, y0)) * fx;
  const bottom = c(x0, y0 + 1) + (c(x0 + 1, y0 + 1) - c(x0, y0 + 1)) * fx;
  return top + (bottom - top) * fy;
}

/** Fractal noise in [0, 1] at (u, v) lattice units; each octave doubles frequency (and period). */
export function fbm2(u, v, { octaves = 4, period = 0, seed = 0 } = {}) {
  let sum = 0, amp = 0.5, norm = 0, f = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise(u * f, v * f, period * f, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

/** Seeded pseudo-random generator → () => [0, 1). */
export function rng(seed) {
  let s = (seed | 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}

/** Pick a key from a { key: weight } table with a seeded random. */
export function pickWeighted(table, r) {
  const entries = Object.entries(table);
  let roll = r() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [key, w] of entries) if ((roll -= w) < 0) return key;
  return entries[entries.length - 1][0];
}
