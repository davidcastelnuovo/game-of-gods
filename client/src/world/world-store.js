import { SEA_LEVEL, isSeaWorld } from '../../../shared/config/world.mjs';

// ── WORLD ─────────────────────────────────────────────
export const SZ = 26;
// world: "x|y|z" → { id, x, y, z, instanceId }
// Blocks are drawn via one InstancedMesh per id — ~16 draw calls instead of thousands.
export const world      = new Map();
export const animBlocks = new Set();

// Open sea of the current world. In sea worlds every empty cell from the seabed
// up to ocean.level is water, so the generator never stores open-sea blocks.
// level -1 = no implicit sea.
export const ocean = { level: -1 };
export function setOcean(type) {
  ocean.level = isSeaWorld(type) ? SEA_LEVEL : -1;
}
