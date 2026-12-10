import { hasBlock } from '../world/instanced-blocks.js';

/** Height of the first free cell above the highest block at x,z (1 if there is none). */
export function groundY(x, z, fromY = 40) {
  const bx = Math.floor(x), bz = Math.floor(z);
  for (let y = fromY; y >= 0; y--) if (hasBlock(bx, y, bz)) return y + 1;
  return 1;
}
