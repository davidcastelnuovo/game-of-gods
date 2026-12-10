import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { enableShadows, hasBlock, wk } from '../world/instanced-blocks.js';
import { interactWorld } from '../world/interactive-blocks.js';
import { deathParticles } from '../gods/god-powers.js';
import { gmMonsters } from './monsters.js';

// ── Villager system ──────────────────────────────────────────
export const villagers = [];
const VILLAGER_COLORS = [0xDEB887, 0xD2691E, 0xF4A460, 0xFFDEAD, 0xCD853F, 0xA0522D];
state._villageData = null; // stores house/market/well positions for AI

export function _initVillageData(cx, cz) {
  const by = 7;
  state._villageData = {
    cx, cz, baseY: by,
    houses: [
      { x: cx-7, z: cz-7 }, { x: cx+5, z: cz-7 },
      { x: cx-7, z: cz+5 }, { x: cx+5, z: cz+5 },
      { x: cx-8, z: cz-1 }, { x: cx+6, z: cz-1 },
      { x: cx-2, z: cz-9 }, { x: cx-2, z: cz+7 },
    ].map(h => ({
      // door is at hx+2, by+1, hz (front wall)
      doorX: h.x + 2.5, doorZ: h.z - 0.5,
      insideX: h.x + 2.5, insideZ: h.z + 2.5,
      ...h
    })),
    market: [
      { x: cx + 3.5, z: cz - 4.5 },
      { x: cx + 3.5, z: cz - 0.5 },
      { x: cx + 3.5, z: cz + 3.5 },
    ],
    well: { x: cx + 0.5, z: cz + 0.5 },
    // walkable paths (cross pattern + around houses)
    isWalkable: (wx, wz) => {
      const dx = wx - cx, dz = wz - cz;
      // village radius
      if (Math.abs(dx) > 13 || Math.abs(dz) > 13) return false;
      return true;
    }
  };
}

// ── Ground height that stays on village base level (y=7) ──
function _villagerGroundY(wx, wz) {
  const bx = Math.floor(wx), bz = Math.floor(wz);
  const baseY = state._villageData ? state._villageData.baseY : 7;
  // Only walk on ground level (baseY) or one above (doorstep)
  // Never climb higher than baseY+1 to avoid rooftops
  for (let y = baseY + 1; y >= baseY; y--) {
    if (hasBlock(bx, y, bz)) return y + 1;
  }
  // fallback: just use base terrain
  for (let y = baseY; y >= 0; y--) {
    if (hasBlock(bx, y, bz)) return y + 1;
  }
  return baseY + 1;
}

// ── Check if position is blocked (wall/solid above ground) ──
function _villagerBlocked(wx, wz) {
  const bx = Math.floor(wx), bz = Math.floor(wz);
  const baseY = state._villageData ? state._villageData.baseY : 7;
  // Check if there's a solid block at walking height (head/body level)
  if (hasBlock(bx, baseY + 1, bz) || hasBlock(bx, baseY + 2, bz)) {
    // Allow doors (check if it's an interactive door block)
    const k1 = wk(bx, baseY + 1, bz), k2 = wk(bx, baseY + 2, bz);
    const ib1 = interactWorld.get(k1), ib2 = interactWorld.get(k2);
    if (ib1 || ib2) return false; // doors are passable
    return true;
  }
  return false;
}

