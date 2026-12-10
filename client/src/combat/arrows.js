import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera, scene } from '../render/scene.js';
import { hasBlock, isWaterAt, setBlock } from '../world/instanced-blocks.js';
import { INTERACTIVE_TYPES, setInteractBlock, toggleInteractable } from '../world/interactive-blocks.js';
import { EYE, PH, PW, player } from '../player/player.js';
import { locked } from '../input/pointer-lock.js';
import { hlBox, lastHit } from '../player/targeting.js';
import { playTone } from '../audio/sound.js';
import { creatures } from '../creatures/creatures.js';
import { deathParticles } from '../gods/god-powers.js';
import { WEAPON_DEFS, playerCostume } from '../player/costume.js';
import { showInfo } from '../ui/library.js';
import { addBelievers, addDivinity, addGold } from '../ui/library-cards.js';
import { queueWaterSpread } from '../world/water-flow.js';
import { wsSendBlock } from '../net/websocket.js';
import { triggerDirtySave } from '../world/persistence.js';

  // שניות לנדנוד מלא

// ── Bow shoot animation state ────────────────────────────
state.bowShootT = -1;       // -1 = idle; ≥0 = animation in progress
export const BOW_SHOOT_DUR = 0.45; // total animation duration

// ── מערכת קרב ───────────────────────────────────────────

// ── Arrow projectile system ──────────────────────────────
const activeArrows = [];

function shootArrow() {
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);

  // ── Visible arrow projectile (bigger, with trail) ──
  const arrowGroup = new THREE.Group();
  const mk = (geo, col) => new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col }));
  // Arrow shaft (thicker for visibility)
  const shaft = mk(new THREE.BoxGeometry(0.06, 0.06, 0.8), 0xD2691E);
  arrowGroup.add(shaft);
  // Arrow head (larger, pointed)
  const head = mk(new THREE.BoxGeometry(0.12, 0.12, 0.2), 0x9E9E9E);
  head.position.z = 0.48; arrowGroup.add(head);
  // Arrow tip
  const tip = mk(new THREE.BoxGeometry(0.06, 0.06, 0.1), 0x808080);
  tip.position.z = 0.6; arrowGroup.add(tip);
  // Fletching (bigger, more visible)
  const flt1 = mk(new THREE.BoxGeometry(0.16, 0.03, 0.12), 0xFF5252);
  flt1.position.z = -0.35; arrowGroup.add(flt1);
  const flt2 = mk(new THREE.BoxGeometry(0.03, 0.16, 0.12), 0xFF5252);
  flt2.position.z = -0.35; arrowGroup.add(flt2);
  // Glow trail effect
  const glow = mk(new THREE.BoxGeometry(0.04, 0.04, 0.5), 0xFFD700);
  glow.material.transparent = true; glow.material.opacity = 0.4;
  glow.position.z = -0.1; arrowGroup.add(glow);

  // Position at player eye level, slightly to the right
  const right = new THREE.Vector3();
  right.crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  arrowGroup.position.set(
    player.pos.x + right.x * 0.3,
    player.pos.y + 1.5,
    player.pos.z + right.z * 0.3
  );
  arrowGroup.lookAt(
    player.pos.x + dir.x * 10,
    player.pos.y + 1.5 + dir.y * 10,
    player.pos.z + dir.z * 10
  );
  scene.add(arrowGroup);

  const damage = playerCostume._gogWeaponDamage || 2;
  activeArrows.push({
    mesh: arrowGroup,
    vel: dir.clone().multiplyScalar(40),
    life: 3.0,
    damage: damage,
    hit: false,
    trail: glow
  });

  // ── Trigger bow shooting animation ──
  state.bowShootT = 0;

  // Sound: twang + whoosh
  playTone(800, 0.08, 'sine');
  setTimeout(() => playTone(400, 0.06, 'triangle'), 50);
}

