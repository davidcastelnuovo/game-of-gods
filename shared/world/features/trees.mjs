/** Olive groves in the fields: gnarled trunk, round silvery crown. */
import { SEA_LEVEL } from '../../config/world.mjs';
import { idx, isLand, groundAt, put } from '../grid.mjs';
import { hash2, fbm2 } from '../noise.mjs';

/** One olive (or laurel) tree standing on the block at row h. */
export function plantOlive(g, x, z, h, tall) {
  for (let y = 1; y <= tall; y++) put(g, x, h + y, z, 'wood');
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      put(g, x + dx, h + tall + 1, z + dz, 'leaves');
      if (Math.abs(dx) + Math.abs(dz) < 2) put(g, x + dx, h + tall + 2, z + dz, 'leaves');
    }
  }
}

export function plantGroves(g, arch) {
  const byId = Object.fromEntries(arch.islands.map((i) => [i.id, i]));
  for (let x = 2; x < g.size - 2; x += 1) {
    for (let z = 2; z < g.size - 2; z += 1) {
      const i = idx(g, x, z);
      const isl = byId[g.island[i]];
      if (!isl || !isLand(g, x, z) || g.surface[i] !== 'grass' || g.reserved[i]) continue;
      const h = groundAt(g, x, z);
      if (h > SEA_LEVEL + 26) continue;
      // Groves cluster where the noise is high; trees keep a 3-block spacing.
      const grove = fbm2(x * 0.05, z * 0.05, { seed: arch.seed + 77 });
      if (grove < 1 - isl.groves * 0.8 || x % 3 || z % 3) continue;
      if (hash2(x, z, arch.seed) > 0.45) continue;
      let clear = true;
      for (let dx = -1; dx <= 1 && clear; dx++) for (let dz = -1; dz <= 1; dz++) {
        const j = idx(g, x + dx, z + dz);
        if (g.reserved[j] || g.water[j] > SEA_LEVEL || Math.abs(groundAt(g, x + dx, z + dz) - h) > 1) { clear = false; break; }
      }
      if (!clear) continue;
      plantOlive(g, x, z, h, 2 + (hash2(x, z, 5) > 0.6 ? 1 : 0));
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) g.reserved[idx(g, x + dx, z + dz)] = 1;
    }
  }
}