export function spawnVillager(x, y, z) {
  const group = new THREE.Group();
  const skinColor = VILLAGER_COLORS[Math.floor(Math.random() * VILLAGER_COLORS.length)];

  // ── Cyclades villager types ──
  const typeRoll = Math.random();
  let role, clothColor, hatColor, accessory;
  if (typeRoll < 0.4) {
    role = 'fisherman';
    clothColor = 0x1A6BB5; // blue shirt
    hatColor   = 0x8A9BAE; // grey cap
    accessory  = 'rod';
  } else if (typeRoll < 0.7) {
    role = 'monk';
    clothColor = 0x2A2A2A; // black robe
    hatColor   = 0x1A1A1A;
    accessory  = 'cross';
  } else {
    role = 'merchant';
    clothColor = 0xC4714A; // terracotta robe
    hatColor   = 0xF5F0E8; // white hat
    accessory  = 'basket';
  }

  // Body
  const bodyMat = new THREE.MeshLambertMaterial({ color: clothColor });
  bodyMat._origColor = clothColor;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.35), bodyMat);
  body.position.y = 0.65;
  group.add(body);

  // Head
  const headMat = new THREE.MeshLambertMaterial({ color: skinColor });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), headMat);
  head.position.y = 1.2;
  group.add(head);

  // Hat (type-specific)
  const hatMat = new THREE.MeshLambertMaterial({ color: hatColor });
  if (role === 'fisherman') {
    // Flat cap
    const hat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.38), hatMat);
    hat.position.y = 1.42;
    group.add(hat);
  } else if (role === 'monk') {
    // Tall hood
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.28, 0.37), hatMat);
    hood.position.y = 1.48;
    group.add(hood);
  } else {
    // Wide-brim merchant hat
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.48), hatMat);
    brim.position.y = 1.40;
    group.add(brim);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.18, 0.30), hatMat);
    crown.position.y = 1.52;
    group.add(crown);
  }

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat);
  eyeL.position.set(-0.08, 1.25, 0.18);
  group.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  group.add(eyeR);

  // Arms
  const armMat = new THREE.MeshLambertMaterial({ color: clothColor });
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.18), armMat);
  armL.position.set(-0.35, 0.6, 0);
  group.add(armL);
  const armR = armL.clone();
  armR.position.x = 0.35;
  group.add(armR);

  // Legs
  const legColor = role === 'monk' ? 0x1A1A1A : 0x3C280D;
  const legMat = new THREE.MeshLambertMaterial({ color: legColor });
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.2), legMat);
  legL.position.set(-0.12, 0.15, 0);
  group.add(legL);
  const legR = legL.clone();
  legR.position.x = 0.12;
  group.add(legR);

  // Accessory
  if (accessory === 'rod') {
    // Fishing rod: thin stick in right hand
    const rod = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.8, 0.04),
      new THREE.MeshLambertMaterial({ color: 0x8B6914 })
    );
    rod.position.set(0.42, 0.8, 0.1);
    rod.rotation.z = -0.3;
    group.add(rod);
  } else if (accessory === 'cross') {
    // Cross pendant
    const crossV = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.18, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xE8E0D5 })
    );
    crossV.position.set(0, 0.72, 0.18);
    group.add(crossV);
    const crossH = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.04, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xE8E0D5 })
    );
    crossH.position.set(0, 0.78, 0.18);
    group.add(crossH);
  } else if (accessory === 'basket') {
    // Basket on arm
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.18, 0.22),
      new THREE.MeshLambertMaterial({ color: 0xD4A017 })
    );
    basket.position.set(-0.38, 0.55, 0.1);
    group.add(basket);
  }

  // Exclamation mark for when in danger (hidden by default)
  const excl = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.2, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xff0000 })
  );
  excl.position.set(0, 1.75, 0);
  excl.visible = false;
  excl.name = 'exclMark';
  group.add(excl);

  group.position.set(x + 0.5, y, z + 0.5);
  enableShadows(group, { cast: false });
  scene.add(group);

  // Assign random home house
  const houseIdx = Math.floor(Math.random() * 8);

  const v = {
    group, baseY: y,
    vx: 0, vz: 0,
    state: 'idle', stateTimer: 2 + Math.random() * 3,
    alive: true, hp: 5,
    legL, legR, armL, armR, body,
    homeHouse: houseIdx, role,
    targetX: null, targetZ: null, // current navigation target
    speed: 1.0 + Math.random() * 0.5,
    fleeTimer: 0, // time remaining in flee state
    fleeFromX: 0, fleeFromZ: 0,
    savedByGod: false, // set when god kills monster threatening them
    gratitudeTimer: 0,
  };
  villagers.push(v);
  return v;
}

