/**
 * Reusable painting steps. Every block texture is a short list of these,
 * so a look (e.g. "weathered plaster") is written once and shared.
 */
import { fbm, voronoi, hash2 } from './noise.js';
import { mix, shade, fromRamp } from './color.js';

/** Organic fill: fractal noise mapped onto a colour ramp, with a little per-pixel grain. */
export function noiseFill(s, ramp, { cells = 4, octaves = 4, seed = 0, grain = 0.06, contrast = 1 } = {}) {
  s.each((x, y) => {
    const n = fbm(x, y, s.size, { cells, octaves, seed });
    const t = Math.max(0, Math.min(0.999, 0.5 + (n - 0.5) * 2 * contrast));
    const g = 1 + (hash2(x, y, seed + 99) - 0.5) * 2 * grain;
    return shade(fromRamp(ramp, t), g);
  });
}

/** Soft darker/lighter patches on top of what is already painted (stains, sun bleaching). */
export function blotches(s, { color, strength = 0.25, cells = 3, seed = 0, threshold = 0.55 } = {}) {
  s.each((x, y) => {
    const n = fbm(x, y, s.size, { cells, octaves: 3, seed });
    if (n <= threshold) return undefined;
    return mix(s.get(x, y), color, Math.min(1, (n - threshold) / (1 - threshold)) * strength);
  });
}

/** Single scattered pixels in a colour (pebbles, pollen, sparkle). */
export function speckle(s, { colors, density = 0.04, seed = 0 } = {}) {
  s.each((x, y) => {
    const h = hash2(x, y, seed);
    if (h >= density) return undefined;
    return colors[Math.floor((h / density) * colors.length)];
  });
}

/** Irregular stones with mortar joints and a lit top-left rim on each stone. */
export function stones(s, ramp, mortar, { cells = 4, seed = 0, joint = 0.08 } = {}) {
  s.each((x, y) => {
    const v = voronoi(x, y, s.size, { cells, seed });
    if (v.edge < joint) return fromRamp(mortar, hash2(x, y, seed + 3));
    const base = fromRamp(ramp, hash2(v.id, 0, seed + 11));
    const tex = 0.9 + 0.2 * fbm(x, y, s.size, { cells: 8, octaves: 2, seed: seed + 5 });
    const rim = v.edge < joint * 2.2 ? 0.86 : 1;
    return shade(base, tex * rim);
  });
}

/** Horizontal courses of rectangular tiles/bricks with offset rows. */
export function courses(s, ramp, mortar, { rows = 4, cols = 2, seed = 0 } = {}) {
  const rowH = s.size / rows, colW = s.size / cols;
  s.each((x, y) => {
    const r = Math.floor(y / rowH);
    const xo = (x + (r % 2) * colW * 0.5) % s.size;
    const c = Math.floor(xo / colW);
    if (y % rowH === 0 || xo % colW === 0) return fromRamp(mortar, hash2(x, y, seed));
    const base = fromRamp(ramp, hash2(r * 17 + c, 1, seed));
    const lit = y % rowH === 1 ? 1.08 : (y % rowH === rowH - 1 ? 0.9 : 1);
    return shade(base, lit * (0.94 + 0.12 * hash2(x, y, seed + 1)));
  });
}

/** Thin dark lines (plaster cracks, marble veins) following a noise ridge. */
export function veins(s, color, { cells = 3, seed = 0, width = 0.035, strength = 0.7 } = {}) {
  s.each((x, y) => {
    const n = fbm(x, y, s.size, { cells, octaves: 4, seed });
    const d = Math.abs(n - 0.5);
    if (d > width) return undefined;
    return mix(s.get(x, y), color, strength * (1 - d / width));
  });
}

/** Darken the bottom rows (rain grime, ground splash) on side faces. */
export function grimeBottom(s, { color, rows = 4, strength = 0.35, seed = 0 } = {}) {
  s.each((x, y) => {
    const fromBottom = s.size - 1 - y;
    if (fromBottom >= rows) return undefined;
    const k = (1 - fromBottom / rows) * strength * (0.6 + 0.4 * hash2(x, y, seed));
    return mix(s.get(x, y), color, k);
  });
}

/** Paint a band of rows with a fill painter (e.g. a grass lip on top of a dirt side). */
export function band(s, fromRow, toRow, colorAt) {
  s.each((x, y) => (y >= fromRow && y < toRow ? colorAt(x, y) : undefined));
}

/** Ragged edge between two layers: top `depth` rows ± noise get colour from `colorAt`. */
export function raggedTop(s, depth, colorAt, { seed = 0 } = {}) {
  s.each((x, y) => {
    const d = depth + Math.floor(hash2(x, 0, seed) * 3) - 1;
    return y < d ? colorAt(x, y) : undefined;
  });
}

/** Very light frame so neighbouring blocks read as separate cubes. */
export function bevel(s, { amount = 0.08 } = {}) {
  const last = s.size - 1;
  s.each((x, y) => {
    if (x === 0 || y === 0) return shade(s.get(x, y), 1 + amount);
    if (x === last || y === last) return shade(s.get(x, y), 1 - amount);
    return undefined;
  });
}

/**
 * Parallel boards with dark seams and stretched grain (doors, decks, pier planks).
 * `vertical` boards run top-to-bottom; `nails` adds a pair of nail heads at each board end.
 */
export function planks(s, ramp, { count = 4, vertical = true, seed = 0, seam = 0.7, nails = null } = {}) {
  const w = s.size / count;
  s.each((x, y) => {
    const across = vertical ? x : y, along = vertical ? y : x;
    const b = Math.floor(across / w), inBoard = across % w;
    const base = fromRamp(ramp, hash2(b, 0, seed));
    if (inBoard === 0) return shade(base, seam);
    const g = fbm(vertical ? x * 4 : x * 0.5, vertical ? y * 0.5 : y * 4, s.size, { cells: 2, octaves: 3, seed: seed + b });
    const lit = inBoard === 1 ? 1.06 : (inBoard === w - 1 ? 0.9 : 1);
    if (nails && (along === 2 || along === s.size - 3) && (inBoard === 2 || inBoard === w - 2)) return nails;
    return shade(base, lit * (0.88 + 0.24 * g));
  });
}

/** Louvred slats: every `pitch` rows a lit edge, body and shadow (shutters, vents). */
export function louvers(s, ramp, { pitch = 3, fromRow = 0, toRow = s.size, fromCol = 0, toCol = s.size, seed = 0 } = {}) {
  s.each((x, y) => {
    if (y < fromRow || y >= toRow || x < fromCol || x >= toCol) return undefined;
    const k = (y - fromRow) % pitch;
    const f = k === 0 ? 1.18 : (k === pitch - 1 ? 0.68 : 0.96);
    return shade(fromRamp(ramp, hash2(x, y, seed) * 0.6), f * (0.95 + 0.1 * hash2(x, y, seed + 1)));
  });
}

/** Horizontal paint bands: [{ from, to, color }] in rows, with a little grain (boat hulls). */
export function stripes(s, bands, { seed = 0, grain = 0.05 } = {}) {
  for (const { from, to, color } of bands) {
    band(s, from, to, (x, y) => shade(color, 1 + (hash2(x, y, seed) - 0.5) * 2 * grain));
  }
}

/** A frame of `width` pixels around the edge in a colour picked from a ramp. */
export function frame(s, ramp, { width = 2, seed = 0 } = {}) {
  const n = s.size;
  s.each((x, y) => (x < width || y < width || x >= n - width || y >= n - width
    ? fromRamp(ramp, hash2(x, y, seed)) : undefined));
}
