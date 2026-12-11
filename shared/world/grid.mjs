/**
 * The world grid the generator works on: surface height and surface block per column,
 * plus the structure blocks placed on top. Index = x * size + z.
 */
import { SEA_LEVEL } from '../config/world.mjs';

/** Height value for a column with nothing generated (open deep sea). */
export const NO_GROUND = -1;

export function createGrid(size) {
  const n = size * size;
  return {
    size,
    height: new Int16Array(n).fill(NO_GROUND),  // top solid block row
    surface: new Array(n).fill(null),          // block id of the top block
    island: new Array(n).fill(null),           // island id of a land column
    water: new Int16Array(n).fill(NO_GROUND),  // stream/spring water row above ground
    reserved: new Uint8Array(n),               // 1 = built on (no trees, no roads)
    structures: new Map(),                     // "x|y|z" → id, placed on top of terrain
  };
}

export const idx = (g, x, z) => x * g.size + z;
export const inside = (g, x, z) => x >= 0 && z >= 0 && x < g.size && z < g.size;
export const isLand = (g, x, z) => inside(g, x, z) && g.height[idx(g, x, z)] > SEA_LEVEL;
export const groundAt = (g, x, z) => (inside(g, x, z) ? g.height[idx(g, x, z)] : NO_GROUND);

/** Place a structure block (later placements win). */
export function put(g, x, y, z, id) {
  if (inside(g, x, z)) g.structures.set(`${x}|${y}|${z}`, id);
}

/** Change a column's top: new height and/or surface block. */
export function setColumn(g, x, z, height, surface) {
  if (!inside(g, x, z)) return;
  const i = idx(g, x, z);
  if (height !== undefined && height !== null) g.height[i] = height;
  if (surface) g.surface[i] = surface;
}

/** Visit columns within `radius` of (cx, cz). */
export function eachInRadius(g, cx, cz, radius, fn) {
  const r = Math.ceil(radius);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > radius) continue;
      const x = Math.round(cx) + dx, z = Math.round(cz) + dz;
      if (inside(g, x, z)) fn(x, z, d);
    }
  }
}

/** Distance (in steps, up to `max`) from (x, z) to the nearest sea column. */
export function distanceToSea(g, x, z, max = 4) {
  for (let r = 1; r <= max; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        if (!isLand(g, x + dx, z + dz)) return r;
      }
    }
  }
  return max + 1;
}

/** The four compass steps in the grid plane. */
export const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Spiral outward from (x, z) in rings of 1 block, up to `radius`. */
export function* spiralAround(x, z, radius) {
  yield [x, z];
  for (let r = 1; r <= radius; r++) {
    for (let k = -r; k <= r; k++) {
      yield [x + k, z - r]; yield [x + k, z + r];
      if (k > -r && k < r) { yield [x - r, z + k]; yield [x + r, z + k]; }
    }
  }
}

