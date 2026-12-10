/**
 * Fill the grid's height and base surface from every island's elevation.
 * Deep sea stays empty (the live sea covers it); shallow shelves get a sand floor.
 */
import { SEA_LEVEL, SEABED } from '../config/world.mjs';
import { idx } from './grid.mjs';
import { islandElevation } from './island-shape.mjs';

/** Sea floor rows deeper than this below the surface are left empty. */
const SHELF_DEPTH = 6;

export function buildHeightmap(g, arch) {
  arch.islands.forEach((isl, n) => {
    const seed = arch.seed + n * 101;
    const reach = Math.max(...isl.radius) * 1.35;
    const [cx, cz] = isl.center;
    for (let x = Math.max(0, Math.floor(cx - reach)); x <= Math.min(g.size - 1, Math.ceil(cx + reach)); x++) {
      for (let z = Math.max(0, Math.floor(cz - reach)); z <= Math.min(g.size - 1, Math.ceil(cz + reach)); z++) {
        const e = islandElevation(isl, x, z, seed);
        const i = idx(g, x, z);
        if (e > 0) {
          const h = SEA_LEVEL + Math.round(e);
          if (h > g.height[i]) { g.height[i] = h; g.surface[i] = 'grass'; g.island[i] = isl.id; }
        } else if (g.height[i] <= SEA_LEVEL) {
          const floor = SEA_LEVEL - 1 - Math.round(-e * 1.2);
          if (floor >= SEA_LEVEL - SHELF_DEPTH && floor > g.height[i]) {
            g.height[i] = Math.max(SEABED, floor);
            g.surface[i] = 'sand';
          }
        }
      }
    }
  });
}
