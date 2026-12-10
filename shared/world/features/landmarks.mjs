/**
 * Landmarks from the island config: a temple on its sanctuary, chapels on hilltops.
 * Each is a blueprint placed at the nearest buildable spot to its configured position.
 */
import { blueprint } from '../../config/blueprints/index.mjs';
import { facingRotation, rotationToward, cornerForCentre } from '../blueprint.mjs';
import { buildOnLand } from './footprint.mjs';
import { seaDirection } from './sea-direction.mjs';

const COMPASS = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };

/** Rotation for a landmark: a compass word, 'sea', or (default) toward the island centre. */
function rotationFor(g, lm, x, z, isl) {
  if (COMPASS[lm.facing]) return facingRotation(...COMPASS[lm.facing]);
  if (lm.facing === 'sea') return facingRotation(...seaDirection(g, Math.round(x), Math.round(z)));
  return rotationToward(x, z, isl.center[0], isl.center[1]);
}

/** Spiral outward from (x, z) in rings of 1 block, up to `radius`. */
function* around(x, z, radius) {
  yield [x, z];
  for (let r = 1; r <= radius; r++) {
    for (let k = -r; k <= r; k++) {
      yield [x + k, z - r]; yield [x + k, z + r];
      if (k > -r && k < r) { yield [x - r, z + k]; yield [x + r, z + k]; }
    }
  }
}

export function buildLandmarks(g, isl) {
  for (const lm of isl.landmarks || []) {
    const bp = blueprint(lm.blueprint);
    const x = isl.center[0] + lm.at[0], z = isl.center[1] + lm.at[1];
    for (const [px, pz] of around(x, z, lm.search ?? 8)) {
      const rot = rotationFor(g, lm, px, pz, isl);
      const [x0, z0] = cornerForCentre(bp, px, pz, rot);
      if (buildOnLand(g, bp, x0, z0, { rot, maxSlope: lm.maxSlope ?? 4, margin: 1, level: true, foundation: lm.foundation })) break;
    }
  }
}
