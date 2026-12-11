/**
 * The island itself: paved and grassy top, marble acropolis, and the rocky underside
 * hanging into the clouds. Only rows you can see are filled (top layers, and the
 * underside up to where a neighbour hides it), like the ground islands.
 */
import { put } from '../grid.mjs';
import { hash2 } from '../noise.mjs';
import { surfaceAt, undersideAt } from './shape.mjs';
import { DIRS4 } from '../grid.mjs';

const SUBSOIL = { grass: 'dirt' };

export function buildRock(g, o, ga) {
  const r = o.radius + o.edgeWobble + 1;
  const [cx, cz] = o.center;
  for (let x = cx - r; x <= cx + r; x++) {
    for (let z = cz - r; z <= cz + r; z++) {
      const s = surfaceAt(o, ga, x, z);
      if (!s) continue;
      const bottom = undersideAt(o, x, z);
      // Fill only what can be seen: raised ground down to its lowest neighbour, the
      // underside up to its highest neighbouring bottom (the rim shows whole).
      let shown = bottom, lowSide = s.y;
      for (const [dx, dz] of DIRS4) {
        const n = surfaceAt(o, ga, x + dx, z + dz);
        shown = Math.max(shown, n ? undersideAt(o, x + dx, z + dz) : o.top);
        lowSide = Math.min(lowSide, n ? n.y : o.top - 3);
      }
      put(g, x, s.y, z, s.block);
      for (let y = s.y - 1; y >= Math.max(o.top, lowSide); y--) put(g, x, y, z, s.core);
      if (s.y === o.top || lowSide < o.top) put(g, x, o.top - 1, z, SUBSOIL[s.block] || 'limestone');
      for (let y = Math.min(o.top - 2, shown); y >= bottom; y--) {
        put(g, x, y, z, hash2(x * 7 + y, z, o.seed) > 0.86 ? 'marble' : 'stone');
      }
    }
  }
}
