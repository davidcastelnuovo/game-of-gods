/**
 * Generate an archipelago world from its config (shared/config/islands.mjs).
 * Deterministic: the same config always gives the same blocks, which the
 * artifact build relies on to save only the player's changes.
 */
import { createGrid } from './grid.mjs';
import { buildHeightmap } from './heightmap.mjs';
import { paintSurfaces } from './surface.mjs';
import { carveStreams } from './streams.mjs';
import { buildSettlement } from './features/village.mjs';
import { buildLandmarks } from './features/landmarks.mjs';
import { layRoads } from './roads.mjs';
import { plantGroves } from './features/trees.mjs';
import { emitBlocks } from './emit.mjs';
import { buildOlympus } from './olympus/index.mjs';
import { SEA_LEVEL } from '../config/world.mjs';

export function generateArchipelago(arch) {
  const g = createGrid(arch.size);
  buildHeightmap(g, arch);
  paintSurfaces(g, arch);
  carveStreams(g, arch);
  arch.islands.forEach((isl, n) => {
    isl.settlements.forEach((s, k) => buildSettlement(g, isl, s, arch.seed + n * 1000 + k * 17));
    buildLandmarks(g, isl);
  });
  layRoads(g, arch);
  plantGroves(g, arch);
  if (arch.sky) buildOlympus(g, arch.sky);
  return emitBlocks(g);
}

/**
 * Where a new player starts (the configured spawn, e.g. Parikia's quay), and the
 * yaw that faces the island's centre (camera convention: forward = (-sin, -cos)).
 */
export function archipelagoSpawn(arch) {
  const isl = arch.islands.find((i) => i.id === arch.spawn.island);
  const x = isl.center[0] + arch.spawn.x, z = isl.center[1] + arch.spawn.z;
  const yaw = Math.atan2(-(isl.center[0] - x), -(isl.center[1] - z));
  return { x, z, minY: SEA_LEVEL + 1, yaw };
}
