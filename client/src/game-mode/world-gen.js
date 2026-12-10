import { state } from '../core/state.js';
import { hasBlock, setBlock } from '../world/instanced-blocks.js';
import { _clearWorld } from '../world/persistence.js';
import { buildCycladesChurch, buildCycladesHarbor, buildCycladesVillage, buildCycladesWindmill } from '../structures/cyclades.js';
import { _initVillageData } from './villagers.js';

// Sea level = y 4. Shallow sea = y 3-4. Deep sea = y 1-2.
export const GM_SEA_LEVEL = 4;
/** The live sea floats just above the sea_shallow block tops. */
export const GM_SEA_SURFACE = GM_SEA_LEVEL + 1.45;

// ═══════════════════════════════════════════════════════════════
// ── GAME MODE SYSTEM ──────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
state.currentGameMode = 'canvas'; // 'canvas' or 'game'
state.gmState = null; // game mode state

export function showModeSelect() {
  ['weaponSelectScreen','godSelectScreen'].forEach(id => {
    document.getElementById(id).style.display = 'none';
  });
  document.getElementById('modeSelectScreen').style.display = 'flex';
}

// ── Game World Generator ─────────────────────────────────────
export function genGameWorld(sz) {
  _clearWorld();
  state.worldSZ = sz;
  const mid = Math.floor(sz / 2);

  // ── Noise helpers ──────────────────────────────────────────
  function noise(x, z, freq, amp) {
    return Math.sin(x * freq + 0.3) * Math.cos(z * freq * 0.9 + 0.7) * amp
         + Math.sin(x * freq * 1.7 + 1.1) * Math.cos(z * freq * 1.3 + 0.4) * amp * 0.5;
  }
  function dist(x, z, cx, cz) { return Math.sqrt((x-cx)**2 + (z-cz)**2); }

  // ── Island definitions (Cyclades archipelago) ──────────────
  // Main island: village + harbor on south coast
  const mainIsland   = { cx: mid,      cz: mid,      r: 22, hillR: 10, hillH: 10 };
  // Secondary island: church + windmill
  const islandB      = { cx: mid+28,   cz: mid-18,   r: 12, hillR: 6,  hillH: 8  };
  // Small rocky islet
  const islandC      = { cx: mid-26,   cz: mid+20,   r: 8,  hillR: 4,  hillH: 6  };
  // Tiny reef
  const islandD      = { cx: mid+18,   cz: mid+26,   r: 5,  hillR: 2,  hillH: 3  };
  const islands = [mainIsland, islandB, islandC, islandD];

  // Village is on the south slope of main island
  const villageCX = mid;
  const villageCZ = mid + 8;

  const SEA_LEVEL = GM_SEA_LEVEL;

  for (let x = 0; x < sz; x++) {
    for (let z = 0; z < sz; z++) {

      // Find closest island influence
      let maxInfluence = 0;
      let bestIsland = null;
      islands.forEach(isl => {
        const d = dist(x, z, isl.cx, isl.cz);
        const influence = Math.max(0, 1 - d / isl.r);
        if (influence > maxInfluence) { maxInfluence = influence; bestIsland = isl; }
      });

      const onLand = maxInfluence > 0.08;

      if (!onLand) {
        // ── Open sea ──
        const dMain = dist(x, z, mainIsland.cx, mainIsland.cz);
        const noiseSea = noise(x, z, 0.18, 0.8);
        if (dMain < mainIsland.r + 6 + noiseSea) {
          // Shallow coastal water
          const depth = Math.max(1, Math.round(3 + noiseSea));
          for (let y = 1; y <= depth; y++) setBlock(x, y, z, 'sea_shallow');
          setBlock(x, 0, z, 'sand');
        } else {
          // Deep open sea
          const depth = Math.max(1, Math.round(2 + noise(x, z, 0.12, 0.5)));
          for (let y = 1; y <= depth; y++) setBlock(x, y, z, 'sea_deep');
          setBlock(x, 0, z, 'volcanic');
        }
        continue;
      }

      // ── On an island ──
      const isl = bestIsland;
      const dIsl = dist(x, z, isl.cx, isl.cz);
      const edgeDist = isl.r - dIsl; // how far from edge (positive = interior)
      const n = noise(x, z, 0.22, 1.5);

      // Height calculation: rises toward center
      const hillFalloff = Math.max(0, 1 - dist(x, z, isl.cx, isl.cz - 3) / isl.hillR);
      const hillHeight  = hillFalloff * hillFalloff * isl.hillH;
      let top = Math.round(SEA_LEVEL + 1 + hillHeight + n * 0.8);
      top = Math.max(SEA_LEVEL + 1, top);

      let surface = 'grass';
      let sub     = 'dirt';
      let isCoast = false;

      // Coast: sandy beach 1-2 blocks from water edge
      if (edgeDist < 3.5 + n * 0.5) {
        top = SEA_LEVEL + 1;
        surface = 'sand'; sub = 'sand';
        isCoast = true;
        // Shallow water fringe
        if (edgeDist < 1.5) {
          for (let y = 1; y <= SEA_LEVEL; y++) setBlock(x, y, z, 'sea_shallow');
          setBlock(x, 0, z, 'sand');
          continue;
        }
      }

      // Rocky volcanic peaks
      if (top > SEA_LEVEL + 7) {
        surface = 'volcanic'; sub = 'volcanic';
      } else if (top > SEA_LEVEL + 5) {
        surface = 'cobble_aegean'; sub = 'stone';
      }

      // Fill column
      for (let y = 0; y < top; y++) {
        if (y === 0) setBlock(x, y, z, 'volcanic');
        else if (y < top - 1) setBlock(x, y, z, sub);
        else setBlock(x, y, z, surface);
      }

      // Scattered olive trees on main island interior
      if (isl === mainIsland && !isCoast && top > SEA_LEVEL + 2 && top < SEA_LEVEL + 7) {
        const dVillage = dist(x, z, villageCX, villageCZ);
        if (dVillage > 14 && Math.random() < 0.025) {
          const th = 2 + Math.floor(Math.random() * 2);
          for (let ty = top; ty <= top + th; ty++) setBlock(x, ty, z, 'wood');
          // Olive canopy: small, dark
          for (let dx = -1; dx <= 1; dx++)
            for (let dz2 = -1; dz2 <= 1; dz2++)
              for (let dy = top + th - 1; dy <= top + th + 1; dy++)
                if (!hasBlock(x+dx, dy, z+dz2))
                  setBlock(x+dx, dy, z+dz2, 'leaves');
        }
        // Bougainvillea patches near village
        if (dVillage > 8 && dVillage < 18 && Math.random() < 0.012) {
          setBlock(x, top, z, 'bougainvillea');
        }
      }
    }
  }

  // ── Build village + structures ──
  buildCycladesVillage(villageCX, SEA_LEVEL + 1, villageCZ);
  _initVillageData(villageCX, villageCZ);

  // ── Church on hill of main island ──
  buildCycladesChurch(mid - 8, SEA_LEVEL + 6, mid - 10);

  // ── Windmill on secondary island ──
  buildCycladesWindmill(islandB.cx - 2, SEA_LEVEL + 5, islandB.cz - 2);

  // ── Harbor on south coast of main island ──
  buildCycladesHarbor(villageCX + 4, SEA_LEVEL + 1, villageCZ + 14);
}
