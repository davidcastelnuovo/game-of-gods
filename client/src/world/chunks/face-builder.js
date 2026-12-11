import * as THREE from 'three';
import { BGEOM, WATER_GEOM } from '../../config/blocks.js';
import { mats } from '../../media/textures/block-textures.js';

// ── CHUNK FACE BUILDER ────────────────────────────────
// Turns the blocks of one chunk into merged geometry, drawing only the faces
// that touch air, water or glass. Face order and UVs are copied from the shared
// box geometries, so every block looks exactly like a single cube did.

// BoxGeometry face order: +x, -x, +y, -y, +z, -z (one group of 4 verts each).
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

/** Blocks you can see through: they never hide their neighbours' faces. */
const SEE_THROUGH = new Set(['water', 'glass', 'window_glass', 'leaves']);
export const isTranslucent = (id) => id === 'water' || id === 'glass' || id === 'window_glass';

function faceTemplate(geom) {
  const pos = geom.attributes.position.array, nor = geom.attributes.normal.array, uv = geom.attributes.uv.array;
  return DIRS.map((_, f) => ({
    pos: pos.slice(f * 12, f * 12 + 12),
    nor: nor.slice(f * 12, f * 12 + 12),
    uv: uv.slice(f * 8, f * 8 + 8),
  }));
}
const FACES = { block: faceTemplate(BGEOM), water: faceTemplate(WATER_GEOM) };

// Array spread overflows the stack on big chunks, so copy in a loop.
function append(dst, src) { for (let i = 0; i < src.length; i++) dst.push(src[i]); }

/** Collects quads per material, then packs them into one geometry with groups. */
function createBuckets() {
  const byMat = new Map();
  return {
    addFace(material, face, x, y, z) {
      let b = byMat.get(material);
      if (!b) byMat.set(material, (b = { pos: [], nor: [], uv: [] }));
      for (let i = 0; i < 12; i += 3) {
        b.pos.push(face.pos[i] + x + 0.5, face.pos[i + 1] + y + 0.5, face.pos[i + 2] + z + 0.5);
        b.nor.push(face.nor[i], face.nor[i + 1], face.nor[i + 2]);
      }
      for (let i = 0; i < 8; i++) b.uv.push(face.uv[i]);
    },
    toMesh() {
      if (byMat.size === 0) return null;
      const pos = [], nor = [], uv = [], index = [], materials = [];
      const geom = new THREE.BufferGeometry();
      for (const [material, b] of byMat) {
        const start = index.length, base = pos.length / 3;
        for (let q = 0; q < b.pos.length / 12; q++) {
          const v = base + q * 4;
          index.push(v, v + 2, v + 1, v + 2, v + 3, v + 1); // same winding as BoxGeometry
        }
        append(pos, b.pos); append(nor, b.nor); append(uv, b.uv);
        geom.addGroup(start, index.length - start, materials.length);
        materials.push(material);
      }
      geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geom.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      geom.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geom.setIndex(index);
      geom.computeBoundingSphere();
      return new THREE.Mesh(geom, materials);
    },
  };
}

/**
 * Build the meshes of one chunk.
 * blocks: iterable of { id, x, y, z }; idAt(x, y, z) returns the id of any cell or undefined.
 * Returns { solid, translucent } (either may be null).
 */
export function buildChunkMeshes(blocks, idAt) {
  const solid = createBuckets(), translucent = createBuckets();
  for (const { id, x, y, z } of blocks) {
    const faces = id === 'water' ? FACES.water : FACES.block;
    const m = mats(id);
    const out = isTranslucent(id) ? translucent : solid;
    for (let f = 0; f < 6; f++) {
      const d = DIRS[f];
      const n = idAt(x + d[0], y + d[1], z + d[2]);
      if (n !== undefined && (n === id || !SEE_THROUGH.has(n))) continue; // hidden face
      out.addFace(Array.isArray(m) ? m[f] : m, faces[f], x, y, z);
    }
  }
  return { solid: solid.toMesh(), translucent: translucent.toMesh() };
}
