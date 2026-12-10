/**
 * The floating island's shape: where its rim is, how high each column's top is,
 * which block covers it, and how far the rock hangs below. Pure functions of the config,
 * so the generator and the game agree on every height.
 */
import { fbm2 } from '../noise.mjs';

/** Unit vector (x, z) at an angle. */
export const dir = (a) => [Math.cos(a), Math.sin(a)];

/** Polar coordinates of a world column around the island centre. */
export function polar(o, x, z) {
  const dx = x - o.center[0], dz = z - o.center[1];
  return { r: Math.hypot(dx, dz), a: Math.atan2(dz, dx), dx, dz };
}

/** Rim radius at an angle (smoothly wobbling, the same every time). */
export function rimRadius(o, a) {
  const n = fbm2(Math.cos(a) * 1.6 + 7, Math.sin(a) * 1.6 + 7, { seed: o.seed, octaves: 3 });
  return o.radius + (n - 0.5) * 2 * o.edgeWobble;
}

export const onIsland = (o, x, z) => {
  const { r, a } = polar(o, x, z);
  return r <= rimRadius(o, a);
};

/** Position along the avenue (from the centre toward the gate) and across it. */
export function avenueCoords(o, gateAngle, x, z) {
  const [ux, uz] = dir(gateAngle);
  const dx = x - o.center[0], dz = z - o.center[1];
  return { along: dx * ux + dz * uz, across: -dx * uz + dz * ux };
}

const inBand = (r, [r0, r1]) => r > r0 && r <= r1;

/** Height above `top` of the column: acropolis terraces, and stairs where the avenue climbs them. */
function rise(o, r, onAvenue, along) {
  let h = 0;
  for (const [radius, height] of o.acropolis) if (r <= radius) h = Math.max(h, height);
  if (onAvenue && along > 0) {
    const peak = Math.max(...o.acropolis.map(([, ht]) => ht));
    const foot = Math.max(...o.acropolis.map(([rad]) => rad)) + 2;
    h = Math.max(0, Math.min(peak, Math.round(foot - r)));   // one block up per block
  }
  return h;
}

/**
 * Column at (x, z): { y, block, core } or null off the island.
 * y is the top block row, block its surface block, core the block of the raised ground under it.
 */
export function surfaceAt(o, gateAngle, x, z) {
  const { r, a } = polar(o, x, z);
  if (r > rimRadius(o, a)) return null;
  const { along, across } = avenueCoords(o, gateAngle, x, z);
  const onAvenue = along > 0 && Math.abs(across) <= o.avenueWidth / 2;
  const h = rise(o, r, onAvenue, along);
  const terrace = Math.max(...o.acropolis.map(([rad]) => rad));
  let block = 'grass';
  if (r <= terrace || onAvenue) block = 'marble_floor';
  else if (inBand(r, o.ringRoad) || inBand(r, o.cityStreet)) block = 'flagstone';
  return { y: o.top + h, block, core: 'marble' };
}

/** Bottom row of the rock under a column: deep in the middle, thin at the rim, ragged. */
export function undersideAt(o, x, z) {
  const { r, a } = polar(o, x, z);
  const t = Math.min(1, r / rimRadius(o, a));
  const ragged = (fbm2(x * 0.12, z * 0.12, { seed: o.seed + 9 }) - 0.5) * 8;
  const hang = o.depth * Math.pow(1 - t * t, 0.75) + ragged;
  return o.top - Math.max(2, Math.round(hang));
}
