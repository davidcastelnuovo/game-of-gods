import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera, scene } from '../render/scene.js';
import { world, wk } from '../world/world-store.js';
import { chunkMeshes } from '../world/chunks/chunk-meshes.js';
import { interactWorld } from '../world/interactive-blocks.js';
import { EYE, player } from './player.js';
import { creatures } from '../creatures/creatures.js';
import { playerCostume } from './costume.js';

// ── RAYCASTER + BLOCK HIGHLIGHT ───────────────────────
export const ray = new THREE.Raycaster();
ray.far = 6;

export const hlBox = new THREE.Mesh(
  new THREE.BoxGeometry(1.02,1.02,1.02),
  new THREE.MeshBasicMaterial({ color:0x000000, wireframe:true, transparent:true, opacity:.55 })
);
hlBox.visible = false;
scene.add(hlBox);

export let lastHit = null;
// Reusable scratch array for raycast targets — avoids allocating a new
// array every frame. The contents are rebuilt each call but the array
// object itself is pooled.
const _raycastTargets = [];

export function updateRayCast() {
  // Always cast from the screen centre — this way the crosshair is meaningful in every mode.
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);

  // Build targets list in place. intersectObjects(recursive=true) will
  // descend into each creature group on its own, so we just pass the root
  // group — no per-frame traversal / flattening allocation.
  chunkMeshes(_raycastTargets);
  const seen = new Set();
  interactWorld.forEach(obj => {
    if (!seen.has(obj)) { seen.add(obj); _raycastTargets.push(obj); }
  });
  for (let i = 0; i < creatures.length; i++) _raycastTargets.push(creatures[i].group);

  // recursive=true כדי לפגוע בלוחות ילד בתוך pivot Object3D של דלתות.
  const hits = ray.intersectObjects(_raycastTargets, true);

  // Accept closest hit within reach — creature or block
  let validHit = null;
  let validCreatureHit = null;
  for (const h of hits) {
    // Normalize chunk hits into a mesh-like wrapper with userData{x,y,z,id}.
    // Downstream code reads h.object.userData.{x,y,z,id}/isDoorPanel, and h.face.normal — both work with this.
    if (h.object.userData.isChunk) {
      const info = blockBehindFace(h);
      if (!info) continue;
      h.object = {
        isMesh: true,
        userData: { x: info.x, y: info.y, z: info.z, id: info.id },
      };
    }

    const cr = h.object.userData.creatureRef;
    if (cr) {
      // Creature hit — check range
      const dx = cr.group.position.x - player.pos.x;
      const dy = cr.group.position.y - (player.pos.y + EYE);
      const dz = cr.group.position.z - player.pos.z;
      if (dx*dx + dy*dy + dz*dz <= 5.5*5.5) { validCreatureHit = cr; break; }
    } else {
      // Block hit — navigate to root (door panels have isDoorPanel flag)
      const rootObj = h.object.userData.isDoorPanel ? h.object.parent : h.object;
      if (state.camMode !== 0) {
        const { x, y, z } = rootObj.userData;
        const dx = (x + 0.5) - player.pos.x;
        const dy = (y + 0.5) - (player.pos.y + EYE);
        const dz = (z + 0.5) - player.pos.z;
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) > 5.5) continue;
      }
      validHit = h;
      break;
    }
  }

  // Update highlights
  if (validCreatureHit && playerCostume.weapon) {
    // Creature in crosshair with weapon equipped → highlight it
    lastHit = null;
    state.lastHitCreature = validCreatureHit;
    const s = validCreatureHit.def.scale;
    hlBox.scale.set(s * 1.4, s * 2.2, s * 1.4);
    hlBox.position.copy(validCreatureHit.group.position).add(new THREE.Vector3(0, s * 0.6, 0));
    hlBox.visible = true;
  } else if (validHit) {
    lastHit = validHit;
    state.lastHitCreature = null;
    const rootObj = validHit.object.userData.isDoorPanel ? validHit.object.parent : validHit.object;
    const { x, y, z, id: rootId } = rootObj.userData;
    // Highlight: for door show 2×3 frame; for window/block show 1×1×1
    if (rootId === 'door_wood' || rootId === 'door_iron') {
      const ori = rootObj.userData.orientX;
      hlBox.scale.set(ori ? 0.15 : 2.02, 3.02, ori ? 2.02 : 0.15);
      // center of the closed door in world space (pivot is now at (x,y,z))
      const cx = ori ? x       : x + 1;
      const cy = y + 1.5;
      const cz = ori ? z + 1   : z;
      hlBox.position.set(cx, cy, cz);
    } else {
      hlBox.scale.setScalar(1);
      hlBox.position.set(x + .5, y + .5, z + .5);
    }
    hlBox.visible = true;
  } else {
    lastHit = null;
    state.lastHitCreature = null;
    hlBox.scale.setScalar(1);
    hlBox.visible = false;
  }
}

// The block a chunk hit belongs to: step half a block back along the face normal.
function blockBehindFace(h) {
  const n = h.face.normal;
  return world.get(wk(Math.floor(h.point.x - n.x * 0.5), Math.floor(h.point.y - n.y * 0.5), Math.floor(h.point.z - n.z * 0.5)));
}

// ── אנימציית נשק ─────────────────────────────────────────
state.weaponSwingT = -1;    // -1 = בשקט; ≥0 = נדנוד בעיצומו
state.weaponSwingDir = 1;   // +1 = אלכסון ימין→שמאל | -1 = שמאל→ימין (מתחלף בכל מכה)
export const SWING_DUR  = 0.30;
