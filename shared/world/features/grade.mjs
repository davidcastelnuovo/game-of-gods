/**
 * Grade a settlement's site before building: pull land toward the site's average so
 * houses fit and alleys stay walkable, fading out past the edge so the town blends into
 * the hills. Low ground is raised less the nearer it is to the sea, so the shore stays
 * low and walkable from the quay; sea columns are never touched.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { isLand, groundAt, setColumn, eachInRadius, distanceToSea } from '../grid.mjs';

const FADE = 6;
/** Columns this close to the sea are never raised; raising ramps up over SHORE more. */
const SHORE = 10;

export function gradeSite(g, cx, cz, radius, strength) {
  let sum = 0, n = 0;
  eachInRadius(g, cx, cz, radius, (x, z) => { if (isLand(g, x, z)) { sum += groundAt(g, x, z); n++; } });
  if (!n) return;
  const avg = sum / n;
  eachInRadius(g, cx, cz, radius + FADE, (x, z, d) => {
    if (!isLand(g, x, z)) return;
    const h = groundAt(g, x, z);
    let f = strength * Math.min(1, (radius + FADE - d) / FADE);
    if (h < avg) f *= Math.max(0, (distanceToSea(g, x, z, SHORE + 1) - 1) / SHORE);
    setColumn(g, x, z, Math.max(SEA_LEVEL + 1, Math.round(h + (avg - h) * f)));
  });
}