export function updateArrows(dt) {
  for (let i = activeArrows.length - 1; i >= 0; i--) {
    const a = activeArrows[i];
    a.life -= dt;
    if (a.life <= 0 || a.hit) {
      scene.remove(a.mesh);
      activeArrows.splice(i, 1);
      continue;
    }
    // Move arrow
    a.mesh.position.x += a.vel.x * dt;
    a.mesh.position.y += a.vel.y * dt;
    a.mesh.position.z += a.vel.z * dt;
    // Gravity
    a.vel.y -= 9.8 * dt;
    // Update rotation to match velocity
    const lookTarget = a.mesh.position.clone().add(a.vel.clone().normalize());
    a.mesh.lookAt(lookTarget);
    // Fade trail glow
    if (a.trail) {
      a.trail.material.opacity = Math.max(0, a.life * 0.15);
    }

    // Check collision with creatures (larger hitbox for scaled GM monsters)
    for (const c of creatures) {
      const scale = c._gmScale || 1;
      const hitR = 1.2 * scale; // bigger hitbox for bigger monsters
      const dx = c.group.position.x - a.mesh.position.x;
      const dy = (c.group.position.y + 0.8 * scale) - a.mesh.position.y;
      const dz = c.group.position.z - a.mesh.position.z;
      if (dx*dx + dy*dy + dz*dz < hitR * hitR) {
        a.hit = true;
        attackCreatureDirectDamage(c, a.damage);
        // Impact particles
        for (let j = 0; j < 4; j++) {
          const p = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.1, 0.1),
            new THREE.MeshLambertMaterial({ color: 0xFFD700, transparent: true })
          );
          p.position.copy(a.mesh.position);
          scene.add(p);
          deathParticles.push({
            mesh: p,
            vel: new THREE.Vector3((Math.random()-0.5)*4, 2+Math.random()*3, (Math.random()-0.5)*4),
            life: 0.5
          });
        }
        break;
      }
    }
    // Check collision with ground/blocks
    const bx = Math.floor(a.mesh.position.x);
    const by = Math.floor(a.mesh.position.y);
    const bz = Math.floor(a.mesh.position.z);
    if (by < 0 || (bx >= 0 && bz >= 0 && bx < state.worldSZ && bz < state.worldSZ && getBlock(bx, by, bz))) {
      a.hit = true;
    }
  }
}

function attackCreatureDirectDamage(c, damage) {
  c.hp -= damage;
  c.group.traverse(o => {
    if (o.isMesh && o.material && o.material.color) {
      if (o._origHex == null) o._origHex = o.material.color.getHex();
      o.material.color.setHex(0xFF3333);
    }
  });
  setTimeout(() => {
    c.group.traverse(o => {
      if (o.isMesh && o.material && o.material.color && o._origHex != null) {
        o.material.color.setHex(o._origHex);
        o._origHex = null;
      }
    });
  }, 130);
  playTone(180, 0.12, 'sawtooth');
  showInfo(`🏹 ${c.def.e} HP: ${Math.max(0, c.hp)} / ${c.def.hp}`, '#FF6B6B', 1200);
  state.weaponSwingDir *= -1;
  state.weaponSwingT = 0;
  if (c.hp <= 0) killCreature(c);
}

function attackCreature(c) {
  const wDef = WEAPON_DEFS.find(d => d.id === playerCostume.weapon);
  if (!wDef) return;
  c.hp -= (playerCostume._gogWeaponDamage || wDef.damage);

  // Flash אדום קצר על כל meshes של היצור
  c.group.traverse(o => {
    if (o.isMesh && o.material && o.material.color) {
      if (o._origHex == null) o._origHex = o.material.color.getHex();
      o.material.color.setHex(0xFF3333);
    }
  });
  setTimeout(() => {
    c.group.traverse(o => {
      if (o.isMesh && o.material && o.material.color && o._origHex != null) {
        o.material.color.setHex(o._origHex);
        o._origHex = null;
      }
    });
  }, 130);

  playTone(180, 0.12, 'sawtooth');
  showInfo(`${c.def.e} HP: ${Math.max(0, c.hp)} / ${c.def.hp}`, '#FF6B6B', 1200);

  // נדנוד אלכסוני — מתחלף בין ימין→שמאל ושמאל→ימין כמו סייף
  state.weaponSwingDir *= -1;
  state.weaponSwingT = 0;

  if (c.hp <= 0) killCreature(c);
}

