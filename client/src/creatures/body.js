import { createModel } from '../models/index.js';
import { CREATURE_SKINS } from '../media/models/creatures/skins.js';

/** A creature's Blockbench model, skinned and with its rigs' animations. */
export function buildCreatureModel(def) {
  return createModel(def.model, { skin: CREATURE_SKINS[def.id] || {}, rigs: def.rigs, scale: def.scale });
}

/** Main colour of a creature (for particles and UI). */
export function creatureColor(def) {
  const body = CREATURE_SKINS[def.id]?.body;
  return typeof body === 'number' ? body : body?.color ?? 0xE57373;
}
