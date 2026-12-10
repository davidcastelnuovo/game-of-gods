import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from './scene.js';
import { CHUNK, forEachChunk } from '../world/chunks/chunk-meshes.js';

// ── GHOST EDGE MESHES — seamless toroidal wrap ────────
// When the player is close to a world edge, clones of the chunks on the
// opposite edge are shown at offset positions so the wrap looks continuous.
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

  // Clone the chunk meshes of the opposite edge strip. Clones share geometry
  // and materials, so each costs one draw call and no memory.
  forEachChunk(c => {
    const x0 = c.cx * CHUNK, x1 = x0 + CHUNK, z0 = c.cz * CHUNK, z1 = z0 + CHUNK;
    for (const [ox, oz] of offsets) {
      const inX = ox !== 0 ? (ox > 0 ? x1 > sz - T : x0 < T) : true;
      const inZ = oz !== 0 ? (oz > 0 ? z1 > sz - T : z0 < T) : true;
      if (!inX || !inZ) continue;
      for (const src of [c.solid, c.translucent]) {
        if (!src) continue;
        const ghost = new THREE.Mesh(src.geometry, src.material);
        ghost.position.set(ox, 0, oz);
        ghost.renderOrder = src.renderOrder;
        scene.add(ghost);
        ghostMeshes.push(ghost);
      }
    }
  });
}

// ── אפקט מתחת למים ────────────────────────────────────
state._wasUnderwater = false;
state._wasInWater = false;     // player feet/waist in water — drives splash trigger
state._uwFish = [];       // יצורי מים שנוצרו אוטומטית
state._uwCorals = [];
