/**
 * The wave field, defined once and used twice: in JS (boats float on it)
 * and in GLSL (the sea surface moves with it). Edit WAVES and both stay in sync.
 */

import { SEA_SURFACE } from '../../../../../shared/config/world.mjs';

/** Calm sea height, shared with the world generator so beaches meet the water. */
export const SEA_LEVEL = SEA_SURFACE;

/** Directional sine waves: direction (x, z), wavelength, amplitude, speed. */
export const WAVES = [
  { dir: [1.0, 0.3],  length: 18, amp: 0.16, speed: 1.1 },
  { dir: [-0.4, 1.0], length: 11, amp: 0.09, speed: 1.6 },
  { dir: [0.7, -0.7], length: 6,  amp: 0.05, speed: 2.3 },
  { dir: [0.2, 1.0],  length: 3.5, amp: 0.025, speed: 3.1 },
];

const norm = ([x, z]) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
const PREPARED = WAVES.map((w) => ({ ...w, d: norm(w.dir), k: (Math.PI * 2) / w.length }));

/** Water height (world y) at (x, z) and time t in seconds. */
export function waveHeight(x, z, t) {
  let h = 0;
  for (const w of PREPARED) h += w.amp * Math.sin((w.d[0] * x + w.d[1] * z) * w.k + t * w.speed);
  return SEA_LEVEL + h;
}

/** Surface slope at (x, z): [dh/dx, dh/dz], used to tilt floating objects. */
export function waveSlope(x, z, t) {
  let sx = 0, sz = 0;
  for (const w of PREPARED) {
    const c = w.amp * w.k * Math.cos((w.d[0] * x + w.d[1] * z) * w.k + t * w.speed);
    sx += c * w.d[0];
    sz += c * w.d[1];
  }
  return [sx, sz];
}

const f = (n) => n.toFixed(5);

/** GLSL `float waveOffset(vec2 p, float t)` and `vec2 waveSlope(vec2 p, float t)` built from WAVES. */
export const WAVES_GLSL = `
float waveOffset(vec2 p, float t) {
  float h = 0.0;
${PREPARED.map((w) => `  h += ${f(w.amp)} * sin(dot(vec2(${f(w.d[0])}, ${f(w.d[1])}), p) * ${f(w.k)} + t * ${f(w.speed)});`).join('\n')}
  return h;
}
vec2 waveSlope(vec2 p, float t) {
  vec2 s = vec2(0.0);
${PREPARED.map((w) => `  s += vec2(${f(w.d[0])}, ${f(w.d[1])}) * ${f(w.amp * w.k)} * cos(dot(vec2(${f(w.d[0])}, ${f(w.d[1])}), p) * ${f(w.k)} + t * ${f(w.speed)});`).join('\n')}
  return s;
}
`;
