import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from './scene.js';
import { BGEOM } from '../config/blocks.js';
import { world } from '../world/world-store.js';
import { imeshByID } from '../world/instanced-blocks.js';

// ── GHOST EDGE MESHES — seamless toroidal wrap ────────
// When the player is close to a world edge, clones of visible blocks from the
// opposite edge are shown at offset positions so the wrap looks continuous.
// Clones share geometry + materials so they cost almost nothing to create.
export const ghostMeshes = [];
let   ghostTick   = 0;

export function updateGhostEdges(px, pz) {
  if (++ghostTick % 10 !== 0) return;
  ghostMeshes.forEach(m => scene.remove(m));
  ghostMeshes.length = 0;

  const T  = Math.min(state.RENDER_DIST, state.worldSZ / 2 - 1); // threshold near edge
  const sz = state.worldSZ;
  const offsets = [];
  if (px < T)      offsets.push([ sz,  0]);
  if (px > sz - T) offsets.push([-sz,  0]);
  if (pz < T)      offsets.push([ 0,  sz]);
  if (pz > sz - T) offsets.push([ 0, -sz]);
  // Corners
  if (px < T && pz < T)           offsets.push([ sz,  sz]);
  if (px < T && pz > sz - T)      offsets.push([ sz, -sz]);
  if (px > sz - T && pz < T)      offsets.push([-sz,  sz]);
  if (px > sz - T && pz > sz - T) offsets.push([-sz, -sz]);

  if (offsets.length === 0) return;

  // Iterate the world info map; materials come from the appropriate InstancedMesh.
  world.forEach(info => {
    const bx = info.x, bz = info.z;
    for (const [ox, oz] of offsets) {
      // Only copy blocks from the edge strip relevant to this offset
      const inX = ox !== 0 ? (ox > 0 ? bx > sz - T : bx < T) : true;
      const inZ = oz !== 0 ? (oz > 0 ? bz > sz - T : bz < T) : true;
      if (!inX || !inZ) continue;
      const im = imeshByID[info.id];
      if (!im) continue;
      const ghost = new THREE.Mesh(BGEOM, im.material); // shared geo+mat = ~free
      ghost.position.set(info.x + 0.5 + ox, info.y + 0.5, info.z + 0.5 + oz);
      scene.add(ghost);
      ghostMeshes.push(ghost);
    }
  });
}

// ── אפקט מתחת למים ────────────────────────────────────
state._wasUnderwater = false;
state._wasInWater = false;     // player feet/waist in water — drives splash trigger
state._uwFish = [];       // יצורי מים שנוצרו אוטומטית
state._uwCorals = [];
