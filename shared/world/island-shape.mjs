/**
 * Elevation of one island at a world column, from its config entry:
 * a noisy elliptical coast, bays bitten out of it, mountains on top.
 * Returns blocks above sea level (> 0 is land) or a negative sea depth.
 */
import { fbm2 } from './noise.mjs';

const gauss = (d, r) => Math.exp(-(d * d) / (r * r));

export function islandElevation(isl, x, z, seed) {
  const lx = x - isl.center[0], lz = z - isl.center[1];
  const [rx, rz] = isl.radius;

  // Coast: ellipse distance, wobbled by noise along the shoreline.
  const angle = Math.atan2(lz / rz, lx / rx);
  const wobble = 1 + (fbm2(Math.cos(angle) * 2 + 10, Math.sin(angle) * 2 + 10, { seed: seed + 3 }) - 0.5) * 2 * isl.coastNoise
    + (fbm2(lx * 0.08, lz * 0.08, { octaves: 3, seed: seed + 5 }) - 0.5) * 0.12;
  let land = 1 - Math.hypot(lx / rx, lz / rz) / wobble;

  for (const bay of isl.bays) {
    const ragged = 1 + (fbm2(lx * 0.12, lz * 0.12, { octaves: 2, seed: seed + 13 }) - 0.5) * 0.5;
    const b = 1 - Math.hypot(lx - bay.at[0], lz - bay.at[1]) / (bay.radius * ragged);
    if (b > 0) land -= b * bay.depth;
  }
  if (land <= 0) return land * 30;   // sea: deeper further out

  const inland = Math.min(1, land * 4);   // mountains fade out toward the coast
  let elev = 1 + land * isl.plain;
  for (const m of isl.mountains) {
    elev += m.height * gauss(Math.hypot(lx - m.at[0], lz - m.at[1]), m.radius) * inland;
  }
  // Ridges and gullies so slopes aren't smooth domes.
  elev += (fbm2(lx * 0.06, lz * 0.06, { octaves: 4, seed: seed + 9 }) - 0.5) * 8 * inland;
  return Math.max(1, elev);
}
