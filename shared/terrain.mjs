/**
 * מחולל העולמות — משותף לשרת (server/worlds.js) ולדפדפן (client/src/net/local-api.js).
 * דטרמיניסטי: אותם type+size מייצרים תמיד אותו עולם. גרסת הארטיפקט נשענת על זה
 * ושומרת רק את ההבדלים מהעולם שנוצר.
 */

import { generateArchipelago } from './world/archipelago.mjs';
import { ARCHIPELAGO } from './config/islands.mjs';

// ── Terrain Generation ─────────────────────────────────────
// Deterministic height using layered sin/cos (mirrors client logic)
function H(x, z, amp, freq) {
  return Math.round(
    (Math.sin(x * freq)      * amp +
     Math.cos(z * freq)      * amp +
     Math.sin((x+z) * freq * 0.7) * amp * 0.5 +
     Math.cos((x-z) * freq * 0.5) * amp * 0.3) / 2
  );
}

// Simple deterministic noise: returns 0..1
function noise(x, z, seed = 1) {
  const n = Math.sin(x * 127.1 * seed + z * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function generateTerrain(type, sz) {
  const blocks = [];
  const add = (x, y, z, id) => blocks.push({ x, y, z, id });

  if (type === 'cyclades') {
    return generateArchipelago(ARCHIPELAGO);
  }

  if (type === 'flat') {
    // ── FLAT WORLD ──────────────────────────────────────────
    for (let x = 0; x < sz; x++) {
      for (let z = 0; z < sz; z++) {
        add(x, 0, z, 'grass');
        add(x, -1, z, 'dirt');
        add(x, -2, z, 'dirt');
        add(x, -3, z, 'stone');
        add(x, -4, z, 'stone');
      }
    }

  } else if (type === 'block') {
    // ── BLOCK WORLD — classic rolling hills ─────────────────
    for (let x = 0; x < sz; x++) {
      for (let z = 0; z < sz; z++) {
        const h = 3 + H(x, z, 3, 0.25);
        // Biome by distance from center
        const cx = sz / 2, cz = sz / 2;
        const dist = Math.sqrt((x-cx)**2 + (z-cz)**2) / (sz / 2);
        const top = dist > 0.75 ? 'snow' : dist > 0.5 ? 'stone' : noise(x,z) > 0.85 ? 'sand' : 'grass';

        add(x, h, z, top);
        for (let y = h - 1; y >= h - 2; y--) add(x, y, z, 'dirt');
        for (let y = h - 3; y >= 0; y--) add(x, y, z, 'stone');
      }
    }

  } else {
    // ── ADVENTURE WORLD — mountains, villages, creatures ────
    const hillH = (x, z) => 2 + H(x, z, 7, 0.22) + H(x, z, 3, 0.55);

    // Terrain
    for (let x = 0; x < sz; x++) {
      for (let z = 0; z < sz; z++) {
        const h = hillH(x, z);
        const top = h > 11 ? 'snow' : h > 8 ? 'stone' : noise(x,z) > 0.9 ? 'sand' : 'grass';
        add(x, h, z, top);
        add(x, h-1, z, 'dirt');
        for (let y = h - 2; y >= 0; y--) add(x, y, z, 'stone');
        // Water in low areas
        if (h < 3) {
          for (let wy = h + 1; wy <= 3; wy++) add(x, wy, z, 'water');
        }
      }
    }

    // Villages: scatter 3–5 simple houses
    const numHouses = 3 + Math.floor(noise(sz, 0) * 3);
    const placed = [];
    for (let hi = 0; hi < numHouses * 8; hi++) {
      const hx = 4 + Math.floor(noise(hi, 1) * (sz - 8));
      const hz = 4 + Math.floor(noise(hi, 2) * (sz - 8));
      const hy = hillH(hx, hz);
      if (hy < 4 || hy > 10) continue;
      if (placed.some(p => Math.abs(p[0]-hx) < 8 && Math.abs(p[1]-hz) < 8)) continue;
      placed.push([hx, hz]);
      // House: 5×4×5 with wooden walls, glass windows, leaves roof
      for (let bx = 0; bx < 5; bx++) {
        for (let bz = 0; bz < 5; bz++) {
          for (let by = 1; by <= 4; by++) {
            const wx = hx + bx, wy = hy + by, wz = hz + bz;
            const isWall  = bx===0||bx===4||bz===0||bz===4;
            const isRoof  = by === 4;
            const isWindow = by === 2 && ((bx===2&&(bz===0||bz===4))||(bz===2&&(bx===0||bx===4)));
            if (isRoof)        { add(wx, wy, wz, 'leaves'); }
            else if (isWindow) { add(wx, wy, wz, 'glass'); }
            else if (isWall)   { add(wx, wy, wz, 'wood'); }
          }
        }
      }
      if (placed.length >= numHouses) break;
    }

    // Creatures: encode as special block type marker (client spawns sprite on load)
    // We encode creature spawn points as special "creature_<type>" entries
    const creatureTypes = ['pig', 'horse', 'mermaid', 'dolphin', 'dragon', 'phoenix'];
    for (let ci = 0; ci < 8; ci++) {
      const cx = 2 + Math.floor(noise(ci, 10) * (sz - 4));
      const cz = 2 + Math.floor(noise(ci, 11) * (sz - 4));
      const cy = hillH(cx, cz) + 1;
      const ctype = creatureTypes[ci % creatureTypes.length];
      // Store as metadata, not a block
      blocks.push({ x: cx, y: cy, z: cz, id: `creature:${ctype}` });
    }
  }

  return blocks;
}

/** World size for a type: archipelago worlds use their config size, others the requested size. */
function worldSize(type, requested) {
  if (type === 'cyclades') return ARCHIPELAGO.size;
  return [26, 64, 100].includes(Number(requested)) ? Number(requested) : 26;
}

export { generateTerrain, worldSize };