function _pickVillagerTarget(v) {
  if (!state._villageData) return;
  const vd = state._villageData;
  const r = Math.random();

  if (v.role === 'trader') {
    // Traders go between market stalls
    if (r < 0.5) {
      const stall = vd.market[Math.floor(Math.random() * vd.market.length)];
      v.targetX = stall.x; v.targetZ = stall.z;
    } else if (r < 0.8) {
      // Go to well
      v.targetX = vd.well.x + (Math.random()-0.5)*2;
      v.targetZ = vd.well.z + (Math.random()-0.5)*2;
    } else {
      // Go home
      const home = vd.houses[v.homeHouse % vd.houses.length];
      v.targetX = home.doorX; v.targetZ = home.doorZ;
    }
  } else if (v.role === 'farmer') {
    // Farmers wander near fields or go home
    if (r < 0.4) {
      // Walk near wheat fields area
      v.targetX = vd.cx + 10 + (Math.random()-0.5)*8;
      v.targetZ = vd.cz + 20 + (Math.random()-0.5)*8;
    } else if (r < 0.7) {
      // Go to well
      v.targetX = vd.well.x + (Math.random()-0.5)*3;
      v.targetZ = vd.well.z + (Math.random()-0.5)*3;
    } else {
      const home = vd.houses[v.homeHouse % vd.houses.length];
      v.targetX = home.doorX; v.targetZ = home.doorZ;
    }
  } else if (v.role === 'guard') {
    // Guards patrol the village perimeter
    const angle = Math.random() * Math.PI * 2;
    const patrolR = 8 + Math.random() * 4;
    v.targetX = vd.cx + Math.cos(angle) * patrolR;
    v.targetZ = vd.cz + Math.sin(angle) * patrolR;
  } else {
    // Workers visit houses, well, market
    if (r < 0.3) {
      const home = vd.houses[Math.floor(Math.random() * vd.houses.length)];
      v.targetX = home.doorX; v.targetZ = home.doorZ;
    } else if (r < 0.6) {
      v.targetX = vd.well.x + (Math.random()-0.5)*3;
      v.targetZ = vd.well.z + (Math.random()-0.5)*3;
    } else {
      const stall = vd.market[Math.floor(Math.random() * vd.market.length)];
      v.targetX = stall.x + (Math.random()-0.5)*2;
      v.targetZ = stall.z + (Math.random()-0.5)*2;
    }
  }
}

function _nearestMonsterDist(vx, vz) {
  let minD = Infinity;
  let mx = 0, mz = 0;
  gmMonsters.forEach(m => {
    if (m.hp <= 0) return;
    const dx = m.group.position.x - vx;
    const dz = m.group.position.z - vz;
    const d = Math.sqrt(dx*dx + dz*dz);
    if (d < minD) { minD = d; mx = m.group.position.x; mz = m.group.position.z; }
  });
  return { dist: minD, mx, mz };
}