function killCreature(c) {
  const idx = creatures.indexOf(c);
  if (idx === -1) return;
  // Clear crosshair reference before removal
  if (state.lastHitCreature === c) { state.lastHitCreature = null; hlBox.visible = false; }
  creatures.splice(idx, 1);

  // Spawn crumble particles
  const pos = c.group.position;
  // Try to pick a colour from the creature's primary mesh
  let color = 0xE57373;
  c.group.traverse(o => {
    if (o.isMesh && o.material && o.material.color && !o.userData.isDoorPanel) {
      color = o.material.color.getHex(); // last mesh colour wins (body)
    }
  });
  for (let i = 0; i < 10; i++) {
    const sz = 0.12 + Math.random() * 0.15;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sz, sz, sz),
      new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 1 })
    );
    mesh.position.set(
      pos.x + (Math.random() - 0.5) * 0.7,
      pos.y + 0.3 + Math.random() * 0.9,
      pos.z + (Math.random() - 0.5) * 0.7
    );
    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * 5,
      2.5 + Math.random() * 4,
      (Math.random() - 0.5) * 5
    );
    scene.add(mesh);
    deathParticles.push({ mesh, vel, life: 1.4 });
  }

  scene.remove(c.group);
  playTone(90, 0.35, 'sawtooth');

  // Reward: gold coins + believers + divinity
  const goldReward = 5 + Math.floor(Math.random() * 10);
  const believersReward = 1 + Math.floor(Math.random() * 3);
  const divinityReward = 2 + Math.floor(Math.random() * 5);
  addGold(goldReward);
  addBelievers(believersReward);
  addDivinity(divinityReward);
  showInfo(`${c.def.e} ${c.def.n} הובס! 💀 +${goldReward}🪙 +${believersReward}🙏 +${divinityReward}⚡`, '#FF4444', 2500);
}

export function updateDeathParticles(dt) {
  for (let i = deathParticles.length - 1; i >= 0; i--) {
    const p = deathParticles[i];
    p.vel.y -= 12 * dt;                          // כבידה
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.rotation.x += 4 * dt;
    p.mesh.rotation.z += 3 * dt;
    p.life -= dt;
    p.mesh.material.opacity = Math.max(0, p.life / 1.4);
    if (p.life <= 0) { scene.remove(p.mesh); deathParticles.splice(i, 1); }
  }
}

