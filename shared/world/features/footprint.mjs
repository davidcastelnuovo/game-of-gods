/**
 * Shared building groundwork: check a rectangle is buildable, level it,
 * fill a stone foundation under it, mark it reserved and stamp a blueprint on it.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { idx, inside, isLand, groundAt, put, setColumn } from '../grid.mjs';
import { footprint, stampBlueprint } from '../blueprint.mjs';

/**
 * Highest ground in the rectangle, or null if it isn't buildable.
 * `margin` cells around it must stay free land (for streets); only the
 * rectangle itself has to be flat enough.
 */
export function buildBase(g, x0, z0, w, d, { maxSlope = 3, margin = 0, level = false } = {}) {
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
  if (hi - lo > maxSlope) return null;
  return level ? Math.round((lo + hi) / 2) : hi;
}

/** Cut ground above `base`, fill stone up to it under the rectangle, and reserve it. */
export function claim(g, x0, z0, w, d, base, foundation = 'stone') {
  for (let x = x0; x < x0 + w; x++) {
    for (let z = z0; z < z0 + d; z++) {
      if (groundAt(g, x, z) > base) setColumn(g, x, z, base);
      for (let y = groundAt(g, x, z) + 1; y <= base; y++) put(g, x, y, z, foundation);
      g.reserved[idx(g, x, z)] = 1;
    }
  }
}

/** The grid's put as a blueprint stamp target. */
export const putInto = (g) => (x, y, z, id) => put(g, x, y, z, id);

/**
 * Build a blueprint on land with its footprint's corner at (x0, z0), on a levelled
 * foundation (`level` cuts the slope to its middle height instead of building up to its top). Returns the footprint { x0, z0, w, d, base } or null if the spot is unfit.
 */
export function buildOnLand(g, bp, x0, z0, { rot = 0, maxSlope = 3, margin = 0, level, foundation, swap } = {}) {
  const { w, d } = footprint(bp, rot);
  const base = buildBase(g, x0, z0, w, d, { maxSlope, margin, level });
  if (base === null) return null;
  claim(g, x0, z0, w, d, base, foundation);
  stampBlueprint(putInto(g), bp, x0, base + 1, z0, { rot, swap });
  return { x0, z0, w, d, base };
}
