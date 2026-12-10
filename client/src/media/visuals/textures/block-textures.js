/**
 * Block-texture registry: block id → painted faces → cached textures and materials.
 * Ids match config/blocks.js. A block without a look here keeps the game's own texture.
 */
import * as THREE from 'three';
import { STYLE } from '../style.js';
import { paintTexture } from './surface.js';
import { whitewash, plaster_ochre } from './blocks/whitewash.js';
import { cobble_aegean, stone } from './blocks/stone.js';
import { blue_dome, blue_door, blue_window } from './blocks/blue.js';
import { terracotta, roof_tiles } from './blocks/terracotta.js';
import { marble, marble_column, marble_capital, marble_frieze, marble_floor, limestone } from './blocks/temple.js';
import { blue_shutter, green_shutter } from './blocks/shutters.js';
import { bronze } from './blocks/bronze.js';
import { flagstone, pebble_mosaic } from './blocks/paving.js';
import { dock_planks, kaiki_hull, yacht_hull, sailcloth } from './blocks/harbor.js';
import { volcanic } from './blocks/volcanic.js';
import { sand } from './blocks/sand.js';
import { grass, dirt } from './blocks/ground.js';
import { leaves } from './blocks/olive.js';
import { wood } from './blocks/wood.js';
import { bougainvillea } from './blocks/bougainvillea.js';
import { sea_shallow, sea_deep, water_block } from './blocks/sea.js';
import { cloud, rainbow, gold } from './blocks/sky.js';

export const BLOCK_LOOKS = {
  whitewash, cobble_aegean, stone, blue_dome, blue_door, blue_window, terracotta,
  marble, volcanic, sand, grass, dirt, leaves, wood, bougainvillea,
  sea_shallow, sea_deep, water: water_block,
  // building materials
  plaster_ochre, roof_tiles, blue_shutter, green_shutter,
  limestone, marble_column, marble_capital, marble_frieze, marble_floor, bronze,
  flagstone, pebble_mosaic, dock_planks, kaiki_hull, yacht_hull, sailcloth,
  // sky realm (Olympus)
  cloud, rainbow, gold,
};

export const hasBlockLook = (id) => id in BLOCK_LOOKS;

/** Painter for one face, falling back side → all. */
function painterFor(look, face) {
  return look[face] || (face === 'bottom' ? look.top : null) || look.side || look.all;
}

const textureCache = new Map();

/** Texture for a block face: 'top' | 'side' | 'bottom'. */
export function createBlockTexture(id, face = 'side') {
  const key = `${id}:${face}`;
  if (!textureCache.has(key)) {
    const look = BLOCK_LOOKS[id];
    if (!look) return null;
    textureCache.set(key, paintTexture(STYLE.textureSize, painterFor(look, face)));
  }
  return textureCache.get(key);
}

const materialCache = new Map();

/**
 * Six materials in BoxGeometry face order [+x, -x, +y, -y, +z, -z],
 * shared between all cubes of the same id (drop-in for getPixelMats(id)).
 */
export function createBlockMaterials(id) {
  if (materialCache.has(id)) return materialCache.get(id);
  const look = BLOCK_LOOKS[id];
  if (!look) return null;
  const make = (face) => new THREE.MeshLambertMaterial({ map: createBlockTexture(id, face), ...(look.material || {}) });
  const side = make('side'), top = make('top'), bottom = make('bottom');
  const mats = [side, side, top, bottom, side, side];
  materialCache.set(id, mats);
  return mats;
}

/** Data URL of a block's most telling face (`look.swatch`, default side) for UI swatches. Null without a look. */
export function blockSwatchURL(id) {
  const look = BLOCK_LOOKS[id];
  const tex = look && createBlockTexture(id, look.swatch || 'side');
  return tex ? tex.image.toDataURL() : null;
}
