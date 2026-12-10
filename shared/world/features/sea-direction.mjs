/** Which of the four compass directions reaches the sea soonest from a land column. */
import { isLand, DIRS4 } from '../grid.mjs';

export function seaDirection(g, x, z, max = 60) {
  let best = DIRS4[0], bestN = Infinity;
  for (const [dx, dz] of DIRS4) {
    let n = 0;
    while (n < max && isLand(g, x + dx * n, z + dz * n)) n++;
    if (n < bestN) { bestN = n; best = [dx, dz]; }
  }
  return best;
}
