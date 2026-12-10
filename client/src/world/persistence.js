import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { animBlocks, world } from './world-store.js';
import { imeshByID, setBlock } from './instanced-blocks.js';
import { INTERACTIVE_TYPES, animInteract, interactWorld, setInteractBlock } from './interactive-blocks.js';
import { CREATURE_DEFS, creatures, spawnCreature } from '../creatures/creatures.js';
import { showInfo } from '../ui/library.js';
import { farTiles } from '../render/culling.js';
import { api } from '../net/api.js';
import { villagers } from '../game-mode/villagers.js';
import { acidProjectiles, gmMonsters } from '../game-mode/monsters.js';

// ── World load / save ──────────────────────────────────
function serializeWorld() {
  const blocks = [];
  // world values are now plain info objects {id,x,y,z,instanceId}
  world.forEach(info => {
    blocks.push({ x: info.x, y: info.y, z: info.z, id: info.id });
  });
  // שמור דלתות וחלונות (interactWorld) — רק ה-anchor של כל דלת, עם כיוון
  const savedAnchors = new Set();
  interactWorld.forEach(root => {
    const d = root.userData;
    if (!d.anchorKey || savedAnchors.has(d.anchorKey)) return; // מנע כפילויות
    savedAnchors.add(d.anchorKey);
    const entry = { x: d.x, y: d.y, z: d.z, id: d.id };
    if (d.id === 'door_wood' || d.id === 'door_iron') entry.orientX = !!d.orientX;
    blocks.push(entry);
  });
  return blocks;
}

export function loadWorldBlocks(blocks) {
  // Small worlds: synchronous fast-path; large worlds: async with progress bar
  if (blocks.length < 4000) { _loadWorldSync(blocks); return Promise.resolve(); }
  return _loadWorldAsync(blocks);
}

export function _clearWorld() {
  // Reset every InstancedMesh: drop count to 0 and clear slot-to-key registry.
  // We keep the imeshes themselves so capacity doesn't have to re-grow from scratch.
  for (const id in imeshByID) {
    const im = imeshByID[id];
    im.count = 0;
    im.userData.slotKey.length = 0;
    im.userData.slotKey.length = im.userData.capacity;
    im.instanceMatrix.needsUpdate = true;
  }
  world.clear();
  animBlocks.clear();
  creatures.forEach(c => scene.remove(c.group));
  creatures.length = 0;
  interactWorld.forEach(m => scene.remove(m));
  interactWorld.clear();
  animInteract.clear();
  // Clear LOD tiles (they use creative-mode terrain, wrong for game mode)
  farTiles.forEach(m => scene.remove(m));
  farTiles.clear();
  // Clear game mode entities
  if (typeof villagers !== 'undefined') {
    villagers.forEach(v => scene.remove(v.group));
    villagers.length = 0;
  }
  if (typeof gmMonsters !== 'undefined') gmMonsters.length = 0;
  if (typeof acidProjectiles !== 'undefined') {
    acidProjectiles.forEach(a => { scene.remove(a.mesh); scene.remove(a.trail); });
    acidProjectiles.length = 0;
  }
}

function _spawnCreatureBlocks(creatureSpawns) {
  creatureSpawns.forEach(b => {
    const ctype = b.id.split(':')[1];
    if (CREATURE_DEFS.find(d => d.id === ctype)) {
      spawnCreature(ctype); // builds full 3D body
    }
  });
}

function _loadWorldSync(blocks) {
  _clearWorld();
  const creatureSpawns = [];
  blocks.forEach(b => {
    if (b.id && b.id.startsWith('creature:')) creatureSpawns.push(b);
    else if (INTERACTIVE_TYPES.has(b.id)) setInteractBlock(b.x, b.y, b.z, b.id, { orientX: !!b.orientX });
    else setBlock(b.x, b.y, b.z, b.id);
  });
  _spawnCreatureBlocks(creatureSpawns);
}

function _loadWorldAsync(blocks) {
  return new Promise(resolve => {
    _clearWorld();
    const overlayMsg  = document.getElementById('overlayMsg');
    const loadBar     = document.getElementById('loadBar');
    const loadBarFill = document.getElementById('loadBarFill');
    document.getElementById('overlay').style.display = 'flex';
    loadBar.style.display = 'block';

    const regular = [], creatures = [];
    blocks.forEach(b =>
      (b.id && b.id.startsWith('creature:') ? creatures : regular).push(b));

    const BATCH = 300, total = regular.length;
    let i = 0;
    function step() {
      const end = Math.min(i + BATCH, total);
      for (; i < end; i++) {
        const b = regular[i];
        if (INTERACTIVE_TYPES.has(b.id)) setInteractBlock(b.x, b.y, b.z, b.id, { orientX: !!b.orientX });
        else setBlock(b.x, b.y, b.z, b.id);
      }
      const pct = Math.round(i / total * 100);
      loadBarFill.style.width = pct + '%';
      if (overlayMsg) overlayMsg.textContent = `טוען... ${pct}%`;
      if (i < total) { requestAnimationFrame(step); return; }
      _spawnCreatureBlocks(creatures);
      loadBar.style.display = 'none';
      if (overlayMsg) overlayMsg.textContent = 'לחץ בכל מקום כדי להתחיל לשחק';
      resolve();
    }
    requestAnimationFrame(step);
  });
}


function spawnCreatureAt(emoji, x, y, z) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.font = '80px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(1.2, 1.2, 1.2);
  sprite.position.set(x + 0.5, y + 0.6, z + 0.5);
  sprite.userData.creature = true;
  scene.add(sprite);
}

export async function saveWorldNow(silent) {
  if (!state.currentWorld || !state.isOwner) return;
  // לא לשמור באמצע טעינת עולם: serializeWorld היה מחזיר עולם חלקי ומוחק את השאר
  if (document.getElementById('loadBar')?.style.display === 'block') return;
  try {
    await api('PUT', `/api/worlds/${state.currentWorld.id}/save`, { blocks: serializeWorld() });
    const sb = document.getElementById('saveBtn');
    if (sb) sb.textContent = '💾 שמור';
    if (!silent) showInfo('💾 נשמר!', '#56c936', 1500);
  } catch (e) {
    showInfo('❌ שגיאה בשמירה: ' + e.message, '#f77', 3000);
  }
}

// Debounced save — called after every user block change.
// Waits 5 s of inactivity then saves silently.
export function triggerDirtySave() {
  if (!state.isOwner) return;
  const sb = document.getElementById('saveBtn');
  if (sb && sb.style.display !== 'none') sb.textContent = '💾 שמור •';
  if (state.dirtySaveTimer) clearTimeout(state.dirtySaveTimer);
  state.dirtySaveTimer = setTimeout(() => {
    state.dirtySaveTimer = null;
    saveWorldNow(true); // silent — no toast, just saves
  }, 5000);
}

export function startAutoSave() {
  if (state.autoSaveTimer) clearInterval(state.autoSaveTimer);
  state.autoSaveTimer = setInterval(() => saveWorldNow(true), 15000); // every 15 s (silent)
}
