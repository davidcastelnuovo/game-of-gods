/** Moored kaiki made of blocks: white hull, blue bow and stern, wooden deck, mast with furled sail. */
import { SEA_LEVEL } from '../../config/world.mjs';
import { put, isLand } from '../grid.mjs';

/** Boat along direction (dx, dz) starting at (x, z); `length` 4–7. Returns false if it would hit land. */
export function buildBoat(g, x, z, [dx, dz], length = 5, { sail = true } = {}) {
  const sx = dz !== 0 ? 1 : 0, sz = dx !== 0 ? 1 : 0;   // sideways
  for (let i = 0; i < length; i++) {
    for (const s of [0, 1]) if (isLand(g, x + dx * i + sx * s, z + dz * i + sz * s)) return false;
  }
  const y = SEA_LEVEL;
  for (let i = 0; i < length; i++) {
    const end = i === 0 || i === length - 1;
    for (const s of [0, 1]) {
      const bx = x + dx * i + sx * s, bz = z + dz * i + sz * s;
      put(g, bx, y, bz, 'whitewash');                      // hull
      put(g, bx, y + 1, bz, end ? 'blue_dome' : 'wood');   // painted bow/stern, wooden deck
    }
  }
  if (sail) {
    const mx = x + dx * Math.floor(length / 2), mz = z + dz * Math.floor(length / 2);
    put(g, mx, y + 2, mz, 'wood');
    put(g, mx, y + 3, mz, 'wood');
    put(g, mx, y + 4, mz, 'cloud');
  }
  return true;
}
