import * as THREE from 'three';

// ── WORLD ─────────────────────────────────────────────
export const SZ = 26;
// world: "x|y|z" → { id, x, y, z, instanceId }
// Blocks are drawn via one InstancedMesh per id — ~16 draw calls instead of thousands.
export const world      = new Map();
export const animBlocks = new Set();
