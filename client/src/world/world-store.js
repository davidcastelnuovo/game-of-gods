import { SEA_LEVEL, isSeaWorld } from '../../../shared/config/world.mjs';

// ── WORLD ─────────────────────────────────────────────
export const SZ = 26;
// world: "x|y|z" → { id, x, y, z }. Drawn by world/chunks/ (visible faces only).
export const world      = new Map();
export const animBlocks = new Set();
export function wk(x,y,z) { return `${x|0}|${y|0}|${z|0}`; }

// Open sea of the current world. In sea worlds every empty cell from the seabed
// up to ocean.level is water, so the generator never stores open-sea blocks.
// level -1 = no implicit sea.
export const ocean = { level: -1 };
export function setOcean(type) {
  ocean.level = isSeaWorld(type) ? SEA_LEVEL : -1;
}
