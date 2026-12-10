/**
 * Shared building groundwork: check a rectangle is buildable, level it,
 * fill a stone foundation under it and mark it reserved.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { idx, inside, isLand, groundAt, put } from '../grid.mjs';

/**
 * Highest ground in the rectangle, or null if it isn't buildable.
 * `margin` cells around it must stay free land (for streets); only the
 * rectangle itself has to be flat enough.
 */
export function buildBase(g, x0, z0, w, d, { maxSlope = 3, margin = 0 } = {}) {
  let lo = Infinity, hi = -Infinity;
  for (let x = x0 - margin; x < x0 + w + margin; x++) {
    for (let z = z0 - margin; z < z0 + d + margin; z++) {
      if (!inside(g, x, z) || !isLand(g, x, z)) return null;
      const i = idx(g, x, z);
      if (g.reserved[i] || g.water[i] > SEA_LEVEL) return null;
      if (x < x0 || x >= x0 + w || z < z0 || z >= z0 + d) continue;
      const h = groundAt(g, x, z);
      lo = Math.min(lo, h); hi = Math.max(hi, h);
    }
  }
  return hi - lo <= maxSlope ? hi : null;
}

/** Fill stone up to `base` under the rectangle and reserve it. */
export function claim(g, x0, z0, w, d, base, foundation = 'stone') {
  for (let x = x0; x < x0 + w; x++) {
    for (let z = z0; z < z0 + d; z++) {
      for (let y = groundAt(g, x, z) + 1; y <= base; y++) put(g, x, y, z, foundation);
      g.reserved[idx(g, x, z)] = 1;
    }
  }
}
