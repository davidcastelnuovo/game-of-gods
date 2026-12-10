/**
 * Harbour for a settlement: a cobbled quay along the shore, wooden piers into the bay,
 * boats moored along both sides of each pier. Ports get one long ferry pier; marinas
 * get long piers full of yachts (see shared/config/settlements.mjs).
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { idx, isLand, groundAt, setColumn, eachInRadius, put, DIRS4 } from '../grid.mjs';
import { pickWeighted } from '../noise.mjs';
import { blueprint } from '../../config/blueprints/index.mjs';
import { facingRotation, footprint } from '../blueprint.mjs';
import { floatBoat } from './boat.mjs';

/** Shore columns near (cx, cz): land with a sea neighbour, plus the direction of that sea. */
function shoreline(g, cx, cz, radius) {
  const out = [];
  eachInRadius(g, cx, cz, radius, (x, z, d) => {
    if (!isLand(g, x, z)) return;
    const dir = DIRS4.find(([dx, dz]) => !isLand(g, x + dx, z + dz));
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
      put(g, x + sx * w, SEA_LEVEL + 1, z + sz * w, 'dock_planks');
      if (i % 3 === 0) for (let y = SEA_LEVEL; y > groundAt(g, x, z); y--) put(g, x + sx * w, y, z + sz * w, 'wood');
    }
    n = i;
  }
  return n;
}

/** Moor boats bow-out along both sides of a pier of `len` blocks and `width`. */
function mooring(g, s, len, width, boats, r) {
  const [dx, dz] = s.dir, sx = dz !== 0 ? 1 : 0, sz = dx !== 0 ? 1 : 0;
  const rot = facingRotation(dx, dz);
  for (const side of [-1, 1]) {
    let k = 2;
    while (k < len) {
      const bp = blueprint(pickWeighted(boats, r));
      const { w, d } = footprint(bp, 0);          // w = beam, d = length
      const along = k + (d - 1) / 2;
      const off = side < 0 ? -(Math.floor(w / 2) + 1) : width + Math.floor(w / 2);
      if (along + d / 2 > len + 1) break;
      floatBoat(g, bp, s.x + dx * along + sx * off, s.z + dz * along + sz * off, rot);
      k += d + 1;
    }
  }
}

export function buildHarbor(g, settlement, style, cx, cz, r) {
  const shore = shoreline(g, cx, cz, settlement.radius + 8);
  if (!shore.length) return;
  quay(g, shore.slice(0, 40));

  const used = [];
  for (const s of shore) {
    if (used.length >= style.piers) break;
    if (used.some((u) => Math.hypot(u.x - s.x, u.z - s.z) < 9)) continue;
    const ferry = style.ferryPier && used.length === 0;
    const [lo, hi] = style.length;
    const width = ferry ? 2 : 1;
    const len = pier(g, s, ferry ? style.ferryPier : lo + Math.floor(r() * (hi - lo + 1)), width);
    if (len < 4) continue;
    used.push(s);
    mooring(g, s, len, width, style.boats, r);
  }
}
