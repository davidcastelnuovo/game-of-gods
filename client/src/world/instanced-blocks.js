import { animBlocks, ocean, world, wk } from './world-store.js';
import { SEABED } from '../../../shared/config/world.mjs';
import { interactWorld } from './interactive-blocks.js';
import { addToChunk, removeFromChunk } from './chunks/chunk-meshes.js';

export { wk };

// ── BLOCKS ────────────────────────────────────────────
// The world map is the source of truth; drawing is done by world/chunks/,
// which only builds the faces you can see.

// Enables shadow casting + receiving on every Mesh in a hierarchy.
// Used after building creatures, player body, doors/windows, etc.
// Pass { cast:false } for dynamic entities with many sub-meshes (creatures,
// villagers, remote players) — skipping their cast halves the shadow-pass cost.
export function enableShadows(root, opts) {
  if (!root) return root;
  const cast    = !opts || opts.cast    !== false;
  const receive = !opts || opts.receive !== false;
  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow    = cast;
      o.receiveShadow = receive;
    }
  });
  return root;
}


export function setBlock(x,y,z,id) {
  x=x|0; y=y|0; z=z|0;
  const k = wk(x,y,z);
  const old = world.get(k);
  if (old) {
    world.delete(k);
    animBlocks.delete(k);
    removeFromChunk(k, old);
  }
  if (!id) return;
  const info = { id, x, y, z };
  world.set(k, info);
  addToChunk(k, info);
  if (id === 'water' || id === 'lava') animBlocks.add(k);
}

export function hasBlock(x,y,z) {
  if (ocean.level >= 0 && y <= SEABED) return true; // sea worlds: solid seabed under the open sea
  const info = world.get(wk(x,y,z));
  if (info && info.id !== 'water') return true; // מוצק בלבד — מים לא חוסמים תנועה
  const im = interactWorld.get(wk(x,y,z));
  return im ? !im.userData.open : false;  // סגור=חסום, פתוח=לא חסום
}
// בדוק אם הבלוק במיקום זה הוא מים (נוזל עביר)
export function isWaterAt(x, y, z) {
  const k = wk(x|0, y|0, z|0);
  const info = world.get(k);
  if (info) return info.id === 'water';
  return isOpenSea(y|0) && !interactWorld.has(k);
}
// Empty cell below the sea surface of a sea world (see ocean in world-store).
function isOpenSea(y) {
  return y > SEABED && y <= ocean.level;
}
