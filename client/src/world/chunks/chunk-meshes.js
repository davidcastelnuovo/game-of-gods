import { scene } from '../../render/scene.js';
import { world, wk } from '../world-store.js';
import { buildChunkMeshes } from './face-builder.js';

// ── CHUNKED WORLD MESHES ──────────────────────────────
// The world is drawn in CHUNK×CHUNK columns. Each chunk is one opaque mesh and
// one translucent mesh (water, glass) holding only the faces you can see, so
// the GPU skips buried faces and three.js frustum-culls whole chunks.
// setBlock marks chunks dirty; flushChunks() rebuilds them (once per frame).

export const CHUNK = 32;
const chunks = new Map();   // "cx|cz" → { cx, cz, blocks: Map<worldKey, info>, solid, translucent }
const dirty  = new Set();   // chunk keys waiting for a rebuild

const chunkKey = (cx, cz) => cx + '|' + cz;
const idAt = (x, y, z) => world.get(wk(x, y, z))?.id;

function chunkAt(x, z, create) {
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK);
  const k = chunkKey(cx, cz);
  let c = chunks.get(k);
  if (!c && create) chunks.set(k, (c = { key: k, cx, cz, blocks: new Map(), solid: null, translucent: null }));
  return c;
}

// A block on a chunk border can hide or reveal a face of the neighbour chunk.
function markDirtyAround(x, z) {
  const lx = x - Math.floor(x / CHUNK) * CHUNK, lz = z - Math.floor(z / CHUNK) * CHUNK;
  for (const [dx, dz] of [[0, 0], [lx === 0 ? -1 : 0, 0], [lx === CHUNK - 1 ? 1 : 0, 0], [0, lz === 0 ? -1 : 0], [0, lz === CHUNK - 1 ? 1 : 0]]) {
    const c = chunkAt(x + dx, z + dz, false);
    if (c) dirty.add(c.key);
  }
}

export function addToChunk(key, info) {
  chunkAt(info.x, info.z, true).blocks.set(key, info);
  markDirtyAround(info.x, info.z);
}

export function removeFromChunk(key, info) {
  chunkAt(info.x, info.z, false)?.blocks.delete(key);
  markDirtyAround(info.x, info.z);
}

function disposeMesh(mesh) {
  if (!mesh) return;
  scene.remove(mesh);
  mesh.geometry.dispose();
}

function addMesh(mesh, translucent) {
  if (!mesh) return null;
  mesh.castShadow = !translucent;   // see-through blocks cast ugly shadows
  mesh.receiveShadow = true;
  mesh.renderOrder = translucent ? 1 : 0;  // blend after opaque terrain
  mesh.userData.isChunk = true;
  scene.add(mesh);
  return mesh;
}

function rebuild(c) {
  disposeMesh(c.solid); disposeMesh(c.translucent);
  const { solid, translucent } = buildChunkMeshes(c.blocks.values(), idAt);
  c.solid = addMesh(solid, false);
  c.translucent = addMesh(translucent, true);
}

/** Rebuild dirty chunks. Call every frame, and once after loading a world. */
export function flushChunks() {
  if (dirty.size === 0) return;
  for (const k of dirty) {
    const c = chunks.get(k);
    if (c) rebuild(c);
  }
  dirty.clear();
}

export function clearChunks() {
  for (const c of chunks.values()) { disposeMesh(c.solid); disposeMesh(c.translucent); }
  chunks.clear();
  dirty.clear();
}

/** Every chunk mesh, for raycasting and wrap ghosts. */
export function chunkMeshes(out = []) {
  out.length = 0;
  for (const c of chunks.values()) {
    if (c.solid) out.push(c.solid);
    if (c.translucent) out.push(c.translucent);
  }
  return out;
}

/** Calls fn(chunk) for each chunk; chunk has cx, cz, solid, translucent. */
export function forEachChunk(fn) {
  chunks.forEach(fn);
}
