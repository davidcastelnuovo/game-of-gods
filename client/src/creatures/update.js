/**
 * Per-frame creature update: think, move, face the way it moves, stay on the ground (or hover),
 * and pick the animation from what it is doing.
 */
import { state } from '../core/state.js';
import { CREATURE_BEHAVIOUR as B } from '../config/creatures.js';
import { creatures } from './registry.js';
import { think } from './brain.js';
import { groundY } from './ground.js';
import { restHeight } from './spawn.js';
import { beginDeath, updateDying, updateFlash } from './damage.js';

function move(c, dt) {
  const p = c.group.position;
  const nx = p.x + c.vx * dt, nz = p.z + c.vz * dt;
  if (nx > 0 && nx < state.worldSZ) p.x = nx;
  if (nz > 0 && nz < state.worldSZ) p.z = nz;

  const speed = Math.hypot(c.vx, c.vz);
  if (speed > 0.05) {
    const target = Math.atan2(c.vx, c.vz);
    const diff = ((target - c.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    c.group.rotation.y += diff * Math.min(1, B.turnRate * dt);
  }
  // Ground creatures follow the terrain; flyers and swimmers ease toward their hover height.
  const rest = restHeight(c.def, groundY(p.x, p.z));
  if (c.def.move === 'ground') p.y = rest;
  else p.y += (rest - p.y) * Math.min(1, dt * 2);
  return speed;
}

function animate(c, speed, dt) {
  const player = c.model.player;
  if (c.oneShot && !player.finished) return player.update(dt);
  c.oneShot = null;
  player.play(speed < 0.15 ? 'idle' : speed < c.def.runAt ? 'walk' : 'run');
  player.update(dt);
}

export function updateCreatures(dt) {
  for (let i = creatures.length - 1; i >= 0; i--) {
    const c = creatures[i];
    if (c.hp <= 0) { beginDeath(c); continue; }
    think(c, dt);
    animate(c, move(c, dt), dt);
    updateFlash(c, dt);
  }
  updateDying(dt);
}
