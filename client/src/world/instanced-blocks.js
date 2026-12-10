import * as THREE from 'three';
import { scene } from '../render/scene.js';
import { BGEOM, WATER_GEOM } from '../config/blocks.js';
import { mats } from '../media/textures/block-textures.js';
import { animBlocks, ocean, world } from './world-store.js';
import { SEABED } from '../../../shared/config/world.mjs';
import { interactWorld } from './interactive-blocks.js';

  // subset of world keys: only water + lava (for fast animation)

// ── INSTANCED BLOCK RENDERING ─────────────────────────
// One InstancedMesh per block id. Grows on demand, never shrinks (count is
// managed explicitly and freed slots are reclaimed via a swap-with-last trick).
const INITIAL_CAPACITY = 2048;
export const imeshByID = Object.create(null);   // id → InstancedMesh
const _tmpMat4  = new THREE.Matrix4();
 // for momentarily freed slots

function _makeIMesh(id, capacity) {
  const geom = (id === 'water') ? WATER_GEOM : BGEOM;
  const im = new THREE.InstancedMesh(geom, mats(id), capacity);
  im.count = 0;
  im.frustumCulled = false; // whole-world imeshes — rely on GPU frustum per-instance via shader
  // Shadows: opaque blocks both cast and receive. Water + glass skip casting
  // (transparent shadows look bad) but still receive shadows from terrain.
  const transparentIDs = { water: 1, glass: 1, window_glass: 1 };
  im.castShadow    = !transparentIDs[id];
  im.receiveShadow = true;
  im.userData = {
    id,
    capacity,
    slotKey: new Array(capacity),   // instanceId → world-map key (for swap-remove)
  };
  im.name = 'iblocks_' + id;
  // Transparent water renders AFTER opaque terrain so blend looks right.
  im.renderOrder = (id === 'water') ? 1 : 0;
  scene.add(im);
  return im;
}

function _growIMesh(im) {
  const oldCap = im.userData.capacity;
  const newCap = Math.max(oldCap * 2, oldCap + 512);
  const fresh  = new THREE.InstancedMesh(im.geometry, im.material, newCap);
  fresh.count  = im.count;
  fresh.frustumCulled = false;
  fresh.name   = im.name;
  fresh.renderOrder = im.renderOrder;
  fresh.castShadow    = im.castShadow;
  fresh.receiveShadow = im.receiveShadow;
  // Copy matrices
  for (let i = 0; i < im.count; i++) {
    im.getMatrixAt(i, _tmpMat4);
    fresh.setMatrixAt(i, _tmpMat4);
  }
  fresh.instanceMatrix.needsUpdate = true;
  fresh.userData = {
    id:       im.userData.id,
    capacity: newCap,
    slotKey:  im.userData.slotKey.slice(),
  };
  fresh.userData.slotKey.length = newCap;
  scene.remove(im);
  im.dispose?.();
  imeshByID[im.userData.id] = fresh;
  scene.add(fresh);
  return fresh;
}

function _getOrCreateIMesh(id) {
  return imeshByID[id] || (imeshByID[id] = _makeIMesh(id, INITIAL_CAPACITY));
}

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

export function wk(x,y,z) { return `${x|0}|${y|0}|${z|0}`; }

// Remove an entry from the world (no imesh add). Swap-with-last to keep count dense.
function _removeWorldEntry(k) {
  const ex = world.get(k);
  if (!ex) return;
  let im = imeshByID[ex.id];
  if (im) {
    const lastIdx = im.count - 1;
    if (ex.instanceId !== lastIdx) {
      // Move last instance into the hole
      im.getMatrixAt(lastIdx, _tmpMat4);
      im.setMatrixAt(ex.instanceId, _tmpMat4);
      const lastKey = im.userData.slotKey[lastIdx];
      im.userData.slotKey[ex.instanceId] = lastKey;
      const lastInfo = world.get(lastKey);
      if (lastInfo) lastInfo.instanceId = ex.instanceId;
    }
    im.userData.slotKey[lastIdx] = undefined;
    im.count = lastIdx;
    im.instanceMatrix.needsUpdate = true;
  }
  world.delete(k);
  animBlocks.delete(k);
}

export function setBlock(x,y,z,id) {
  x=x|0; y=y|0; z=z|0;
  const k = wk(x,y,z);
  if (world.has(k)) _removeWorldEntry(k);
  if (!id) return;
  let im = _getOrCreateIMesh(id);
  if (im.count >= im.userData.capacity) im = _growIMesh(im);
  const instanceId = im.count++;
  _tmpMat4.makeTranslation(x + 0.5, y + 0.5, z + 0.5);
  im.setMatrixAt(instanceId, _tmpMat4);
  im.instanceMatrix.needsUpdate = true;
  im.userData.slotKey[instanceId] = k;
  world.set(k, { id, x, y, z, instanceId });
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
