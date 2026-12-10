/**
 * Bedrock animation.json → clips the player can sample.
 * Supports what Blockbench writes for keyframed animations: constant arrays, time → value maps,
 * and { pre, post } keyframes (linear). Molang expressions are read as 0.
 */
const num = (v) => (typeof v === 'number' ? v : Number.parseFloat(v) || 0);
const vec = (v) => (Array.isArray(v) ? v.map(num) : [num(v), num(v), num(v)]);

function parseChannel(raw) {
  if (Array.isArray(raw) || typeof raw !== 'object') return [{ t: 0, v: vec(raw) }];
  return Object.entries(raw)
    .map(([t, k]) => ({ t: Number.parseFloat(t), v: vec(k && !Array.isArray(k) && typeof k === 'object' ? (k.post ?? k.pre) : k) }))
    .sort((a, b) => a.t - b.t);
}

function sampleChannel(keys, t) {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i];
    if (t <= b.t) {
      const a = keys[i - 1], k = (t - a.t) / (b.t - a.t || 1);
      return [a.v[0] + (b.v[0] - a.v[0]) * k, a.v[1] + (b.v[1] - a.v[1]) * k, a.v[2] + (b.v[2] - a.v[2]) * k];
    }
  }
  return keys[keys.length - 1].v;
}

/**
 * @returns {Map<string, Clip>} animation short name ('walk') → clip
 * Clip: { name, length, loop: true | false | 'hold', bones: { bone: { rotation?, position?, scale? } } }
 */
export function parseAnimationFile(file) {
  const clips = new Map();
  for (const [fullName, a] of Object.entries(file.animations || {})) {
    const name = fullName.split('.').pop();
    const bones = {};
    for (const [bone, channels] of Object.entries(a.bones || {})) {
      bones[bone] = {};
      for (const ch of ['rotation', 'position', 'scale']) if (channels[ch] !== undefined) bones[bone][ch] = parseChannel(channels[ch]);
    }
    const loop = a.loop === true ? true : a.loop === 'hold_on_last_frame' ? 'hold' : false;
    clips.set(name, { name, length: a.animation_length || 1, loop, bones });
  }
  return clips;
}

/** Local time inside a clip for a play time. */
export function clipTime(clip, time) {
  return clip.loop === true ? time % clip.length : Math.min(time, clip.length);
}

/** { bone: { rotation:[x,y,z], position, scale } } at clip time t. */
export function sampleClip(clip, t) {
  const out = {};
  for (const [bone, chans] of Object.entries(clip.bones)) {
    out[bone] = {};
    for (const ch in chans) out[bone][ch] = sampleChannel(chans[ch], t);
  }
  return out;
}
