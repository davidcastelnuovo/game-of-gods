/**
 * Surface materials: sandy shores and beaches, bare rock on steep slopes and peaks,
 * marble quarries. Runs after the heightmap, before streams and settlements.
 */
import { SEA_LEVEL } from '../config/world.mjs';
import { idx, isLand, groundAt, setColumn, eachInRadius, distanceToSea, put } from './grid.mjs';
import { rng } from './noise.mjs';

const PEAK_ROCK = SEA_LEVEL + 40;

function slopeAt(g, x, z) {
  const h = groundAt(g, x, z);
  let s = 0;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = groundAt(g, x + dx, z + dz);
    if (n > SEA_LEVEL) s = Math.max(s, Math.abs(h - n));
  }
  return s;
}

function shoresAndRock(g) {
  for (let x = 0; x < g.size; x++) {
    for (let z = 0; z < g.size; z++) {
      if (!isLand(g, x, z)) continue;
      const h = g.height[idx(g, x, z)];
      if (h <= SEA_LEVEL + 2 && distanceToSea(g, x, z, 2) <= 2) setColumn(g, x, z, null, 'sand');
      else if (slopeAt(g, x, z) >= 3 || h >= PEAK_ROCK) setColumn(g, x, z, null, 'stone');
    }
  }
}

/** Beach: a wide, gently sloping strip of sand; optional granite boulders (Kolymbithres). */
function beach(g, isl, b, seed) {
  const cx = isl.center[0] + b.at[0], cz = isl.center[1] + b.at[1];
  eachInRadius(g, cx, cz, b.radius, (x, z) => {
    if (!isLand(g, x, z)) return;
    const shore = distanceToSea(g, x, z, 5);
    if (shore > 4) return;
    setColumn(g, x, z, Math.min(groundAt(g, x, z), SEA_LEVEL + Math.ceil(shore / 2)), 'sand');
  });
  if (!b.boulders) return;
  const r = rng(seed);
  for (let n = 0; n < 7; n++) {
    const bx = Math.round(cx + (r() - 0.5) * b.radius * 1.6), bz = Math.round(cz + (r() - 0.5) * b.radius * 1.6);
    const base = Math.max(groundAt(g, bx, bz), SEA_LEVEL);
    const size = 1 + Math.floor(r() * 2.5);
    eachInRadius(g, bx, bz, size, (x, z, d) => {
      for (let y = 1; y <= size - Math.floor(d); y++) put(g, x, base + y, z, 'stone');
    });
  }
}

/** Marble quarry: a stepped pit with marble walls and floor. */
function quarry(g, isl, q) {
  const cx = isl.center[0] + q.at[0], cz = isl.center[1] + q.at[1];
  eachInRadius(g, cx, cz, q.radius, (x, z, d) => {
    if (!isLand(g, x, z)) return;
    const dig = Math.max(0, Math.round((1 - d / q.radius) * 4));
    setColumn(g, x, z, Math.max(SEA_LEVEL + 2, groundAt(g, x, z) - dig), 'marble');
  });
}

export function paintSurfaces(g, arch) {
  shoresAndRock(g);
  arch.islands.forEach((isl, n) => {
    isl.beaches.forEach((b, k) => beach(g, isl, b, arch.seed + n * 31 + k));
    isl.quarries.forEach((q) => quarry(g, isl, q));
  });
}
