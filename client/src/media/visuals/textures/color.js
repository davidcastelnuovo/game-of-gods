/**
 * Small colour helpers shared by all painters. Colours are 0xRRGGBB numbers.
 */

export const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];

export const hex = ([r, g, b]) =>
  ((Math.round(r) & 255) << 16) | ((Math.round(g) & 255) << 8) | (Math.round(b) & 255);

export function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return hex(A.map((v, i) => v + (B[i] - v) * t));
}

/** Multiply brightness: f < 1 darkens, f > 1 lightens. */
export function shade(c, f) {
  return hex(rgb(c).map((v) => Math.max(0, Math.min(255, v * f))));
}

/** Pick from a ramp by a value in [0, 1]. */
export function fromRamp(ramp, t) {
  const i = Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)));
  return ramp[i];
}

/** Find the two keyframes around `t` and the blend factor between them. */
function locate(keys, t) {
  if (t <= keys[0].t) return [keys[0], keys[0], 0];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) return [keys[i - 1], keys[i], (t - keys[i - 1].t) / (keys[i].t - keys[i - 1].t)];
  }
  const last = keys[keys.length - 1];
  return [last, last, 0];
}

/** Colour field of keyframes `[{t, ...}]` at `t`. */
export function sampleKeyColor(keys, t, field) {
  const [a, b, k] = locate(keys, t);
  return mix(a[field], b[field], k);
}

/** Numeric field of keyframes `[{t, ...}]` at `t`. */
export function sampleKeyNumber(keys, t, field) {
  const [a, b, k] = locate(keys, t);
  return a[field] + (b[field] - a[field]) * k;
}
