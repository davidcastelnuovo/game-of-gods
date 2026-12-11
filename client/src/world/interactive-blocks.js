import * as THREE from 'three';
import { scene } from '../render/scene.js';
import { WIN_GEOM } from '../config/blocks.js';
import { getPixelMats } from '../media/textures/block-textures.js';
import { enableShadows, wk } from './instanced-blocks.js';
import { playTone } from '../audio/sound.js';

// ── INTERACTIVE BLOCKS (דלתות + חלונות) ───────────────
export const INTERACTIVE_TYPES = new Set(['door_wood','door_iron','window_glass']);
export const interactWorld = new Map();  // wk(x,y,z) → Mesh
export const animInteract  = new Set();  // wk(x,y,z) — בלוקים באנימציה

export function setInteractBlock(x, y, z, id, opts = {}) {
  x=x|0; y=y|0; z=z|0;
  const anchorKey = wk(x,y,z);
  // Remove existing block(s) — may span multiple keys
  const ex = interactWorld.get(anchorKey);
  if (ex) {
    (ex.userData.allKeys || [anchorKey]).forEach(k => { interactWorld.delete(k); animInteract.delete(k); });
    scene.remove(ex);
  }
  if (!id) return;
  const isDoor = id === 'door_wood' || id === 'door_iron';
  let root, allKeys;

  if (isDoor) {
    // ── דלת: 2×3 בלוקים, עובי ⅛ בלוק (0.125) ──
    // pivot Object3D בציר הפתיחה + לוח ילד ממורכז בתוכו
    const orientX = !!opts.orientX;
    root = new THREE.Object3D();   // pivot invisible — נושא את הסיבוב
    let geo, panelOffset;

    if (orientX) {
      // דלת דקה ב-X — פתחון לאורך +Z, pivot בפינת ציר
      geo = new THREE.BoxGeometry(0.125, 3, 2);
      root.position.set(x, y, z);
      panelOffset = new THREE.Vector3(0, 1.5, 1); // מרכז הלוח ממרכז הציר
      allKeys = [];
      for (let dy = 0; dy < 3; dy++) for (let dz = 0; dz < 2; dz++) allKeys.push(wk(x, y+dy, z+dz));
    } else {
      // דלת דקה ב-Z — פתחון לאורך +X, pivot בפינת ציר
      geo = new THREE.BoxGeometry(2, 3, 0.125);
      root.position.set(x, y, z);
      panelOffset = new THREE.Vector3(1, 1.5, 0); // מרכז הלוח ממרכז הציר
      allKeys = [];
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 2; dx++) allKeys.push(wk(x+dx, y+dy, z));
    }

    // חומרים לפי orientation: פנים גדולות = texture, קצוות = edge
    const _dm = getPixelMats(id);  // [f,f,e,e,f,f] מהcache
    const _f = _dm[0], _e = _dm[2];
    const panelMats = orientX
      ? [_f, _f, _e, _e, _e, _e]   // X-door: פנים גדולות ב-±X (idx 0,1)
      : [_e, _e, _e, _e, _f, _f];  // Z-door: פנים גדולות ב-±Z (idx 4,5)
    const panel = new THREE.Mesh(geo, panelMats);
    panel.position.copy(panelOffset);
    panel.userData = { id, isDoorPanel: true }; // לזיהוי בray-casting

    root.userData = { id, x, y, z, open: false, orientX,
                      anchorKey, allKeys, targetAngle: 0 };
    root.add(panel);

  } else {
    // ── חלון — בלוק בודד 1×1 (Mesh ישיר, ללא pivot) ──
    root = new THREE.Mesh(WIN_GEOM, getPixelMats(id));
    root.position.set(x + 0.5, y + 0.5, z + 0.5);
    allKeys = [anchorKey];
    root.userData = { id, x, y, z, open: false, orientX: false,
                      anchorKey, allKeys, targetScaleY: 1 };
  }

  enableShadows(root);
  scene.add(root);
  allKeys.forEach(k => interactWorld.set(k, root));
}

export function toggleInteractable(mesh) {
  const d = mesh.userData;
  d.open = !d.open;
  const isDoor = d.id === 'door_wood' || d.id === 'door_iron';
  if (isDoor) {
    d.targetAngle  = d.open ? Math.PI / 2 : 0;
  } else {
    d.targetScaleY = d.open ? 0.02 : 1;
  }
  animInteract.add(d.anchorKey);
  playTone(d.open ? 340 : 180, 0.12, 'square');
}

export function animateInteractBlocks() {
  animInteract.forEach(k => {
    const mesh = interactWorld.get(k);
    if (!mesh) { animInteract.delete(k); return; }
    const d = mesh.userData;
    const isDoor = d.id === 'door_wood' || d.id === 'door_iron';
    if (isDoor) {
      const diff = d.targetAngle - mesh.rotation.y;
      if (Math.abs(diff) < 0.005) { mesh.rotation.y = d.targetAngle; animInteract.delete(k); }
      else mesh.rotation.y += diff * 0.18;
    } else {
      const diff = d.targetScaleY - mesh.scale.y;
      if (Math.abs(diff) < 0.004) { mesh.scale.y = d.targetScaleY; animInteract.delete(k); }
      else {
        mesh.scale.y += diff * 0.18;
        mesh.position.y = d.y + 0.5 + (1 - mesh.scale.y) * 0.5; // שמור תחתית במקום
      }
    }
  });
}
