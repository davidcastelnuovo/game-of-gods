/**
 * What a creature wants to do: wander, stand still, or flee after being hit.
 * Sets c.vx / c.vz; game modes may set them too (monsters chasing villagers).
 */
import { CREATURE_BEHAVIOUR as B } from '../config/creatures.js';
import { player } from '../player/player.js';

const between = ([a, b]) => a + Math.random() * (b - a);

/** Head back toward home (a creature living on Olympus must not walk off the edge). */
function strayed(c) {
  if (!c.home) return false;
  const dx = c.home.x - c.group.position.x, dz = c.home.z - c.group.position.z;
  const d = Math.hypot(dx, dz);
  if (d < c.home.r) return false;
  c.state = 'wander'; c.stateTimer = 1.5;
  c.vx = (dx / d) * c.def.speed; c.vz = (dz / d) * c.def.speed;
  return true;
}

export function think(c, dt) {
  c.stateTimer -= dt;
  if (c.state !== 'flee' && strayed(c)) return;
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
  const speed = c.home ? c.def.speed : B.fleeSpeed;   // homebodies only step away
  c.vx = (dx / d) * speed; c.vz = (dz / d) * speed;
}
