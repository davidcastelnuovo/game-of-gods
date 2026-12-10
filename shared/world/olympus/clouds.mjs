/**
 * Cloud puffs of solid cloud blocks: a fluffy band on the rim, puffs clinging under the
 * island and a few drifting nearby. They never cover the city's streets or the gate.
 */
import { put } from '../grid.mjs';
import { rng, fbm2 } from '../noise.mjs';
import { dir, polar, rimRadius } from './shape.mjs';

/** Flattened ball of cloud blocks with a noisy edge. */
function puff(g, o, cx, cy, cz, radius, keep) {
  const rr = Math.ceil(radius);
  for (let dx = -rr; dx <= rr; dx++) for (let dz = -rr; dz <= rr; dz++) for (let dy = -rr; dy <= rr; dy++) {
    const x = Math.round(cx) + dx, y = Math.round(cy) + dy, z = Math.round(cz) + dz;
    const d = Math.hypot(dx, dy / 0.6, dz) / radius;
    if (d > 0.75 + fbm2(x * 0.3, (y + z) * 0.3, { seed: o.seed + 3 }) * 0.5) continue;
    if (keep(x, y, z)) put(g, x, y, z, 'cloud');
  }
}

const angleGap = (a, b) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);

export function buildClouds(g, o, ga) {
  const rand = rng(o.seed + 11);
  // Streets stay walkable (on the island, clouds only under the ground) and the way from
  // the gate down Iris' stair stays clear.
  const keep = (x, y, z) => {
    const { r, a } = polar(o, x, z);
    if (r <= rimRadius(o, a) - 1.5) return y < o.top - 1;
    return angleGap(a, ga) > 0.3;
  };
  const around = (count, radial, height, size) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.3;
      const [ux, uz] = dir(a);
      const r = radial(rimRadius(o, a), rand());
      puff(g, o, o.center[0] + ux * r, height(rand(), r), o.center[1] + uz * r, size(rand()), keep);
    }
  };
  around(o.clouds.rim, (rim, t) => rim - 1 + t * 3, (t) => o.top - 2 + t * 3, (t) => 2 + t * 2.5);
  around(o.clouds.under, (rim, t) => rim * (0.45 + t * 0.5), (t) => o.top - 6 - t * o.depth * 0.5, (t) => 2.5 + t * 3);
  around(o.clouds.drifting, (rim, t) => rim + 6 + t * 12, (t) => o.top - 10 + t * 16, (t) => 2 + t * 3);
}
