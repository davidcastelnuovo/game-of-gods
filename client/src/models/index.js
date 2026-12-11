/**
 * createModel: a Blockbench model, skinned and ready to animate.
 *
 *   const m = createModel('creatures/pig', { skin, rigs: ['quadruped'], scale: 0.7 });
 *   scene.add(m.object); m.player.play('walk'); // each frame: m.player.update(dt)
 */
import * as THREE from 'three';
import { getGeometry, getAnimationFile } from './library.js';
import { buildGeometry } from './geometry.js';
import { createSkinner } from './skin.js';
import { parseAnimationFile } from './anim-clips.js';
import { createAnimPlayer } from './anim-player.js';

const PIXELS_PER_BLOCK = 16;
const clipCache = new Map();
const rigClips = (rig) => {
  if (!clipCache.has(rig)) clipCache.set(rig, parseAnimationFile(getAnimationFile(rig)));
  return clipCache.get(rig);
};

/**
 * @param {string} key   'creatures/pig' → media/models/creatures/pig.geo.json
 * @param {{ skin: object, rigs: string[], scale?: number, hide?: string[] }} opts  hide: bones left out (optional gear)
 * @returns {{ object: THREE.Group, bones: Map, player, materials: THREE.Material[] }}
 */
export function createModel(key, { skin, rigs, scale = 1, hide = [] }) {
  const geo = getGeometry(key);
  const descBones = geo['minecraft:geometry'][0].bones;
  const parents = new Map(descBones.filter((b) => b.parent).map((b) => [b.name, b.parent]));
  const heads = new Map(descBones.filter((b) => b.cubes?.length).map((b) => [b.name, b.cubes[0].size.slice(0, 2)]));
  const skinner = createSkinner(skin, parents, heads);
  const { root, bones } = buildGeometry(geo, skinner.materialFor);
  for (const name of hide) if (bones.has(name)) bones.get(name).visible = false;

  // Blockbench entities face north (-Z); the game's forward is +Z.
  const object = new THREE.Group();
  root.rotation.y = Math.PI;
  root.scale.setScalar(scale / PIXELS_PER_BLOCK);
  object.add(root);

  const player = createAnimPlayer(bones, rigs.map(rigClips));
  player.play('idle');
  return { object, bones, player, materials: skinner.materials };
}

export { modelKeys } from './library.js';
