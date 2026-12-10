/**
 * One animation player for every Blockbench model.
 * play('walk') starts the clip of that name in every rig the model uses and cross-fades from the last one.
 * Clips write offsets on top of each bone's rest pose, using Blockbench's Bedrock axis rules.
 */
import { clipTime, sampleClip } from './anim-clips.js';
import { toEuler, toPosition } from './geometry.js';
import { MODEL_STYLE } from '../media/models/style.js';

const ZERO = [0, 0, 0], ONE = [1, 1, 1];
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/**
 * @param {Map<string, THREE.Object3D>} bones
 * @param {Map<string, object>[]} rigClips  one clip map per rig, in override order
 */
export function createAnimPlayer(bones, rigClips) {
  const rest = new Map();
  for (const [name, b] of bones) rest.set(name, { p: b.position.clone(), r: b.rotation.clone(), s: b.scale.clone() });

  let current = null;   // { name, time }
  let previous = null;  // { name, time, weight } fading out
  let fade = 0, fadeLen = 0;

  const clipsNamed = (name) => rigClips.map((m) => m.get(name)).filter(Boolean);

  /** Merge all rigs' poses for one animation name at its play time. */
  function pose(state) {
    const out = {};
    for (const clip of clipsNamed(state.name)) {
      const p = sampleClip(clip, clipTime(clip, state.time));
      for (const bone in p) out[bone] = { ...out[bone], ...p[bone] };
    }
    return out;
  }

  function apply(a, b, k) {
    for (const [name, bone] of bones) {
      const ra = a[name] || {}, rb = b ? b[name] || {} : null;
      const rot = rb ? lerp3(ra.rotation || ZERO, rb.rotation || ZERO, k) : ra.rotation || ZERO;
      const pos = rb ? lerp3(ra.position || ZERO, rb.position || ZERO, k) : ra.position || ZERO;
      const scl = rb ? lerp3(ra.scale || ONE, rb.scale || ONE, k) : ra.scale || ONE;
      const r0 = rest.get(name);
      const e = toEuler(rot), q = toPosition(pos);
      bone.rotation.set(r0.r.x + e[0], r0.r.y + e[1], r0.r.z + e[2]);
      bone.position.set(r0.p.x + q[0], r0.p.y + q[1], r0.p.z + q[2]);
      bone.scale.set(r0.s.x * scl[0], r0.s.y * scl[1], r0.s.z * scl[2]);
    }
  }

  return {
    /** Start an animation by name; does nothing if it is already playing (unless restart). */
    play(name, { restart = false, fadeSeconds = MODEL_STYLE.fadeSeconds } = {}) {
      if (!clipsNamed(name).length) return;
      if (current && current.name === name && !restart) return;
      previous = current;
      current = { name, time: 0 };
      fade = fadeLen = previous ? fadeSeconds : 0;
    },
    get name() { return current?.name; },
    /** True when a clip that does not loop has reached its end. */
    get finished() {
      if (!current) return true;
      return clipsNamed(current.name).every((c) => c.loop !== true && current.time >= c.length);
    },
    update(dt) {
      if (!current) return;
      current.time += dt;
      if (previous) previous.time += dt;
      fade = Math.max(0, fade - dt);
      if (previous && fade > 0) apply(pose(previous), pose(current), 1 - fade / fadeLen);
      else { previous = null; apply(pose(current), null, 0); }
    },
  };
}
