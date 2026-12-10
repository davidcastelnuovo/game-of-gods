/** Cycladic windmill: round white tower, wooden cap, four cloth sails facing the sea. */
import { put } from '../grid.mjs';
import { buildBase, claim } from './footprint.mjs';

const TOWER = 6;

export function buildWindmill(g, cx, cz, seaDir) {
  const base = buildBase(g, cx - 1, cz - 1, 3, 3, { maxSlope: 2 });
  if (base === null) return false;
  claim(g, cx - 1, cz - 1, 3, 3, base);
  for (let y = base + 1; y <= base + TOWER; y++) {
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) put(g, cx + dx, y, cz + dz, 'whitewash');
  }
  const capY = base + TOWER + 1;
  for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(g, cx + dx, capY, cz + dz, 'wood');
  put(g, cx, capY + 1, cz, 'wood');
  put(g, cx, base + 1, cz + (seaDir[1] || 1), 'blue_door');

  // Sails in the vertical plane across the sea direction, hub one block out from the cap.
  const [sx, sz] = seaDir, ax = sz !== 0 ? 1 : 0, az = sx !== 0 ? 1 : 0;
  const hubX = cx + sx * 2, hubZ = cz + sz * 2, hubY = capY - 1;
  put(g, hubX, hubY, hubZ, 'wood');
  for (let i = 1; i <= 3; i++) {
    put(g, hubX + ax * i, hubY, hubZ + az * i, 'wood');
    put(g, hubX - ax * i, hubY, hubZ - az * i, 'wood');
    put(g, hubX, hubY + i, hubZ, 'wood');
    put(g, hubX, hubY - i, hubZ, 'wood');
    // cloth beside each arm
    put(g, hubX + ax * i, hubY + 1, hubZ + az * i, 'cloud');
    put(g, hubX - ax * i, hubY - 1, hubZ - az * i, 'cloud');
    put(g, hubX - ax, hubY + i, hubZ - az, 'cloud');
    put(g, hubX + ax, hubY - i, hubZ + az, 'cloud');
  }
  return true;
}
