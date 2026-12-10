/**
 * Iris' rainbow stair: a spiral of rainbow steps round a cloud pillar, from the ground
 * up to the city's height, then a rainbow bridge to the gate. One block up per step,
 * so anyone can walk up to Olympus.
 */
import { put, groundAt, inside, idx, spiralAround, NO_GROUND } from '../grid.mjs';
import { SEA_LEVEL } from '../../config/world.mjs';

/** A flat, free patch of land for the pillar: land all round, nothing built, gentle slope. */
function findFoot(g, x, z, { radius, search }) {
  const reach = Math.ceil(radius) + 2;
  for (const [px, pz] of spiralAround(x, z, search)) {
    let lo = Infinity, hi = -Infinity, ok = true;
    for (let dx = -reach; dx <= reach && ok; dx++) for (let dz = -reach; dz <= reach; dz++) {
      const qx = px + dx, qz = pz + dz;
      const h = groundAt(g, qx, qz);
      if (!inside(g, qx, qz) || h === NO_GROUND || h <= SEA_LEVEL || g.reserved[idx(g, qx, qz)]) { ok = false; break; }
      lo = Math.min(lo, h); hi = Math.max(hi, h);
    }
    if (ok && hi - lo <= 3) return { x: px, z: pz, ground: hi };
  }
  return null;
}

/** Cells of a ring around (x, z) between radii r0 and r1, sorted by angle. */
function ring(x, z, r0, r1) {
  const cells = [];
  const R = Math.ceil(r1);
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
    const d = Math.hypot(dx, dz);
    if (d >= r0 && d < r1) cells.push({ x: x + dx, z: z + dz, a: Math.atan2(dz, dx) });
  }
  return cells.sort((p, q) => p.a - q.a);
}

/** Straight line of cells from (x0, z0) to (x1, z1). */
function line(x0, z0, x1, z1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) || 1;
  return Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + ((x1 - x0) * i) / n), Math.round(z0 + ((z1 - z0) * i) / n)]);
}

export function buildStair(g, o, gate) {
  const s = o.stair;
  const foot = findFoot(g, o.center[0] + s.at[0], o.center[1] + s.at[1], s);
  if (!foot) return null;
  const { x, z, ground } = foot;
  const steps = o.top - ground;

  // The walking line is the inner ring; it ends on the cell facing the gate.
  const path = ring(x, z, s.radius - 0.5, s.radius + 0.5);
  const outer = ring(x, z, s.radius + 0.5, s.radius + 1.5);
  const toGate = Math.atan2(gate[1] - z, gate[0] - x);
  const end = path.reduce((best, c, i) => (Math.abs(Math.atan2(Math.sin(c.a - toGate), Math.cos(c.a - toGate))) <
    Math.abs(Math.atan2(Math.sin(path[best].a - toGate), Math.cos(path[best].a - toGate))) ? i : best), 0);
  const n = path.length;
  for (let k = 1; k <= steps; k++) {
    const c = path[(((end - (steps - k)) % n) + n) % n];
    const y = ground + k;
    put(g, c.x, y, c.z, s.block);
    // widen the step outward: outer cells at this step's angle
    for (const q of outer) if (Math.abs(Math.atan2(Math.sin(q.a - c.a), Math.cos(q.a - c.a))) < Math.PI / n) put(g, q.x, y, q.z, s.block);
    // low steps get a footing down to the ground
    if (k <= 4) for (let fy = ground + 1; fy < y; fy++) put(g, c.x, fy, c.z, 'stone');
  }
  // The pillar the stair winds round.
  for (const c of ring(x, z, 0, s.radius - 0.5)) {
    for (let y = ground + 1; y <= o.top; y++) put(g, c.x, y, c.z, s.pillar);
  }
  // Rainbow bridge from the last step to the gate, three blocks wide.
  const last = path[end];
  for (const [bx, bz] of line(last.x, last.z, Math.round(gate[0]), Math.round(gate[1]))) {
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) put(g, bx + dx, o.top, bz + dz, s.block);
    }
  }
  return foot;
}
