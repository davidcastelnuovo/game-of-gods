/**
 * What a creature wants to do: wander, stand still, or flee after being hit.
 * Sets c.vx / c.vz; game modes may set them too (monsters chasing villagers).
 */
import { CREATURE_BEHAVIOUR as B } from '../config/creatures.js';
import { player } from '../player/player.js';

const between = ([a, b]) => a + Math.random() * (b - a);

export function think(c, dt) {
  c.stateTimer -= dt;
  if (c.stateTimer > 0) return;
  if (Math.random() < B.wanderChance) {
    const a = Math.random() * Math.PI * 2, s = c.def.speed * (0.6 + Math.random() * 0.6);
    c.state = 'wander'; c.stateTimer = between(B.wanderSeconds);
    c.vx = Math.sin(a) * s; c.vz = Math.cos(a) * s;
  } else {
    c.state = 'idle'; c.stateTimer = between(B.idleSeconds);
    c.vx = 0; c.vz = 0;
  }
}

/** Run away from the player for a few seconds. */
export function flee(c) {
  const dx = c.group.position.x - player.pos.x, dz = c.group.position.z - player.pos.z;
  const d = Math.hypot(dx, dz) || 1;
  c.state = 'flee'; c.stateTimer = B.fleeSeconds;
  c.vx = (dx / d) * B.fleeSpeed; c.vz = (dz / d) * B.fleeSpeed;
}
