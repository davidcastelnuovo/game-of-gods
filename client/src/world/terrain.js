
// ── TERRAIN ───────────────────────────────────────────
// Multi-octave terrain height — dramatic mountains up to y≈38
export function terrainH(x, z) {
  // Continental shape — broad highlands vs lowlands
  const cont = (Math.sin(x * 0.015 + 0.7) * Math.cos(z * 0.013 + 1.2)) * 6.0;
  // Primary rolling hills
  const o1 = (Math.sin(x * 0.045) * Math.cos(z * 0.042) +
               Math.cos(x * 0.038 + 1.8) * Math.sin(z * 0.050)) * 10.0;
  // Medium detail
  const o2 = (Math.sin(x * 0.110 + 2.2) * Math.cos(z * 0.105) +
               Math.cos(x * 0.095) * Math.sin(z * 0.120 + 2.0)) * 4.5;
  // Fine detail
  const o3 = (Math.sin(x * 0.250 + 0.9) * Math.sin(z * 0.230 + 1.3)) * 2.0;
  // Extra fine ripple
  const o4 = (Math.sin(x * 0.480 + 1.5) * Math.cos(z * 0.510 + 0.7)) * 1.0;
  let h = 8 + cont + o1 + o2 + o3 + o4;
  // Peak sharpening — amplify high areas for dramatic mountain peaks
  if (h > 18) h += (h - 18) * 0.7;
  return Math.max(1, Math.round(h));
}

// Biome based on position (temp/humidity simulation)
export function getBiome(x, z) {
  const temp = (Math.sin(x * 0.030 + 0.5) * 0.5 + Math.cos(z * 0.028 + 1.1) * 0.5 + 1) * 0.5;
  const rain = (Math.cos(x * 0.028 - 0.4) * 0.5 + Math.sin(z * 0.032 + 0.8) * 0.5 + 1) * 0.5;
  const h = terrainH(x, z);
  if (h >= 22) return 'mountain';
  if (temp > 0.64 && rain < 0.40) return 'desert';
  if (temp > 0.55 && rain > 0.58) return 'jungle';
  return 'plains';
}

