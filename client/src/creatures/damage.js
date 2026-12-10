/**
 * Hurting and killing creatures: flash, hit animation, death animation, then removal.
 * Every damage source (weapons, arrows, god powers, game modes) goes through here.
 */
import { scene } from '../render/scene.js';
import { CREATURE_BEHAVIOUR as B } from '../config/creatures.js';
import { creatures, dyingCreatures } from './registry.js';
import { groundY } from './ground.js';
import { flee } from './brain.js';

/** Play a one-shot animation ('attack', 'hit'); the creature returns to moving when it ends. */
export function playCreatureAnim(c, name) {
  c.model.player.play(name, { restart: true });
  c.oneShot = name;
}

/** Tint the whole creature for a moment. */
export function flashCreature(c, color = 0xff3333) {
  if (!c.flash) c.flash = c.model.materials.map((m) => m.emissive.getHex());
  c.model.materials.forEach((m) => m.emissive.setHex(color));
  c.flashT = B.hitFlashSeconds;
}

/** Called every frame: return a flash to the original glow. */
export function updateFlash(c, dt) {
  if (!c.flash || (c.flashT -= dt) > 0) return;
  c.model.materials.forEach((m, i) => m.emissive.setHex(c.flash[i]));
  c.flash = null;
}

/** Hit reaction: flash, hit animation, and animals run off (monsters keep fighting). */
export function hurtCreature(c, color) {
  if (c.dying) return;
  flashCreature(c, color);
  if (c.hp > 0) {
    playCreatureAnim(c, 'hit');
    if (!c._isGMMonster) flee(c);
  }
}

/** Start the death: leave the live list, play 'die', remove the body afterwards. */
export function beginDeath(c) {
  if (c.dying) return;
  c.dying = true;
  c.fallV = 0;
  c.corpseT = 0;
  const i = creatures.indexOf(c);
  if (i !== -1) creatures.splice(i, 1);
  dyingCreatures.push(c);
  c.model.player.play('die', { fadeSeconds: 0.08 });
}

/** Animate dying creatures: flyers drop to the ground, then the body sinks away. */
export function updateDying(dt) {
  for (let i = dyingCreatures.length - 1; i >= 0; i--) {
    const c = dyingCreatures[i];
    const p = c.group.position;
    c.model.player.update(dt);
    updateFlash(c, dt);
    const floor = groundY(p.x, p.z, p.y + 1);
    if (p.y > floor) { c.fallV += 18 * dt; p.y = Math.max(floor, p.y - c.fallV * dt); }
    if (!c.model.player.finished) continue;
    c.corpseT += dt;
    if (c.corpseT > B.corpseSeconds) p.y -= (dt / B.sinkSeconds) * c.def.scale;
    if (c.corpseT > B.corpseSeconds + B.sinkSeconds) {
      scene.remove(c.group);
      dyingCreatures.splice(i, 1);
    }
  }
}
