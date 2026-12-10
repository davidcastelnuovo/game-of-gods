/**
 * Preview-only: builds two small Cycladic islands out of blocks so the textures
 * can be judged in context. Uses createBlockMaterials, nothing from the game.
 */
import * as THREE from 'three';
import { createBlockMaterials } from '../textures/block-textures.js';
import { fbm } from '../textures/noise.js';

const GEOM = new THREE.BoxGeometry(1, 1, 1);

function blockSet() {
  const cells = new Map();
  return {
    put(x, y, z, id) { cells.set(`${x}|${y}|${z}`, { x, y, z, id }); },
    has(x, y, z) { return cells.has(`${x}|${y}|${z}`); },
    toMeshes() {
      const byId = new Map();
      for (const c of cells.values()) {
        if (!byId.has(c.id)) byId.set(c.id, []);
        byId.get(c.id).push(c);
      }
      const group = new THREE.Group();
      const m4 = new THREE.Matrix4();
      for (const [id, list] of byId) {
        const im = new THREE.InstancedMesh(GEOM, createBlockMaterials(id), list.length);
        list.forEach((c, i) => im.setMatrixAt(i, m4.makeTranslation(c.x + 0.5, c.y + 0.5, c.z + 0.5)));
        im.castShadow = im.receiveShadow = true;
        group.add(im);
      }
      return group;
    },
  };
}

function terrain(blocks, { cx, cz, radius, peak, seed, rock }) {
  const R = Math.ceil(radius * 1.35);
  for (let dz = -R; dz <= R; dz++) {
    for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dz) / radius;
      if (d > 1.35) continue;
      const n = fbm(dx + 64, dz + 64, 128, { cells: 8, seed });
      const h = Math.floor(3 + Math.max(0, 1 - d * d) * peak + (n - 0.5) * 3);
      const x = cx + dx, z = cz + dz;
      for (let y = 0; y <= h; y++) {
        const top = y === h;
        let id = 'stone';
        if (h <= 5) id = 'sand';
        else if (top) id = h > peak + 1 ? rock : 'grass';
        else if (y >= h - 2) id = 'dirt';
        blocks.put(x, y, z, id);
      }
    }
  }
}

const groundY = (blocks, x, z) => { let y = 30; while (y > 0 && !blocks.has(x, y, z)) y--; return y; };

function house(blocks, x, z, { w = 3, d = 3, h = 3, roof = 'whitewash', door = 0 } = {}) {
  const y0 = groundY(blocks, x, z) + 1;
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      for (let dz = 0; dz < d; dz++) {
        const edge = dx === 0 || dz === 0 || dx === w - 1 || dz === d - 1;
        if (!edge) continue;
        let id = 'whitewash';
        if (dz === 0 && dx === 1 && dy < 2 && door === 0) id = 'blue_door';
        else if (dy === 1 && (dx === 0 || dx === w - 1) && dz === 1) id = 'blue_window';
        blocks.put(x + dx, y0 + dy, z + dz, id);
      }
    }
  }
  for (let dx = 0; dx < w; dx++) for (let dz = 0; dz < d; dz++) blocks.put(x + dx, y0 + h, z + dz, roof);
  return y0 + h;
}

function church(blocks, x, z) {
  const top = house(blocks, x, z, { w: 4, d: 4, h: 4 });
  for (let dx = 1; dx < 3; dx++) for (let dz = 1; dz < 3; dz++) blocks.put(x + dx, top + 1, z + dz, 'blue_dome');
  blocks.put(x + 1, top + 2, z + 1, 'blue_dome');
  blocks.put(x + 4, top - 3, z, 'bougainvillea');
  blocks.put(x + 4, top - 2, z, 'bougainvillea');
}

function oliveTree(blocks, x, z) {
  const y0 = groundY(blocks, x, z) + 1;
  for (let y = 0; y < 3; y++) blocks.put(x, y0 + y, z, 'wood');
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 3; dy <= 4; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + (dy - 3) < 3) blocks.put(x + dx, y0 + dy, z + dz, 'leaves');
  }
}

function temple(blocks, x, z) {
  const y0 = groundY(blocks, x, z) + 1;
  for (let dx = 0; dx < 7; dx++) for (let dz = 0; dz < 5; dz++) blocks.put(x + dx, y0, z + dz, 'marble');
  for (const [dx, dz] of [[0, 0], [2, 0], [4, 0], [6, 0], [0, 4], [2, 4], [4, 4], [6, 4]]) {
    for (let dy = 1; dy <= 3; dy++) blocks.put(x + dx, y0 + dy, z + dz, 'marble');
  }
  for (let dx = 0; dx < 7; dx++) for (let dz = 0; dz < 5; dz++) blocks.put(x + dx, y0 + 4, z + dz, 'marble');
}

function path(blocks, x0, z0, x1, z1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n), z = Math.round(z0 + ((z1 - z0) * i) / n);
    blocks.put(x, groundY(blocks, x, z), z, 'cobble_aegean');
  }
}

/** Two islands ~60 blocks apart with open sea between them. */
export function createDemoIslands() {
  const blocks = blockSet();
  terrain(blocks, { cx: 0, cz: 0, radius: 16, peak: 7, seed: 3, rock: 'stone' });
  terrain(blocks, { cx: 62, cz: 18, radius: 13, peak: 9, seed: 9, rock: 'volcanic' });

  house(blocks, -4, -2);
  house(blocks, 1, -6, { roof: 'terracotta' });
  house(blocks, -9, 2, { w: 4 });
  church(blocks, 3, 1);
  path(blocks, -2, -2, 8, 10);
  oliveTree(blocks, -7, -8);
  oliveTree(blocks, 8, -4);
  temple(blocks, 58, 14);
  oliveTree(blocks, 66, 24);

  return blocks.toMeshes();
}
