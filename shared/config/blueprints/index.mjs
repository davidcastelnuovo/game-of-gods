/**
 * Every blueprint by id. A new building or boat = a new data entry in one of these
 * files; shared/world/blueprint.mjs stamps it, in generated worlds and in the game.
 */
import * as houses from './houses.mjs';
import * as churches from './churches.mjs';
import { temple } from './temple.mjs';
import { windmill } from './windmill.mjs';
import * as boats from './boats.mjs';
import * as olympus from './olympus.mjs';

export const BLUEPRINTS = { ...houses, ...churches, temple, windmill, ...boats, ...olympus };

export function blueprint(id) {
  const bp = BLUEPRINTS[id];
  if (!bp) throw new Error(`unknown blueprint "${id}"`);
  return bp;
}
