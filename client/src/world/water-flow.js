import * as THREE from 'three';
import { hasBlock, isWaterAt, setBlock } from './instanced-blocks.js';

// ── WATER FLOW PHYSICS ────────────────────────────────
const waterFlowQ = [];   // [{x,y,z,dist}] — בלוקי מים שממתינים להתפשטות

export function queueWaterSpread(x, y, z, dist) {
  waterFlowQ.push({ x, y, z, dist });
}

export function updateWaterFlow() {
  if (!waterFlowQ.length) return;
  // עיבוד כמה בלוקים בכל פריים — מראה זרימה הדרגתית
  const count = Math.min(4, waterFlowQ.length);
  for (let i = 0; i < count; i++) {
    const { x, y, z, dist } = waterFlowQ.shift();
    if (!isWaterAt(x, y, z)) continue; // מקור הוסר — לא מתפשטים

    // עדיפות: זרום מטה קודם (ללא הגבלת מרחק אנכי)
    if (y > 0 && !hasBlock(x, y-1, z) && !isWaterAt(x, y-1, z)) {
      setBlock(x, y-1, z, 'water');
      queueWaterSpread(x, y-1, z, dist); // ירידה לא מגדילה את המרחק
      continue; // המשך ירידה לפני פיזור צידי
    }

    // פיזור לצדדים (עד 7 בלוקים מהמקור)
    if (dist < 7) {
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dz]) => {
        const nx = x+dx, nz = z+dz;
        if (!hasBlock(nx, y, nz) && !isWaterAt(nx, y, nz)) {
          setBlock(nx, y, nz, 'water');
          queueWaterSpread(nx, y, nz, dist + 1);
        }
      });
    }
  }
}
