/**
 * Springs and the streams that run from them down to the sea.
 * Each stream only ever flows downhill: it carves a channel where the ground rises.
 */
import { SEA_LEVEL } from '../config/world.mjs';
import { idx, inside, isLand, groundAt, setColumn, eachInRadius, put } from './grid.mjs';
import { hash2 } from './noise.mjs';

const MAX_STEPS = 400;

/** Spring: a small marble basin around a pool where the stream starts. */
function springPool(g, x, z) {
  const h = groundAt(g, x, z);
  eachInRadius(g, x, z, 1.5, (px, pz) => {
    setColumn(g, px, pz, h - 1, 'stone');
    g.water[idx(g, px, pz)] = h;
  });
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(g, x + dx, h + 1, z + dz, 'marble');
  return h;
}

function flow(g, isl, sx, sz) {
  let x = sx, z = sz, level = springPool(g, x, z);
  const visited = new Set([`${x}|${z}`]);
  const [cx, cz] = isl.center;
  for (let step = 0; step < MAX_STEPS; step++) {
    let best = null, bestScore = Infinity;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz;
      if (!inside(g, nx, nz) || visited.has(`${nx}|${nz}`)) continue;
      // Prefer low ground, and moving away from the island centre (toward the sea).
      const outward = Math.hypot(nx - cx, nz - cz) - Math.hypot(x - cx, z - cz);
      const score = groundAt(g, nx, nz) - outward * 0.6 + hash2(nx, nz, 3) * 1.2;   // a little wander
      if (score < bestScore) { bestScore = score; best = [nx, nz]; }
    }
    if (!best) return;
    [x, z] = best;
    visited.add(`${x}|${z}`);
    if (!isLand(g, x, z)) return;                       // reached the sea
    level = Math.max(SEA_LEVEL + 1, Math.min(level, groundAt(g, x, z)));
    setColumn(g, x, z, level - 1, 'sand');
    g.water[idx(g, x, z)] = level;
  }
}

export function carveStreams(g, arch) {
  for (const isl of arch.islands) {
    for (const s of isl.springs) {
      const x = isl.center[0] + s.at[0], z = isl.center[1] + s.at[1];
      if (isLand(g, x, z)) flow(g, isl, x, z);
    }
  }
}
