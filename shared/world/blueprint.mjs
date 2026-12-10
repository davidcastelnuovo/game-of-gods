/**
 * Blueprints: buildings and boats drawn as data (shared/config/blueprints/), stamped
 * into any world through a `put(x, y, z, id)` callback. The generator and the in-game
 * "place structure" tool use the same blueprints, so a building is defined once.
 *
 * A blueprint's front faces north (-z): layer row 0 is the front wall, a boat's bow.
 */
import { LEGEND, EMPTY } from '../config/blueprints/legend.mjs';

/** Compass facing → rotation index: 0 = front north (-z), 1 east, 2 south, 3 west. */
export function facingRotation(dx, dz) {
  if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? 1 : 3;
  return dz > 0 ? 2 : 0;
}

/** Rotation whose front faces from (x, z) toward the point (tx, tz). */
export const rotationToward = (x, z, tx, tz) => facingRotation(tx - x, tz - z);

const compiled = new WeakMap();

/** Inclusive integer range. */
const span = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => Math.min(a, b) + i);

/** Character grids, bottom layer first; `{ rows, repeat }` stacks one layer several times. */
function drawLayers(layers, set) {
  let y = 0;
  for (const layer of layers) {
    const rows = Array.isArray(layer) ? layer : layer.rows;
    const repeat = Array.isArray(layer) ? 1 : layer.repeat || 1;
    for (let k = 0; k < repeat; k++, y++) {
      rows.forEach((row, z) => [...row].forEach((ch, x) => set(x, y, z, ch)));
    }
  }
}

/**
 * Shapes, applied in order (later ones win):
 *   { box:   [x0, y0, z0, x1, y1, z1], fill }   solid box
 *   { walls: [x0, y0, z0, x1, y1, z1], fill }   only the box's outer walls
 *   { posts: [[x, z], ...], y: [y0, y1], fill } vertical posts (columns, masts)
 *   { roof:  [x0, x1, z0, z1, y], fill, gable } pitched roof, ridge along z, gable ends filled
 */
function drawParts(parts, set) {
  for (const p of parts) {
    if (p.box || p.walls) {
      const [x0, y0, z0, x1, y1, z1] = p.box || p.walls;
      for (const x of span(x0, x1)) for (const y of span(y0, y1)) for (const z of span(z0, z1)) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (p.box || edge) set(x, y, z, p.fill);
      }
    } else if (p.posts) {
      for (const [x, z] of p.posts) for (const y of span(...p.y)) set(x, y, z, p.fill);
    } else if (p.roof) {
      const [x0, x1, z0, z1, y] = p.roof;
      for (let i = 0; x0 + i <= x1 - i; i++) {
        for (const z of span(z0, z1)) { set(x0 + i, y + i, z, p.fill); set(x1 - i, y + i, z, p.fill); }
        if (p.gable) for (const x of span(x0 + i + 1, x1 - i - 1)) { set(x, y + i, z0, p.gable); set(x, y + i, z1, p.gable); }
      }
    }
  }
}

/** Expand a blueprint into a flat cell list (cached per blueprint object). */
function compile(bp) {
  if (compiled.has(bp)) return compiled.get(bp);
  const legend = { ...LEGEND, ...bp.legend };
  const grid = new Map();
  let w = 0, d = 0, h = 0;
  const set = (x, y, z, ch) => {
    if (EMPTY.includes(ch)) return;
    if (!(ch in legend)) throw new Error(`blueprint ${bp.id}: unknown symbol "${ch}"`);
    grid.set(`${x}|${y}|${z}`, { x, y, z, key: ch });
    w = Math.max(w, x + 1); h = Math.max(h, y + 1); d = Math.max(d, z + 1);
  };
  if (bp.layers) drawLayers(bp.layers, set);
  if (bp.parts) drawParts(bp.parts, set);
  const out = { cells: [...grid.values()], legend, w, d, h };
  compiled.set(bp, out);
  return out;
}

/** Footprint of a blueprint at a rotation: { w, d } along world x and z. */
export function footprint(bp, rot = 0) {
  const { w, d } = compile(bp);
  return rot % 2 ? { w: d, d: w } : { w, d };
}

export const blueprintHeight = (bp) => compile(bp).h;

/** Local (x, z) → offset inside the rotated footprint. */
function turn(x, z, w, d, rot) {
  switch (rot & 3) {
    case 1: return [d - 1 - z, x];
    case 2: return [w - 1 - x, d - 1 - z];
    case 3: return [z, w - 1 - x];
    default: return [x, z];
  }
}

/**
 * Stamp a blueprint with its footprint's north-west corner at (x0, z0) and its
 * bottom layer at y0. `swap` replaces legend entries for this stamp (e.g. a god's
 * accent block). A symbol mapped to null clears the block.
 */
export function stampBlueprint(put, bp, x0, y0, z0, { rot = 0, swap } = {}) {
  const { cells, legend, w, d } = compile(bp);
  const ids = swap ? { ...legend, ...swap } : legend;
  for (const c of cells) {
    const [ox, oz] = turn(c.x, c.z, w, d, rot);
    put(x0 + ox, y0 + c.y, z0 + oz, ids[c.key]);
  }
}

/** North-west corner that centres a blueprint's footprint on (cx, cz). */
export function cornerForCentre(bp, cx, cz, rot = 0) {
  const { w, d } = footprint(bp, rot);
  return [Math.round(cx - (w - 1) / 2), Math.round(cz - (d - 1) / 2)];
}
