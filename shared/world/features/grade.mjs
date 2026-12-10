/**
 * Grade a settlement's site before building: pull land heights toward the site's
 * average so houses fit and alleys stay walkable, fading out past the edge so the
 * town blends into the hills. Sea columns are never touched, so the coastline holds.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { isLand, groundAt, setColumn, eachInRadius } from '../grid.mjs';

const FADE = 6;

export function gradeSite(g, cx, cz, radius, strength) {
  let sum = 0, n = 0;
  eachInRadius(g, cx, cz, radius, (x, z) => { if (isLand(g, x, z)) { sum += groundAt(g, x, z); n++; } });
  if (!n) return;
  const avg = sum / n;
  eachInRadius(g, cx, cz, radius + FADE, (x, z, d) => {
    if (!isLand(g, x, z)) return;
    const f = strength * Math.min(1, (radius + FADE - d) / FADE);
    const h = groundAt(g, x, z);
    setColumn(g, x, z, Math.max(SEA_LEVEL + 1, Math.round(h + (avg - h) * f)));
  });
}
