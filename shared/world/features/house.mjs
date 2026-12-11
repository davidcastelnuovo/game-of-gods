/**
 * A village house: one of the settlement's house blueprints, door toward the
 * village centre, sometimes with bougainvillea climbing a corner.
 */
import { put } from '../grid.mjs';
import { pickWeighted } from '../noise.mjs';
import { blueprint } from '../../config/blueprints/index.mjs';
import { rotationToward, footprint } from '../blueprint.mjs';
import { buildOnLand } from './footprint.mjs';

/** Free cells kept around every house: two-wide alleys and a walkway along the shore. */
const STREET = 2;
/** Houses on slopes sit on terraces cut to their middle height; steeper ground is skipped. */
const TERRACE = 4;

function climber(g, x, z, y0, height) {
  for (let y = 0; y < height; y++) put(g, x, y0 + y, z, 'bougainvillea');
}

/**
 * Try to build a house centred near (cx, cz), facing (faceX, faceZ). Returns true if built.
 * @param {() => number} r seeded random
 */
export function buildHouse(g, cx, cz, r, { houses, faceX, faceZ }) {
  const bp = blueprint(pickWeighted(houses, r));
  const rot = rotationToward(cx, cz, faceX, faceZ);
  const { w, d } = footprint(bp, rot);
  const spot = buildOnLand(g, bp, Math.round(cx - w / 2), Math.round(cz - d / 2), { rot, margin: STREET, maxSlope: TERRACE, level: true });
  if (!spot) return false;
  if (r() < 0.3) climber(g, spot.x0 - 1, spot.z0, spot.base + 1, 3);
  return true;
}
