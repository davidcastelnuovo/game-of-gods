/** Boats from blueprints, floating at sea level with nothing under them (the sea is implicit). */
import { SEA_LEVEL } from '../../config/world.mjs';
import { isLand } from '../grid.mjs';
import { footprint, stampBlueprint, cornerForCentre } from '../blueprint.mjs';
import { putInto } from './footprint.mjs';

/** True if every column of the rectangle is open sea with nothing built at deck level. */
function openWater(g, x0, z0, w, d) {
  for (let x = x0; x < x0 + w; x++) {
    for (let z = z0; z < z0 + d; z++) {
      if (isLand(g, x, z)) return false;
      for (let y = SEA_LEVEL; y <= SEA_LEVEL + 2; y++) if (g.structures.has(`${x}|${y}|${z}`)) return false;
    }
  }
  return true;
}

/** Float a boat centred on (cx, cz), bow toward rotation `rot`. Returns false if it doesn't fit. */
export function floatBoat(g, bp, cx, cz, rot) {
  const [x0, z0] = cornerForCentre(bp, cx, cz, rot);
  const { w, d } = footprint(bp, rot);
  if (!openWater(g, x0, z0, w, d)) return false;
  stampBlueprint(putInto(g), bp, x0, SEA_LEVEL, z0, { rot });
  return true;
}
