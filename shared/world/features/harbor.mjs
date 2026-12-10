/**
 * Harbour for a settlement: a cobbled quay along the shore, wooden piers into the bay,
 * fishing boats moored beside them. Ports get one long ferry pier.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { idx, isLand, groundAt, setColumn, eachInRadius, put } from '../grid.mjs';
import { buildBoat } from './boat.mjs';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Shore columns near (cx, cz): land with a sea neighbour, plus the direction of that sea. */
function shoreline(g, cx, cz, radius) {
  const out = [];
  eachInRadius(g, cx, cz, radius, (x, z, d) => {
    if (!isLand(g, x, z)) return;
    const dir = DIRS.find(([dx, dz]) => !isLand(g, x + dx, z + dz));
    if (dir) out.push({ x, z, d, dir });
  });
  return out.sort((a, b) => a.d - b.d);
}

function quay(g, shore) {
  for (const s of shore) {
    const i = idx(g, s.x, s.z);
    if (g.reserved[i]) continue;
    setColumn(g, s.x, s.z, Math.min(groundAt(g, s.x, s.z), SEA_LEVEL + 1), 'cobble_aegean');
    g.reserved[i] = 1;
  }
}

/** Pier from a shore column straight out to sea; returns its length. */
function pier(g, s, length, width) {
  const [dx, dz] = s.dir, sx = dz !== 0 ? 1 : 0, sz = dx !== 0 ? 1 : 0;
  let n = 0;
  for (let i = 1; i <= length; i++) {
    const x = s.x + dx * i, z = s.z + dz * i;
    if (isLand(g, x, z)) break;
    for (let w = 0; w < width; w++) {
      put(g, x + sx * w, SEA_LEVEL + 1, z + sz * w, 'wood');
      if (i % 3 === 0) for (let y = SEA_LEVEL; y > groundAt(g, x, z); y--) put(g, x + sx * w, y, z + sz * w, 'wood');
    }
    n = i;
  }
  return n;
}

export function buildHarbor(g, settlement, cx, cz, r) {
  const shore = shoreline(g, cx, cz, settlement.radius + 8);
  if (!shore.length) return;
  quay(g, shore.slice(0, 40));

  const piers = settlement.type === 'port' ? 2 : settlement.type === 'marina' ? 4 : 3;
  const used = [];
  for (const s of shore) {
    if (used.length >= piers) break;
    if (used.some((u) => Math.hypot(u.x - s.x, u.z - s.z) < 6)) continue;
    const long = settlement.type === 'port' && used.length === 0;
    const len = pier(g, s, long ? 16 : 7 + Math.floor(r() * 4), long ? 2 : 1);
    if (len < 3) continue;
    used.push(s);
    // Boats moored along the pier, alternating sides.
    const [dx, dz] = s.dir, sx = dz !== 0 ? 1 : 0, sz = dx !== 0 ? 1 : 0;
    for (let k = 2; k + 4 <= len; k += 6) {
      const side = (k / 6) % 2 === 0 ? (long ? 3 : 2) : -3;
      buildBoat(g, s.x + dx * k + sx * side, s.z + dz * k + sz * side, s.dir, 4 + Math.floor(r() * 3), { sail: r() < 0.7 });
    }
  }
}