document.addEventListener('mousedown', e => {
  if (e.button === 0) state.lmbDown = true;
  if (!locked) return;

  // ── קרב: קליק שמאלי + נשק ──
  if (e.button === 0 && playerCostume.weapon) {
    // קודם כל — יצור בצלב הכוונת
    if (state.lastHitCreature) {
      attackCreature(state.lastHitCreature);
      return;
    }
    // Bow weapons shoot arrows only when aiming at creatures nearby
    if (playerCostume.weapon === 'bow') {
      let hasTarget = false;
      creatures.forEach(c => {
        const dx = c.group.position.x - player.pos.x;
        const dy = c.group.position.y - (player.pos.y + EYE * 0.5);
        const dz = c.group.position.z - player.pos.z;
        if (dx*dx + dy*dy + dz*dz < 12 * 12) hasTarget = true;
      });
      if (hasTarget) {
        shootArrow();
        state.weaponSwingDir *= -1;
        state.weaponSwingT = 0;
        return;
      }
      // No creatures nearby — fall through to block breaking
    } else {
      // מכה קרבית: כל יצור בטווח 3 בלוקים, תוקפים את הקרוב ביותר
      let closest = null, minD2 = 3.5 * 3.5;
      creatures.forEach(c => {
        const dx = c.group.position.x - player.pos.x;
        const dy = c.group.position.y - (player.pos.y + EYE * 0.5);
        const dz = c.group.position.z - player.pos.z;
        const d2 = dx*dx + dy*dy + dz*dz;
        if (d2 < minD2) { minD2 = d2; closest = c; }
      });
      if (closest) { attackCreature(closest); return; }
    }
  }

  if (!lastHit) return;
  // door panels are child meshes inside a pivot Object3D → navigate to root
  const hitRoot = lastHit.object.userData.isDoorPanel ? lastHit.object.parent : lastHit.object;
  const {id: hitId, x, y, z} = hitRoot.userData;

  // ── קליק שמאלי על בלוק אינטראקטיבי → פתח/סגור; Shift → הסר ──
  // (setInteractBlock + setBlock כדי לנקות גם בלוקים ישנים מ-world)
  if (e.button === 0 && INTERACTIVE_TYPES.has(hitId)) {
    if (e.shiftKey) {
      setInteractBlock(x, y, z, null); // מסיר מ-interactWorld
      setBlock(x, y, z, null);         // מסיר בלוקים ישנים מ-world
      playTone(160, .1, 'square');
      triggerDirtySave();
    } else {
      toggleInteractable(hitRoot);
    }
    return;
  }

  if (e.button === 0) {
    // Break — Hephaestus mass break 3×3×3
    if (state.selectedGod?.id === 'hephaestus') {
      for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++) for(let dz=-1;dz<=1;dz++){
        setBlock(x+dx,y+dy,z+dz,null); wsSendBlock(x+dx,y+dy,z+dz,null);
      }
      playTone(80,0.3,'sawtooth');
    } else {
      setBlock(x,y,z,null);
      playTone(160, .1, 'square');
      wsSendBlock(x, y, z, null);
    }
    triggerDirtySave();

  } else if (e.button === 2) {
    // Place
    const n = lastHit.face.normal;
    const nx=x+Math.round(n.x), ny=y+Math.round(n.y), nz=z+Math.round(n.z);
    // Don't place inside player
    const pp = player.pos;
    const inX = nx+1 > pp.x-PW && nx < pp.x+PW;
    const inY = ny+1 > pp.y     && ny < pp.y+PH;
    const inZ = nz+1 > pp.z-PW && nz < pp.z+PW;
    if (inX && inY && inZ) return;

    // ── הנחת דלת/חלון → setInteractBlock ──
    if (INTERACTIVE_TYPES.has(state.selBlock)) {
      // כיוון לפי מבט הדמות: אם פונה בעיקר לציר X → דלת דקה ב-X, אחרת דקה ב-Z
      const orientX = Math.abs(Math.sin(player.yaw)) > Math.abs(Math.cos(player.yaw));
      setInteractBlock(nx, ny, nz, state.selBlock, { orientX });
      playTone(480, .08, 'sine');
      triggerDirtySave();
      return;
    }

    // ── בלוק מוצק שוקע דרך מים עד לקרקעית ──
    let placeY = ny;
    if (state.selBlock !== 'water') {
      while (placeY > 1 && isWaterAt(nx, placeY, nz) && !hasBlock(nx, placeY - 1, nz)) placeY--;
    }
    setBlock(nx, placeY, nz, state.selBlock);
    // ── מים שהונחו מתחילים לזרום ──
    if (state.selBlock === 'water') queueWaterSpread(nx, placeY, nz, 0);
    playTone(480, .08, 'sine');
    wsSendBlock(nx, placeY, nz, state.selBlock);
    triggerDirtySave();
  }
});

document.addEventListener('mouseup',   e => { if (e.button === 0) state.lmbDown = false; });
document.addEventListener('contextmenu', e => e.preventDefault());
