/**
 * A settlement: whitewashed houses packed along cobbled alleys around a centre,
 * its church, a windmill on the nearest rise, and a harbour if it has one.
 * What gets built per settlement type is data in shared/config/settlements.mjs.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { SETTLEMENT_STYLES } from '../../config/settlements.mjs';
import { blueprint } from '../../config/blueprints/index.mjs';
import { idx, isLand, groundAt, setColumn, eachInRadius } from '../grid.mjs';
import { rng } from '../noise.mjs';
import { facingRotation, rotationToward, cornerForCentre } from '../blueprint.mjs';
import { buildHouse } from './house.mjs';
import { buildOnLand } from './footprint.mjs';
import { buildHarbor } from './harbor.mjs';
import { seaDirection } from './sea-direction.mjs';
import { gradeSite } from './grade.mjs';

function alleys(g, cx, cz, radius) {
  eachInRadius(g, cx, cz, radius, (x, z) => {
    const i = idx(g, x, z);
    if (isLand(g, x, z) && !g.reserved[i] && g.water[i] <= SEA_LEVEL && g.surface[i] !== 'sand') setColumn(g, x, z, null, 'cobble_aegean');
  });
}

/**
 * Pack houses from the centre outward: every column in the radius is a candidate,
 * nearest first (with a little seeded jitter), so the village grows as one dense
 * cluster of alleys instead of scattered houses.
 */
function houses(g, s, style, cx, cz, r) {
  const target = Math.round(s.radius * s.radius * 0.14 * style.density);
  const spots = [];
  eachInRadius(g, cx, cz, s.radius, (x, z, d) => spots.push({ x, z, k: d + r() * 2.5 }));
  spots.sort((a, b) => a.k - b.k);
  let built = 0;
  for (const p of spots) {
    if (built >= target) break;
    if (!isLand(g, p.x, p.z) || g.reserved[idx(g, p.x, p.z)]) continue;
    if (buildHouse(g, p.x, p.z, r, { houses: style.houses, faceX: cx, faceZ: cz })) built++;
  }
}

/** The settlement's church, near the centre with its door toward it. */
function church(g, s, style, cx, cz, r) {
  const bp = blueprint(style.church);
  for (let attempt = 0; attempt < 80; attempt++) {
    const a = r() * Math.PI * 2, d = s.radius * (0.2 + r() * 0.8);
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    const rot = rotationToward(x, z, cx, cz);
    const [x0, z0] = cornerForCentre(bp, x, z, rot);
    if (buildOnLand(g, bp, x0, z0, { rot, margin: 1, foundation: 'marble' })) return;
  }
}

/** Windmill on the highest buildable spot just outside the village, sails toward the sea. */
function windmill(g, s, cx, cz) {
  const spots = [];
  eachInRadius(g, cx, cz, s.radius + 8, (x, z, d) => {
    if (d >= s.radius * 0.7 && isLand(g, x, z)) spots.push({ x, z, h: groundAt(g, x, z) });
  });
  spots.sort((a, b) => b.h - a.h || a.x - b.x || a.z - b.z);
  const bp = blueprint('windmill');
  for (const p of spots.slice(0, 30)) {
    const rot = facingRotation(...seaDirection(g, p.x, p.z));
    const [x0, z0] = cornerForCentre(bp, p.x, p.z, rot);
    if (buildOnLand(g, bp, x0, z0, { rot, maxSlope: 3 })) return;
  }
}

export function buildSettlement(g, isl, s, seed) {
  const cx = isl.center[0] + s.at[0], cz = isl.center[1] + s.at[1];
  const style = SETTLEMENT_STYLES[s.type] || SETTLEMENT_STYLES.village;
  const r = rng(seed);
  gradeSite(g, cx, cz, s.radius, style.grade);
  if (s.harbor && style.harbor) buildHarbor(g, s, style.harbor, cx, cz, r);
  if (s.church) church(g, s, style, cx, cz, r);
  houses(g, s, style, cx, cz, r);
  if (s.windmill) windmill(g, s, cx, cz);
  alleys(g, cx, cz, s.radius);
}
