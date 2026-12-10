import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { hasBlock } from '../world/instanced-blocks.js';
import { player } from '../player/player.js';
import { playTone } from '../audio/sound.js';
import { CREATURE_DEFS, spawnCreature } from '../creatures/creatures.js';
import { deathParticles } from '../gods/god-powers.js';
import { showInfo } from '../ui/library.js';
import { damagePlayer } from '../ui/library-cards.js';
import { killVillager, villagers } from './villagers.js';

// ── Monster system for game mode ─────────────────────────────
export const gmMonsters = [];
export const acidProjectiles = []; // hydra acid spit

export function spawnGMMonster(type, x, z) {
  const def = CREATURE_DEFS.find(d => d.id === type);
  if (!def) return;
  const c = spawnCreature(type, new THREE.Vector3(x, 10, z), true);
  if (c) {
    // Scale monsters 5x larger in game mode — imposing and terrifying
    const monsterScale = 5.0;
    c.group.scale.set(monsterScale, monsterScale, monsterScale);
    c._gmScale = monsterScale;
    c._isGMMonster = true;
    c._gmTarget = null;
    c._gmAttackTimer = 0;
    c._gmSpitTimer = 0; // for hydra acid
    c._gmTargetVillager = null;
    c._gmChaseTimer = 0;
    c.maxHp = c.hp;  // save max HP for Hades power
    c.stunned = 0;   // seconds remaining stunned
    c.charmed = 0;   // seconds remaining charmed (fight for player)
    c.berserk = 0;   // seconds remaining berserk (attack each other)
    gmMonsters.push(c);
  }
  return c;
}

// ── Hydra acid spit projectile ──
export function _spawnAcidSpit(fx, fy, fz, tx, ty, tz) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.3),
    new THREE.MeshLambertMaterial({ color: 0x00ff00, transparent: true, opacity: 0.8 })
  );
  mesh.position.set(fx, fy, fz);
  scene.add(mesh);

  // Trail particles
  const trail = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.15, 0.15),
    new THREE.MeshBasicMaterial({ color: 0x88ff00, transparent: true, opacity: 0.5 })
  );
  trail.position.copy(mesh.position);
  scene.add(trail);

  const dx = tx - fx, dy = ty - fy, dz = tz - fz;
  const d = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1;
  const speed = 12;

  acidProjectiles.push({
    mesh, trail,
    vx: (dx/d) * speed, vy: (dy/d) * speed + 3, vz: (dz/d) * speed,
    life: 3.0, damage: 2
  });

  playTone(150, 0.15, 'sawtooth');
}

export function _updateAcidProjectiles(dt) {
  for (let i = acidProjectiles.length - 1; i >= 0; i--) {
    const a = acidProjectiles[i];
    a.life -= dt;
    a.mesh.position.x += a.vx * dt;
    a.mesh.position.y += a.vy * dt;
    a.mesh.position.z += a.vz * dt;
    a.vy -= 8 * dt; // gravity

    // Update trail
    a.trail.position.lerp(a.mesh.position, 0.3);
    a.trail.material.opacity = Math.max(0, a.life * 0.3);

    // Rotation for visual effect
    a.mesh.rotation.x += dt * 5;
    a.mesh.rotation.z += dt * 3;

    if (a.life <= 0) {
      scene.remove(a.mesh); scene.remove(a.trail);
      acidProjectiles.splice(i, 1);
      continue;
    }

    // Check hit on ground (splat)
    const gx = Math.floor(a.mesh.position.x), gz = Math.floor(a.mesh.position.z);
    const gy = Math.floor(a.mesh.position.y);
    if (gy >= 0 && hasBlock(gx, gy, gz)) {
      // Acid splash damage to nearby villagers
      villagers.forEach(v => {
        if (!v.alive) return;
        const vd = Math.sqrt(
          (v.group.position.x - a.mesh.position.x)**2 +
          (v.group.position.z - a.mesh.position.z)**2
        );
        if (vd < 2.5) {
          v.hp -= a.damage;
          v.body.material.color.setHex(0x00ff00); // flash green (acid)
          setTimeout(() => { if (v.alive) v.body.material.color.setHex(v.body.material._origColor || 0x888888); }, 300);
          if (v.hp <= 0) {
            killVillager(v);
            showInfo('☠️ כפרי נפגע מחומצת הידרה!', '#00ff00', 2500);
            state.gmState.power -= 5;
          }
        }
      });

      // Hit player?
      const pd = Math.sqrt(
        (player.pos.x - a.mesh.position.x)**2 +
        (player.pos.z - a.mesh.position.z)**2
      );
      if (pd < 2.0) {
        damagePlayer(8);
        showInfo('🤢 נפגעת מחומצה!', '#00ff00', 1500);
      }

      // Spawn green splat particles
      for (let j = 0; j < 4; j++) {
        const p = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.1, 0.1),
          new THREE.MeshLambertMaterial({ color: 0x00ff00, transparent: true })
        );
        p.position.copy(a.mesh.position);
        scene.add(p);
        deathParticles.push({
          mesh: p,
          vel: new THREE.Vector3((Math.random()-0.5)*3, 2+Math.random()*2, (Math.random()-0.5)*3),
          life: 0.8
        });
      }

      scene.remove(a.mesh); scene.remove(a.trail);
      acidProjectiles.splice(i, 1);
    }
  }
}
