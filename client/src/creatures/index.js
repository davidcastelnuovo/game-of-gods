/**
 * Creatures: animals and monsters with Blockbench models and shared animations.
 * Data: config/creatures.js · models, colours, animations: media/models/
 */
export { CREATURE_DEFS } from '../config/creatures.js';
export { creatures } from './registry.js';
export { spawnCreature } from './spawn.js';
export { updateCreatures } from './update.js';
export { hurtCreature, flashCreature, beginDeath, playCreatureAnim } from './damage.js';
export { creatureColor } from './body.js';
