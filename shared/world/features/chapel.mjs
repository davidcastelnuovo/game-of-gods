/** Blue-domed chapel with a small bell gable. */
import { put } from '../grid.mjs';
import { buildBase, claim } from './footprint.mjs';

export function buildChapel(g, x0, z0) {
  const w = 5, d = 6;
  const base = buildBase(g, x0, z0, w, d, { maxSlope: 3 });
  if (base === null) return false;
  claim(g, x0, z0, w, d, base, 'marble');
  const y0 = base + 1, top = y0 + 3;
  for (let y = y0; y <= top; y++) {
    for (let x = x0; x < x0 + w; x++) {
      for (let z = z0; z < z0 + d; z++) {
        if (x === x0 || z === z0 || x === x0 + w - 1 || z === z0 + d - 1) put(g, x, y, z, 'whitewash');
      }
    }
  }
  for (let x = x0; x < x0 + w; x++) for (let z = z0; z < z0 + d; z++) put(g, x, top + 1, z, 'whitewash');
  // Dome: 3×3 ring, then cap.
  for (let x = x0 + 1; x < x0 + 4; x++) for (let z = z0 + 1; z < z0 + 4; z++) put(g, x, top + 2, z, 'blue_dome');
  put(g, x0 + 2, top + 3, z0 + 2, 'blue_dome');
  // Bell gable over the entrance, door below it.
  put(g, x0 + 2, top + 2, z0 + d - 1, 'whitewash');
  put(g, x0 + 2, top + 3, z0 + d - 1, 'whitewash');
  put(g, x0 + 2, y0, z0 + d - 1, 'blue_door');
  put(g, x0 + 2, y0 + 1, z0 + d - 1, 'blue_door');
  put(g, x0, y0 + 1, z0 + 2, 'blue_window');
  put(g, x0 + w - 1, y0 + 1, z0 + 2, 'blue_window');
  return true;
}
