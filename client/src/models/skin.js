/**
 * Pixel textures and materials for Blockbench models.
 * One texel = one model pixel on every face, so a big cube and a small cube show the same pixel size.
 * Textures and geometries are shared; materials are made per model so one creature can flash alone.
 */
import * as THREE from 'three';
import { paintTexture } from '../media/visuals/textures/surface.js';
import { fbm, hash2 } from '../media/visuals/textures/noise.js';
import { shade, mix } from '../media/visuals/textures/color.js';
import { MODEL_STYLE } from '../media/models/style.js';

const T = MODEL_STYLE.texturePx;
const FACE_INDEX = 5; // BoxGeometry face order: +x, -x, +y, -y, +z, -z (north = front)

const geoCache = new Map();
/** Box geometry in pixels whose UVs repeat once per T pixels. The front face starts at 0 so a face texture fits it. */
export function pixelBox(w, h, d, seed = 0) {
  const key = `${w},${h},${d},${seed % 13}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const faceDims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const off = ((seed % 13) * 5) / T;
  for (let f = 0; f < 6; f++) {
    const [fu, fv] = faceDims[f];
    const o = f === FACE_INDEX ? 0 : off;
    for (let v = f * 4; v < f * 4 + 4; v++) uv.setXY(v, uv.getX(v) * (fu / T) + o, uv.getY(v) * (fv / T) + o * 0.7);
  }
  uv.needsUpdate = true;
  geoCache.set(key, geo);
  return geo;
}

const texCache = new Map();
function cached(key, make) {
  if (!texCache.has(key)) texCache.set(key, make());
  return texCache.get(key);
}

/** Fur / scale / feather texture: the base colour with soft noise and a few darker flecks. */
function coatTexture(color, pattern = 'fur') {
  return cached(`${pattern}:${color}`, () => paintTexture(T, (s) => s.each((x, y) => {
    const n = fbm(x, y, T, { cells: pattern === 'scales' ? 8 : 4, octaves: 3, seed: color & 255 });
    let c = shade(color, 1 - MODEL_STYLE.noise / 2 + MODEL_STYLE.noise * n);
    if (pattern === 'scales' && (x + (y >> 1) * 2) % 4 === 0 && y % 2 === 0) c = shade(c, 0.82);
    if (pattern === 'feathers' && y % 4 === 3) c = shade(c, 0.85);
    if (hash2(x, y, color) > 0.94) c = shade(c, 0.86);
    return c;
  })));
}

/** Face drawn on the front of a head cube, sized to that face so pixels line up. */
const FACES = {
  eyes(s, w, h, { eye, skin }) {
    const ey = Math.max(1, Math.round(h * 0.35)), gap = Math.max(1, Math.round(w * 0.18));
    const ew = w >= 8 ? 2 : 1;
    for (const ex of [gap, w - gap - ew]) {
      for (let i = 0; i < ew; i++) { s.set(ex + i, ey, 0xffffff); s.set(ex + i, ey + 1, eye); }
    }
    for (let x = 1; x < w - 1; x++) s.set(x, h - 2, shade(skin, 0.8)); // mouth / snout shadow
  },
  cyclops(s, w, h, { eye }) {
    const cx = (w >> 1) - 1, cy = Math.round(h * 0.3);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s.set(cx + x, cy + y, 0xffffff);
    s.set(cx + 1, cy + 1, eye);
  },
  bird(s, w, h, { eye }) {
    const ey = Math.round(h * 0.3);
    s.set(0, ey, eye); s.set(w - 1, ey, eye);
  },
  glow(s, w, h, { eye }) {
    const ey = Math.round(h * 0.35), gap = Math.max(1, Math.round(w * 0.2));
    for (const ex of [gap, w - gap - 2]) { s.set(ex, ey, eye); s.set(ex + 1, ey, eye); }
  },
};

function faceTexture(kind, fw, fh, skin, eye) {
  const w = Math.max(2, Math.round(fw)), h = Math.max(2, Math.round(fh));
  return cached(`face:${kind}:${w}x${h}:${skin}:${eye}`, () => {
    const size = Math.max(w, h);
    const tex = paintTexture(size, (s) => {
      s.each((x, y) => shade(skin, 0.95 + 0.1 * hash2(x, y, skin)));
      FACES[kind](s, w, h, { eye, skin });
    });
    // The front face's UVs run 0..w/T and 0..h/T; map them onto the top-left w × h pixels.
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.NearestFilter;
    tex.repeat.set(T / size, T / size);
    tex.offset.set(0, 1 - h / size);
    return tex;
  });
}

/**
 * Materials for one model instance.
 * @param {object} skin      { boneName: colour | { color, pattern, face, eye, emissive } }
 * @param {Map<string,string>} parents  bone → parent bone
 * @param {Map<string,number[]>} heads  bone → [w, h] of its first cube (for faces)
 */
export function createSkinner(skin, parents, heads) {
  const materials = [];
  const byKey = new Map();

  const specFor = (name) => {
    for (let n = name; n; n = parents.get(n)) {
      const spec = skin[n] ?? skin[n.replace(/_[a-z0-9]+$/, '')] ?? skin[n.replace(/_\d+(_tip)?$/, '')];
      if (spec !== undefined) return typeof spec === 'number' ? { color: spec } : spec;
    }
    return { color: 0x888888 };
  };

  const material = (key, make) => {
    if (!byKey.has(key)) { const m = make(); materials.push(m); byKey.set(key, m); }
    return byKey.get(key);
  };

  const coatMaterial = (spec) => material(`${spec.color}:${spec.pattern}:${spec.emissive}`, () => new THREE.MeshLambertMaterial({
    map: coatTexture(spec.color, spec.pattern),
    emissive: new THREE.Color(spec.emissive ? mix(spec.color, 0x000000, 0.4) : 0x000000),
  }));

  function materialFor(name) {
    const spec = specFor(name);
    const out = { material: coatMaterial(spec) };
    // A face belongs only to the bone that names it, never to its children.
    const own = skin[name];
    if (own && own.face && heads.has(name)) {
      const [w, h] = heads.get(name);
      out.faceMaterial = material(`face:${name}`, () => new THREE.MeshLambertMaterial({
        map: faceTexture(own.face, w, h, spec.color, own.eye ?? 0x111111),
        emissive: new THREE.Color(own.face === 'glow' ? 0x220000 : 0x000000),
      }));
    }
    return out;
  }

  return { materialFor, materials };
}
