import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { gameClouds } from '../render/sky.js';
import { hasBlock, isWaterAt } from '../world/instanced-blocks.js';
import { player, wrapX, wrapZ } from '../player/player.js';
import { playTone } from '../audio/sound.js';
import { creatures, spawnCreature } from '../creatures/creatures.js';
import { deathParticles } from '../gods/god-powers.js';

     // מבני אלמוגים זמניים

// ── SPLASH EFFECT ─────────────────────────────────────
// Spawns a ring of small blue cubes that shoot upward from the impact point
// and fall back down. Particles reuse the deathParticles pipeline so they're
// automatically updated and removed by updateDeathParticles().
export function spawnWaterSplash(x, y, z, intensity) {
  intensity = intensity || 1;
  const count = 10 + Math.floor(intensity * 8);
  const palette = [0x64B5F6, 0x42A5F5, 0x90CAF9, 0xBBDEFB, 0xFFFFFF];
  for (let i = 0; i < count; i++) {
    const sz = 0.08 + Math.random() * 0.12;
    const color = palette[Math.floor(Math.random() * palette.length)];
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sz, sz, sz),
      new THREE.MeshLambertMaterial({
        color, transparent: true, opacity: 0.9,
      })
    );
    // Spawn in a small ring around the splash point
    const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    const rad = 0.25 + Math.random() * 0.35;
    mesh.position.set(
      x + Math.cos(ang) * rad,
      y + 0.05 + Math.random() * 0.15,
      z + Math.sin(ang) * rad
    );
    // Mostly upward with outward spread; scaled by intensity
    const vel = new THREE.Vector3(
      Math.cos(ang) * (1.2 + Math.random() * 1.6) * intensity,
      2.5 + Math.random() * 2.5 * intensity,
      Math.sin(ang) * (1.2 + Math.random() * 1.6) * intensity
    );
    scene.add(mesh);
    deathParticles.push({ mesh, vel, life: 0.9 });
  }
  // Splash sound — quick broadband burst
  playTone(180 + Math.random() * 60, 0.08, 'triangle');
  playTone(420 + Math.random() * 80, 0.10, 'sine');
}

function _buildCoral() {
  const g = new THREE.Group();
  const cols = [0xFF4444, 0xFF8800, 0xFF44AA, 0xFFAA00, 0x44FFCC, 0xFF6688, 0xAA44FF];
  const col  = cols[Math.floor(Math.random() * cols.length)];
  const mk   = (geo) => new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col }));
  const type = Math.floor(Math.random() * 3);
  if (type === 0) {
    // אלמוג ענפים
    const trunk = mk(new THREE.BoxGeometry(0.10, 0.45, 0.10)); trunk.position.y = 0.22; g.add(trunk);
    for (let b = 0; b < 4; b++) {
      const br = mk(new THREE.BoxGeometry(0.06, 0.22, 0.06));
      br.position.set((Math.random()-0.5)*0.28, 0.28+b*0.06, (Math.random()-0.5)*0.28);
      br.rotation.z = (Math.random()-0.5)*0.9; br.rotation.x = (Math.random()-0.5)*0.6;
      g.add(br);
    }
  } else if (type === 1) {
    // אלמוג מאוורר (שני ענפים רחבים)
    const base = mk(new THREE.BoxGeometry(0.09, 0.14, 0.09)); base.position.y = 0.07; g.add(base);
    [[-0.2, 0.28, 0.5], [0.2, 0.28, -0.5], [0.0, 0.38, 0.0]].forEach(([rx, ry, rz]) => {
      const fan = mk(new THREE.BoxGeometry(0.04, 0.32, 0.04));
      fan.position.y = ry; fan.rotation.z = rx * 1.2; fan.rotation.x = rz * 0.4;
      g.add(fan);
    });
  } else {
    // אלמוג כדורי / ראשוני
    const col2 = cols[Math.floor(Math.random() * cols.length)];
    const base = mk(new THREE.BoxGeometry(0.42, 0.28, 0.42)); base.position.y = 0.14; g.add(base);
    for (let b = 0; b < 6; b++) {
      const bump = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.16),
        new THREE.MeshLambertMaterial({ color: col2 }));
      bump.position.set((Math.random()-0.5)*0.28, 0.30, (Math.random()-0.5)*0.28);
      g.add(bump);
    }
  }
  return g;
}

function _spawnUnderwaterLife() {
  const px = player.pos.x, py = player.pos.y|0, pz = player.pos.z;
  // דגים ודולפין סביב השחקן
  const toSpawn = [
    'fish','fish','fish','fish','fish','fish','fish',
    'dolphin','mermaid'
  ];
  toSpawn.forEach((id, i) => {
    const angle = (i / toSpawn.length) * Math.PI * 2;
    const dist  = 3 + Math.random() * 7;
    const pos   = { x: wrapX(px + Math.cos(angle) * dist), z: wrapZ(pz + Math.sin(angle) * dist) };
    const c = spawnCreature(id, pos, true);
    if (c) { c.group.userData.autoSpawned = true; state._uwFish.push(c); }
  });
  // אלמוגים על קרקעית הים
  for (let i = 0; i < 14; i++) {
    const cx = wrapX((px + (Math.random()-0.5)*18)|0);
    const cz = wrapZ((pz + (Math.random()-0.5)*18)|0);
    let fy = py - 1;
    while (fy > 0 && !hasBlock(cx, fy, cz)) fy--;
    if (!isWaterAt(cx, fy+1, cz)) continue;
    const coral = _buildCoral();
    coral.position.set(cx + 0.5, fy + 1, cz + 0.5);
    scene.add(coral);
    state._uwCorals.push(coral);
  }
}

function _despawnUnderwaterLife() {
  state._uwFish.forEach(c => {
    const idx = creatures.indexOf(c);
    if (idx !== -1) creatures.splice(idx, 1);
    scene.remove(c.group);
  });
  state._uwFish = [];
  state._uwCorals.forEach(c => scene.remove(c));
  state._uwCorals = [];
}

export function _enterUnderwater() {
  document.getElementById('underwaterOverlay').style.display = 'block';
  // Brighter, clearer blue so the player still sees the world around them
  if (scene.background) scene.background.setHex(0x1a6aa8);
  scene.fog.color.setHex(0x1a6aa8);
  if (state.skyDome) state.skyDome.visible = false;
  if (state.sunSphere) state.sunSphere.visible = false;
  if (state.moonSphere) state.moonSphere.visible = false;
  gameClouds.forEach(c => { c.visible = false; });
  // Looser fog → much more visibility underwater
  scene.fog.near = 6;
  scene.fog.far  = 40;
  _spawnUnderwaterLife();
}

export function _exitUnderwater() {
  document.getElementById('underwaterOverlay').style.display = 'none';
  if (scene.background) scene.background.setHex(0x87CEEB);
  scene.fog.color.setHex(0x87CEEB);
  if (state.skyDome) state.skyDome.visible = true;
  if (state.sunSphere) state.sunSphere.visible = true;
  if (state.moonSphere) state.moonSphere.visible = true;
  gameClouds.forEach(c => { c.visible = true; });
  // Restore invisible default horizon (no fog)
  scene.fog.near = 9000;
  scene.fog.far  = 10000;
  _despawnUnderwaterLife();
}
