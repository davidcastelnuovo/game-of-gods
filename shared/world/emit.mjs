/**
 * Turn the grid into the block list. Each column is filled only as deep as a
 * neighbour exposes it (cliffs stay solid, the interior stays light), then streams
 * and structures go on top.
 */
import { SEABED } from '../config/world.mjs';
import { NO_GROUND, idx, groundAt } from './grid.mjs';

/** What sits under a surface block, from the top down. */
const SUBSOIL = { grass: ['dirt', 'dirt'], sand: ['sand'], cobble_aegean: ['dirt'] };
const MIN_DEPTH = 2;

function lowestNeighbour(g, x, z) {
  let lo = Infinity;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = groundAt(g, x + dx, z + dz);
    lo = Math.min(lo, n === NO_GROUND ? SEABED : n);
  }
  return lo;
}

export function emitBlocks(g) {
  const out = new Map();
  const add = (x, y, z, id) => out.set(`${x}|${y}|${z}`, { x, y, z, id });
  for (let x = 0; x < g.size; x++) {
    for (let z = 0; z < g.size; z++) {
      const i = idx(g, x, z);
      const h = g.height[i];
      if (h === NO_GROUND) continue;
      const surface = g.surface[i] || 'stone';
      add(x, h, z, surface);
      const under = SUBSOIL[surface] || [];
      const bottom = Math.max(SEABED, Math.min(h - MIN_DEPTH, lowestNeighbour(g, x, z)));
      for (let y = h - 1, k = 0; y >= bottom; y--, k++) add(x, y, z, under[k] || 'stone');
      if (g.water[i] > h) add(x, g.water[i], z, 'water');
    }
  }
  for (const [key, id] of g.structures) {
    if (id === null) { out.delete(key); continue; }   // a blueprint's "_": clear the cell
    const [x, y, z] = key.split('|').map(Number);
    add(x, y, z, id);
  }
  return [...out.values()];
}
