/**
 * Greek kaiki: a small wooden fishing boat built from voxel slices,
 * white hull with blue / yellow / red stripes, a mast with a lateen sail and two oars.
 * Named parts (hull, sail, oarL, oarR) are what animations/boat-anim.js moves.
 */
import * as THREE from 'three';
import { BOAT } from '../palette.js';

const matCache = new Map();
const mat = (hex, opts = {}) => {
  const key = hex + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshLambertMaterial({ color: hex, ...opts }));
  return matCache.get(key);
};
const WALL = 0.08;
const box = (w, h, d, hex) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(hex));

/** Half-width of the hull at position u ∈ [-1 (stern), 1 (bow)]. */
const beam = (u, width) => (width / 2) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 2.2 : 3.5)));

/** Stripe colour for a hull row counted from the gunwale down. */
const stripe = (row) => [BOAT.stripeTop, BOAT.stripeMid, BOAT.hull, BOAT.hull, BOAT.stripeLow][row] ?? BOAT.stripeLow;

function buildHull({ length, width, rows, rowH, slices }) {
  const hull = new THREE.Group();
  hull.name = 'hull';
  const sliceL = length / slices;
  for (let i = 0; i < slices; i++) {
    const u = ((i + 0.5) / slices) * 2 - 1;
    const sheer = 0.12 * u * u + (u > 0 ? 0.18 * u * u : 0);     // bow rises
    for (let r = 0; r < rows; r++) {
      const taper = 1 - r * 0.16;
      const w = beam(u, width) * 2 * taper;
      if (w < 0.08) continue;
      const y = sheer - r * rowH;
      if (r === rows - 1 || w < 0.3) {
        // keel row and the narrow ends are solid
        const slab = box(sliceL + 0.01, rowH, w, stripe(r));
        slab.position.set(u * length / 2, y, 0);
        hull.add(slab);
        continue;
      }
      for (const side of [-1, 1]) {
        const plank = box(sliceL + 0.01, rowH, WALL, stripe(r));
        plank.position.set(u * length / 2, y, side * (w / 2 - WALL / 2));
        hull.add(plank);
      }
    }
  }
  const deck = box(length * 0.6, 0.06, width * 0.55, BOAT.deck);
  deck.name = 'deck';
  deck.position.y = -rowH * 2.5;
  hull.add(deck);
  return hull;
}

function buildEyes(length, width) {
  const eyes = new THREE.Group();
  for (const side of [-1, 1]) {
    const eye = box(0.18, 0.12, 0.02, BOAT.eye);
    eye.position.set(length * 0.38, 0.05, side * (beam(0.76, width) + 0.01));
    eyes.add(eye);
  }
  return eyes;
}

function buildSail(height) {
  // Lateen-style triangle on a yard; segmented so it can billow.
  const geo = new THREE.BufferGeometry();
  const cols = 6, rowsN = 6, pos = [], idx = [];
  for (let j = 0; j <= rowsN; j++) {
    for (let i = 0; i <= cols; i++) {
      const v = j / rowsN, uu = (i / cols) * (1 - v);
      pos.push(uu * height * 0.9, v * height, 0);
    }
  }
  for (let j = 0; j < rowsN; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.userData.rest = Float32Array.from(pos);
  const sail = new THREE.Mesh(geo, mat(BOAT.sail, { side: THREE.DoubleSide }));
  sail.name = 'sail';
  return sail;
}

function buildOar(length) {
  const oar = new THREE.Group();
  const shaft = box(0.06, 0.06, length, BOAT.mast);
  shaft.position.z = length / 2;
  const blade = box(0.04, 0.22, 0.4, BOAT.deck);
  blade.position.z = length - 0.2;
  oar.add(shaft, blade);
  return oar;
}

/**
 * @returns {THREE.Group} boat with userData.seat (where a character sits) and userData.parts.
 */
export function createBoat({ length = 5, width = 1.8, sail = true } = {}) {
  const boat = new THREE.Group();
  boat.name = 'kaiki';
  boat.rotation.order = 'YXZ';   // yaw first, then roll/pitch in the boat's own frame
  const rowH = 0.16;
  const hull = buildHull({ length, width, rows: 5, rowH, slices: 20 });
  boat.add(hull, buildEyes(length, width));

  const parts = { hull };
  if (sail) {
    const mastH = 3.4;
    const mast = box(0.1, mastH, 0.1, BOAT.mast);
    mast.position.set(length * 0.12, mastH / 2 - 0.1, 0);
    const sailMesh = buildSail(mastH - 0.4);
    sailMesh.position.set(length * 0.12 + 0.06, 0.25, 0);
    boat.add(mast, sailMesh);
    parts.mast = mast;
    parts.sail = sailMesh;
  }
  for (const side of [-1, 1]) {
    const oar = buildOar(1.9);
    oar.name = side < 0 ? 'oarL' : 'oarR';
    oar.position.set(-length * 0.08, 0.12, side * width * 0.42);
    oar.rotation.y = side < 0 ? Math.PI : 0;
    boat.add(oar);
    parts[oar.name] = oar;
  }

  boat.userData.parts = parts;
  // Where a body's feet go when seated on the thwart (hips land on the gunwale line).
  boat.userData.seat = new THREE.Vector3(-length * 0.15, -rowH * 2.5 - 0.45, 0);
  boat.userData.waterline = rowH * 2.2;  // gunwale height above the water surface
  boat.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return boat;
}
