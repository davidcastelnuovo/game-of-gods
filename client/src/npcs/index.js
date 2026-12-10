/**
 * Characters who live in the world and talk instead of fight (the gods on Olympus).
 * They share the creatures' models, animations and ground rules, but never flee or die:
 * they stroll near home, turn to face you when you come close, and say their line.
 */
import { scene } from '../render/scene.js';
import { enableShadows } from '../world/instanced-blocks.js';
import { createModel } from '../models/index.js';
import { player } from '../player/player.js';
import { showInfo } from '../ui/info.js';
import { groundY, walkTo } from '../creatures/ground.js';
import { NPC_BEHAVIOUR as B } from '../config/god-npcs.js';

export const npcs = [];

const between = ([a, b]) => a + Math.random() * (b - a);

/**
 * @param {{ name, emoji, color, line, model, skin, hide }} def
 * @param {{ x, y, z, home }} at  y = the floor they stand on, home = how far they stroll
 */
export function spawnNpc(def, { x, y, z, home }) {
  const model = createModel(def.model, { skin: def.skin, rigs: B.rigs, scale: B.scale, hide: def.hide });
  enableShadows(model.object, { cast: false });
  model.object.position.set(x, groundY(x, z, y), z);
  model.object.rotation.y = Math.random() * Math.PI * 2;
  scene.add(model.object);
  const npc = { def, model, home: { x, z, r: home }, vx: 0, vz: 0, timer: between(B.idleSeconds), greetedAt: -Infinity };
  npcs.push(npc);
  return npc;
}

export function clearNpcs() {
  npcs.forEach((n) => scene.remove(n.model.object));
  npcs.length = 0;
}

/** Wander a little, always drifting back toward home. */
function stroll(n, dt) {
  if ((n.timer -= dt) > 0) return;
  const p = n.model.object.position;
  if (Math.random() < B.wanderChance) {
    const a = Math.random() * Math.PI * 2;
    const tx = n.home.x + Math.cos(a) * n.home.r * Math.random(), tz = n.home.z + Math.sin(a) * n.home.r * Math.random();
    const d = Math.hypot(tx - p.x, tz - p.z) || 1;
    n.vx = ((tx - p.x) / d) * B.walkSpeed; n.vz = ((tz - p.z) / d) * B.walkSpeed;
    n.timer = Math.min(between(B.walkSeconds), d / B.walkSpeed);
  } else {
    n.vx = n.vz = 0;
    n.timer = between(B.idleSeconds);
  }
}

function turnToward(obj, angle, dt) {
  const diff = ((angle - obj.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  obj.rotation.y += diff * Math.min(1, B.turnRate * dt);
}

/** Close enough: stop, look at the player and (now and then) speak. */
function greet(n, now, dt) {
  const p = n.model.object.position;
  const dx = player.pos.x - p.x, dz = player.pos.z - p.z, dy = player.pos.y - p.y;
  if (dx * dx + dz * dz > B.greetDistance ** 2 || Math.abs(dy) > 4) return false;
  n.vx = n.vz = 0;
  turnToward(n.model.object, Math.atan2(dx, dz), dt);
  if (now - n.greetedAt > B.greetCooldown) {
    n.greetedAt = now;
    showInfo(`${n.def.emoji} ${n.def.name}: ${n.def.line}`, n.def.color, 4000);
  }
  return true;
}

export function updateNpcs(dt) {
  const now = performance.now() / 1000;
  for (const n of npcs) {
    const obj = n.model.object, p = obj.position;
    if (!greet(n, now, dt)) stroll(n, dt);
    if (n.vx || n.vz) {
      const floor = walkTo(p.y, p.x + n.vx * dt, p.z + n.vz * dt);
      if (floor === null) { n.vx = n.vz = 0; n.timer = 0; }       // a wall: pick another way
      else { p.set(p.x + n.vx * dt, floor, p.z + n.vz * dt); turnToward(obj, Math.atan2(n.vx, n.vz), dt); }
    }
    n.model.player.play(n.vx || n.vz ? 'walk' : 'idle');
    n.model.player.update(dt);
  }
}
