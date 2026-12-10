/**
 * Cycladic house: lime-washed cube, blue door and shutters, flat roof
 * (sometimes terracotta), bougainvillea climbing a corner.
 */
import { put } from '../grid.mjs';
import { buildBase, claim } from './footprint.mjs';

const FLOOR = 3;

function walls(g, x0, z0, w, d, y0, floors) {
  const top = y0 + floors * FLOOR - 1;
  for (let y = y0; y <= top; y++) {
    for (let x = x0; x < x0 + w; x++) {
      for (let z = z0; z < z0 + d; z++) {
        const edge = x === x0 || z === z0 || x === x0 + w - 1 || z === z0 + d - 1;
        if (edge) put(g, x, y, z, 'whitewash');
      }
    }
  }
  return top;
}

function windows(g, x0, z0, w, d, y0, floors) {
  for (let f = 0; f < floors; f++) {
    const y = y0 + f * FLOOR + 1;
    put(g, x0 + Math.floor(w / 2), y, z0, 'blue_window');
    put(g, x0 + Math.floor(w / 2), y, z0 + d - 1, 'blue_window');
    put(g, x0, y, z0 + Math.floor(d / 2), 'blue_window');
    put(g, x0 + w - 1, y, z0 + Math.floor(d / 2), 'blue_window');
  }
}

/** Door on the wall facing (fx, fz), e.g. the village centre or the road. */
function door(g, x0, z0, w, d, y0, fx, fz) {
  const cx = x0 + w / 2, cz = z0 + d / 2;
  let x, z;
  if (Math.abs(fx - cx) > Math.abs(fz - cz)) { x = fx > cx ? x0 + w - 1 : x0; z = z0 + Math.floor(d / 2) - (d > 3 ? 1 : 0); }
  else { z = fz > cz ? z0 + d - 1 : z0; x = x0 + Math.floor(w / 2) - (w > 3 ? 1 : 0); }
  put(g, x, y0, z, 'blue_door');
  put(g, x, y0 + 1, z, 'blue_door');
}

function roof(g, x0, z0, w, d, y, tiled) {
  for (let x = x0; x < x0 + w; x++) for (let z = z0; z < z0 + d; z++) put(g, x, y, z, tiled ? 'terracotta' : 'whitewash');
}

function climber(g, x0, z0, y0, height) {
  for (let y = 0; y < height; y++) put(g, x0 - 1, y0 + y, z0, 'bougainvillea');
}

/**
 * Try to build a house with its corner at (x0, z0). Returns true if built.
 * @param {() => number} r seeded random
 */
/** Free cells kept around every house: two-wide alleys and a walkway along the shore. */
const STREET = 2;

export function buildHouse(g, x0, z0, w, d, r, { faceX, faceZ, tiled = 0.2, floorsMax = 2 } = {}) {
  const base = buildBase(g, x0, z0, w, d, { margin: STREET });
  if (base === null) return false;
  claim(g, x0, z0, w, d, base);
  const y0 = base + 1;
  const floors = r() < 0.35 && floorsMax > 1 ? 2 : 1;
  const top = walls(g, x0, z0, w, d, y0, floors);
  windows(g, x0, z0, w, d, y0, floors);
  door(g, x0, z0, w, d, y0, faceX ?? x0, faceZ ?? z0);
  roof(g, x0, z0, w, d, top + 1, r() < tiled);
  if (r() < 0.3) climber(g, x0, z0, y0, Math.min(top - y0 + 1, 3));
  return true;
}
