import * as THREE from 'three';
import { state } from '../core/state.js';
import { interactWorld } from '../world/interactive-blocks.js';
import { player } from '../player/player.js';

// ── DISTANCE CULLING ──────────────────────────────────
// Always cull blocks beyond RENDER_DIST (horizontal XZ plane) every 6 frames.
// With InstancedMesh + invisible fog, per-instance distance culling is no
// longer beneficial (draw-call count is constant and tiny). We still cull
// interactive meshes (doors/windows) since those are regular Object3D's.
state.cullTick = 0;
export function cullDistantBlocks() {
  if (++state.cullTick % 6 !== 0) return; // ≈10 updates/sec at 60 fps
  const px = player.pos.x, pz = player.pos.z;
  const cullFar = state.RENDER_DIST + 3;
  const dSq = cullFar * cullFar;
  new Set(interactWorld.values()).forEach(obj => {
    const dx = obj.position.x - px;
    const dz = obj.position.z - pz;
    obj.visible = (dx*dx + dz*dz) <= dSq;
  });
}

// ── FAR LOD (disabled) ────────────────────────────────
// The smooth low-poly terrain tiles that used to fill the distant horizon
// looked fake and didn't match the voxel aesthetic. The system is kept as
// no-ops so the game loop's updateFarLOD() call still works, but nothing is
// ever built or drawn. Beyond RENDER_DIST the player now just sees sky.
export const farTiles = new Map();
export function updateFarLOD(/* px, pz */) { /* intentionally empty */ }
