/**
 * Cobbled donkey paths between settlements, following the ground and stepping
 * around streams.
 */
import { SEA_LEVEL } from '../config/world.mjs';
import { idx, isLand, setColumn } from './grid.mjs';
import { fbm2 } from './noise.mjs';

function path(g, a, b, seed) {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
  const nx = -(b[1] - a[1]) / steps, nz = (b[0] - a[0]) / steps;   // sideways, for meanders
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const bend = (fbm2(t * 3, 0.5, { seed }) - 0.5) * 18 * Math.sin(Math.PI * t);
    const x = Math.round(a[0] + (b[0] - a[0]) * t + nx * bend);
    const z = Math.round(a[1] + (b[1] - a[1]) * t + nz * bend);
    for (const [dx, dz] of [[0, 0], [1, 0], [0, 1]]) {
      const px = x + dx, pz = z + dz;
      if (!isLand(g, px, pz)) continue;
      const i = idx(g, px, pz);
      if (g.water[i] > SEA_LEVEL || g.reserved[i]) continue;
      setColumn(g, px, pz, null, 'cobble_aegean');
    }
  }
}

export function layRoads(g, arch) {
  arch.islands.forEach((isl, n) => {
    const at = Object.fromEntries(isl.settlements.map((s) => [s.id, [isl.center[0] + s.at[0], isl.center[1] + s.at[1]]]));
    isl.roads.forEach(([from, to], k) => path(g, at[from], at[to], arch.seed + n * 7 + k));
  });
}
