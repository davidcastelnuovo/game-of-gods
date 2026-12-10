/**
 * Stamp a shared blueprint (shared/config/blueprints/) into the live world.
 * The same data builds the generated islands, so a building is defined once.
 */
import { state } from '../core/state.js';
import { setBlock } from '../world/instanced-blocks.js';
import { blueprint, BLUEPRINTS } from '../../../shared/config/blueprints/index.mjs';
import { stampBlueprint, cornerForCentre } from '../../../shared/world/blueprint.mjs';

export const isBlueprint = (id) => id in BLUEPRINTS;

function putInWorld(x, y, z, id) {
  if (x >= 0 && z >= 0 && x < state.worldSZ && z < state.worldSZ) setBlock(x, y, z, id);
}

/** Corner-anchored stamp: footprint's north-west corner at (x0, z0), bottom at y0. */
export function placeBlueprint(id, x0, y0, z0, opts = {}) {
  stampBlueprint(putInWorld, blueprint(id), x0, y0, z0, opts);
}

/** Centre-anchored stamp, for placing under the player's aim. */
export function placeBlueprintAt(id, cx, y0, cz, opts = {}) {
  const [x0, z0] = cornerForCentre(blueprint(id), cx, cz, opts.rot);
  placeBlueprint(id, x0, y0, z0, opts);
}
