import { hasBlock } from '../world/instanced-blocks.js';
import { SKY_FLOOR } from '../../../shared/config/world.mjs';

/**
 * Height of the first free cell above the highest block at x,z at or below `fromY`
 * (1 if there is none). Scan from just above a creature's feet so one standing on a
 * sky island (Olympus) finds that island, not the ground far below.
 */
export function groundY(x, z, fromY = SKY_FLOOR - 1) {
  const bx = Math.floor(x), bz = Math.floor(z);
  for (let y = Math.floor(fromY); y >= 0; y--) if (hasBlock(bx, y, bz)) return y + 1;
  return 1;
}

/** Ground under a hovering creature, found from just above where its feet would be. */
export const groundUnder = (x, y, z) => groundY(x, z, y + 2);

/**
 * A walker at feet height y stepping to (nx, nz): the floor it lands on (one block up at
 * most, any drop), or null when a wall is in the way.
 */
export function walkTo(y, nx, nz) {
  const feet = Math.round(y);
  if (hasBlock(Math.floor(nx), feet + 1, Math.floor(nz))) return null;
  return groundY(nx, nz, feet);
}
