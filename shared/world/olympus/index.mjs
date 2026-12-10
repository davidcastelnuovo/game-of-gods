/**
 * Mount Olympus in the clouds (config: shared/config/olympus.mjs).
 * buildOlympus stamps it into the world grid; olympusLayout tells the game where the
 * gods stand. Both read the same config, so the world and the game always agree.
 */
import { blueprint } from '../../config/blueprints/index.mjs';
import { footprint, stampBlueprint } from '../blueprint.mjs';
import { putInto } from '../features/footprint.mjs';
import { plantOlive } from '../features/trees.mjs';
import { hash2 } from '../noise.mjs';
import { buildRock } from './rock.mjs';
import { buildClouds } from './clouds.mjs';
import { buildStair } from './stair.mjs';
import { olympusLayout } from './layout.mjs';
import { surfaceAt } from './shape.mjs';

export { olympusLayout } from './layout.mjs';

/** Columns covered by buildings (plus a one-block margin), so gardens keep off them. */
function builtColumns(buildings) {
  const taken = new Set();
  for (const b of buildings) {
    const { w, d } = footprint(blueprint(b.id), b.rot);
    for (let x = b.x0 - 1; x <= b.x0 + w; x++) for (let z = b.z0 - 1; z <= b.z0 + d; z++) taken.add(`${x}|${z}`);
  }
  return taken;
}

/** Laurel and olive trees on the free grass between the buildings. */
function plantGardens(g, o, ga, taken) {
  const r = o.radius;
  for (let x = o.center[0] - r; x <= o.center[0] + r; x += 3) {
    for (let z = o.center[1] - r; z <= o.center[1] + r; z += 3) {
      const s = surfaceAt(o, ga, x, z);
      if (!s || s.block !== 'grass' || hash2(x, z, o.seed + 5) > o.trees) continue;
      let clear = true;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const n = surfaceAt(o, ga, x + dx, z + dz);
        if (!n || n.block !== 'grass' || taken.has(`${x + dx}|${z + dz}`)) clear = false;
      }
      if (clear) plantOlive(g, x, z, s.y, 2 + (hash2(x, z, 7) > 0.5 ? 1 : 0));
    }
  }
}

export function buildOlympus(g, o) {
  const layout = olympusLayout(o);
  const ga = layout.gateAngle;
  buildRock(g, o, ga);
  buildClouds(g, o, ga);
  for (const b of layout.buildings) stampBlueprint(putInto(g), blueprint(b.id), b.x0, b.y0, b.z0, { rot: b.rot, swap: b.swap });
  plantGardens(g, o, ga, builtColumns(layout.buildings));
  buildStair(g, o, layout.gate);
  return layout;
}
