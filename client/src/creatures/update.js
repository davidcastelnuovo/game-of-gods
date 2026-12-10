/**
 * Per-frame creature update: think, move, face the way it moves, stay on the ground (or hover),
 * and pick the animation from what it is doing.
 */
import { state } from '../core/state.js';
import { CREATURE_BEHAVIOUR as B } from '../config/creatures.js';
import { creatures } from './registry.js';
import { think } from './brain.js';
import { groundUnder, walkTo } from './ground.js';
import { restHeight, hoverHeight } from './spawn.js';
import { beginDeath, updateDying, updateFlash } from './damage.js';

function move(c, dt) {
  const p = c.group.position;
  const nx = p.x + c.vx * dt, nz = p.z + c.vz * dt;
  const inWorld = nx > 0 && nx < state.worldSZ && nz > 0 && nz < state.worldSZ;
  if (c.def.move === 'ground') {
    // Walkers step up one block at most; a wall turns them round.
    const floor = inWorld ? walkTo(p.y, nx, nz) : null;
    if (floor === null) { c.vx = c.vz = 0; c.stateTimer = 0; return 0; }
    p.set(nx, floor, nz);
  } else {
    if (inWorld) { p.x = nx; p.z = nz; }
    // Flyers and swimmers ease toward their hover height.
    p.y += (restHeight(c.def, groundUnder(p.x, p.y - hoverHeight(c.def), p.z)) - p.y) * Math.min(1, dt * 2);
  }

  const speed = Math.hypot(c.vx, c.vz);
  if (speed > 0.05) {
    const target = Math.atan2(c.vx, c.vz);
    const diff = ((target - c.group.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    c.group.rotation.y += diff * Math.min(1, B.turnRate * dt);
  }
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
