import { CREATURE_DEFS } from '../config/creatures.js';
import { scene } from '../render/scene.js';
import { enableShadows } from '../world/instanced-blocks.js';
import { player } from '../player/player.js';
import { playTone } from '../audio/sound.js';
import { showInfo } from '../ui/info.js';
import { creatures } from './registry.js';
import { buildCreatureModel } from './body.js';
import { groundY } from './ground.js';

/** Height a creature rests at above the ground under it. */
export const restHeight = (def, ground) => ground + (def.move === 'ground' ? 0 : def.floatH || 0);

/**
 * Add a creature to the world.
 * @param {string} defId
 * @param {{x:number,z:number}|null} atPos  exact spot (placing with F); null = near the player
 * @param {boolean} silent  no sound / message
 */
export function spawnCreature(defId, atPos = null, silent = false) {
  const def = CREATURE_DEFS.find((d) => d.id === defId);
  if (!def) return;

  const model = buildCreatureModel(def);
  const group = model.object;
  // Receive-only: many small meshes per creature would dominate the shadow pass.
  enableShadows(group, { cast: false });

  const x = atPos ? atPos.x : player.pos.x + (Math.random() - 0.5) * 10;
  const z = atPos ? atPos.z : player.pos.z + (Math.random() - 0.5) * 10;
  const baseY = restHeight(def, groundY(x, z));
  group.position.set(x, baseY, z);
  group.rotation.y = Math.random() * Math.PI * 2;
  scene.add(group);

  const c = {
    group, def, model,
    hp: def.hp || 3,
    vx: 0, vz: 0,
    baseY,
    phase: Math.random() * Math.PI * 2,
    state: 'idle',
    stateTimer: Math.random() * 2,
  };
  creatures.push(c);
  // Raycasts land on meshes; this leads them back to the creature.
  group.traverse((o) => { if (o.isMesh) o.userData.creatureRef = c; });
  if (!silent) { playTone(550, 0.15, 'sine'); showInfo(`${def.e} ${def.n} נוסף לעולם!`); }
  return c;
}
