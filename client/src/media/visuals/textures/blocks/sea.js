/**
 * Sea and water blocks. The open sea is the animated ocean (sea/ocean.js);
 * these textures are for water blocks near shore and in pools.
 */
import { SEA } from '../../palette.js';
import { noiseFill, speckle } from '../painters.js';

const water = (ramp, seed) => (s) => {
  noiseFill(s, ramp, { cells: 4, seed, grain: 0.04, contrast: 0.9 });
  speckle(s, { colors: [SEA.foam], density: 0.02, seed: seed + 1 });
};

const glassy = { transparent: true, opacity: 0.72, depthWrite: false };

export const sea_shallow = { material: glassy, all: water([SEA.shallow, SEA.turquoise, SEA.mid], 150) };
export const sea_deep    = { material: { ...glassy, opacity: 0.86 }, all: water([SEA.mid, SEA.deep, SEA.mid], 151) };
export const water_block = { material: { ...glassy, opacity: 0.66 }, all: water([SEA.turquoise, SEA.shallow, SEA.mid], 152) };