export function updateVillagers(dt) {
  villagers.forEach(v => {
    if (!v.alive) return;

    const px = v.group.position.x, pz = v.group.position.z;

    // ── Check for nearby monsters → flee ──
    if (gmMonsters.length > 0) {
      const { dist: monsterDist, mx, mz } = _nearestMonsterDist(px, pz);
      if (monsterDist < 10) {
        // Panic! Flee away from monster
        v.state = 'flee';
        v.fleeTimer = 1.5 + Math.random();
        v.fleeFromX = mx; v.fleeFromZ = mz;
        // Show exclamation
        const excl = v.group.getObjectByName('exclMark');
        if (excl) excl.visible = true;

        // Flee direction: away from monster
        const fdx = px - mx, fdz = pz - mz;
        const fd = Math.sqrt(fdx*fdx + fdz*fdz) || 1;
        v.vx = (fdx / fd) * v.speed * 2.5;
        v.vz = (fdz / fd) * v.speed * 2.5;

        // If very close, try to hide inside nearest house
        if (monsterDist < 5 && state._villageData) {
          let nearestHouse = null, nearDist = Infinity;
          state._villageData.houses.forEach(h => {
            const hd = Math.sqrt((h.insideX - px)**2 + (h.insideZ - pz)**2);
            if (hd < nearDist) { nearDist = hd; nearestHouse = h; }
          });
          if (nearestHouse) {
            v.targetX = nearestHouse.doorX;
            v.targetZ = nearestHouse.doorZ;
          }
        }
      } else {
        // No danger nearby
        const excl = v.group.getObjectByName('exclMark');
        if (excl) excl.visible = false;
        if (v.state === 'flee') {
          v.fleeTimer -= dt;
          if (v.fleeTimer <= 0) {
            v.state = 'idle';
            v.stateTimer = 1;
          }
        }
      }
    }

    // ── Gratitude animation (bob after being saved) ──
    if (v.gratitudeTimer > 0) {
      v.gratitudeTimer -= dt;
      v.group.position.y += Math.sin(performance.now() * 0.01) * 0.01;
    }

    // ── Normal state machine (when not fleeing) ──
    if (v.state !== 'flee') {
      v.stateTimer -= dt;
      if (v.stateTimer <= 0) {
        const r = Math.random();
        if (r < 0.4) {
          v.state = 'walk_to';
          v.stateTimer = 4 + Math.random() * 6;
          _pickVillagerTarget(v);
        } else if (r < 0.7) {
          v.state = 'idle';
          v.stateTimer = 3 + Math.random() * 5;
          v.vx = 0; v.vz = 0;
        } else {
          // Go home
          v.state = 'walk_to';
          v.stateTimer = 3 + Math.random() * 3;
          if (state._villageData) {
            const home = state._villageData.houses[v.homeHouse % state._villageData.houses.length];
            v.targetX = home.doorX; v.targetZ = home.doorZ;
          }
        }
      }
    }

    // ── Movement ──
    const isMoving = v.state === 'walk_to' || v.state === 'flee';
    if (isMoving) {
      let moveSpeed = v.state === 'flee' ? v.speed * 2.5 : v.speed;

      if (v.state === 'walk_to' && v.targetX !== null) {
        const dx = v.targetX - px, dz = v.targetZ - pz;
        const d = Math.sqrt(dx*dx + dz*dz);
        if (d < 0.5) {
          // Arrived at target
          v.state = 'idle';
          v.stateTimer = 2 + Math.random() * 4;
          v.vx = 0; v.vz = 0;
          v.targetX = null; v.targetZ = null;
        } else {
          v.vx = (dx / d) * moveSpeed;
          v.vz = (dz / d) * moveSpeed;
        }
      }

      let nx = px + v.vx * dt;
      let nz = pz + v.vz * dt;

      // Collision check — avoid walls
      if (_villagerBlocked(nx, nz)) {
        // Try to slide along walls
        if (!_villagerBlocked(nx, pz)) { nz = pz; }
        else if (!_villagerBlocked(px, nz)) { nx = px; }
        else { nx = px; nz = pz; v.vx *= -0.5; v.vz *= -0.5; }
      }

      // Keep within village bounds
      const mid = state.worldSZ / 2;
      nx = Math.max(mid - 18, Math.min(mid + 18, nx));
      nz = Math.max(mid - 18, Math.min(mid + 18, nz));

      v.group.position.x = nx;
      v.group.position.z = nz;

      // Face direction
      if (Math.abs(v.vx) > 0.1 || Math.abs(v.vz) > 0.1) {
        const targetYaw = Math.atan2(v.vx, v.vz);
        // Smooth rotation
        let diff = targetYaw - v.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        v.group.rotation.y += diff * Math.min(1, dt * 8);
      }

      // Leg + arm animation
      const t = performance.now() * 0.007;
      const amp = v.state === 'flee' ? 0.7 : 0.5;
      v.legL.rotation.x = Math.sin(t) * amp;
      v.legR.rotation.x = -Math.sin(t) * amp;
      v.armL.rotation.x = -Math.sin(t) * amp * 0.6;
      v.armR.rotation.x = Math.sin(t) * amp * 0.6;
    } else {
      v.legL.rotation.x = 0;
      v.legR.rotation.x = 0;
      v.armL.rotation.x = 0;
      v.armR.rotation.x = 0;
    }

    // ── Stay on ground level only (never climb roofs) ──
    v.group.position.y = _villagerGroundY(v.group.position.x, v.group.position.z);
  });
}

export function killVillager(v) {
  v.alive = false;
  scene.remove(v.group);
  // Particles
  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.15, 0.15),
      new THREE.MeshLambertMaterial({ color: 0xff4444, transparent: true })
    );
    mesh.position.copy(v.group.position);
    mesh.position.y += 0.5;
    scene.add(mesh);
    deathParticles.push({
      mesh,
      vel: new THREE.Vector3((Math.random()-0.5)*4, 3+Math.random()*3, (Math.random()-0.5)*4),
      life: 1.0
    });
  }
}
