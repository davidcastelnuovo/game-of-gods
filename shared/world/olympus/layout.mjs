/**
 * Where everything on Olympus stands: the temple, the palaces round the ring, the city's
 * houses and stoas, the gate, fountains and statues, and the spots where the gods wait.
 * Pure data from the config; the generator stamps it and the game places the gods with it.
 */
import { blueprint } from '../../config/blueprints/index.mjs';
import { godSwap } from '../../config/god-accents.mjs';
import { facingRotation, rotationToward, cornerForCentre } from '../blueprint.mjs';
import { dir, rimRadius, surfaceAt } from './shape.mjs';
import { hash2 } from '../noise.mjs';

/** The gate (and avenue) face the rainbow stair. */
export const gateAngle = (o) => Math.atan2(o.stair.at[1], o.stair.at[0]);

/** A point `along` the avenue direction and `across` it, in world blocks. */
function at(o, angle, along, across = 0) {
  const [ux, uz] = dir(angle);
  return [o.center[0] + ux * along - uz * across, o.center[1] + uz * along + ux * across];
}

/** Building placed centred on (x, z) at a rotation, standing on the ground there. */
function place(o, ga, id, x, z, rot, swap) {
  const [x0, z0] = cornerForCentre(blueprint(id), x, z, rot);
  const ground = surfaceAt(o, ga, Math.round(x), Math.round(z));
  return { id, x0, z0, y0: (ground ? ground.y : o.top) + 1, rot, swap };
}

/** Rotation whose front faces the given direction. */
const facing = (angle) => facingRotation(...dir(angle));

export function olympusLayout(o) {
  const ga = gateAngle(o);
  const buildings = [];
  const gods = [];
  const cx = o.center[0], cz = o.center[1];
  const peak = o.top + Math.max(...o.acropolis.map(([, h]) => h));

  // Zeus' hall on the acropolis, and Zeus at the top of the avenue stairs.
  buildings.push(place(o, ga, o.temple, cx, cz, facing(ga), godSwap(o.zeus)));
  const [zx, zz] = at(o, ga, 15.5);
  gods.push({ god: o.zeus, x: zx, y: peak + 1, z: zz, home: 2.5 });

  // Palaces round the ring, each facing the acropolis, its god at the door.
  const slot = (Math.PI * 2) / (o.palaces.length + 1);
  o.palaces.forEach((god, i) => {
    const a = ga + slot * (i + 1);
    const [px, pz] = at(o, a, o.palaceRing);
    buildings.push(place(o, ga, o.palace, px, pz, rotationToward(px, pz, cx, cz), godSwap(god)));
    const [gx, gz] = at(o, a, o.ringRoad[1] - 0.5);
    gods.push({ god, x: gx, y: o.top + 1, z: gz, home: 3 });
  });

  // The city: two stoas flanking the avenue, houses round the outer ring.
  const stoaAlong = o.houseRing - 2.5;
  for (const side of [-1, 1]) {
    const [sx, sz] = at(o, ga, stoaAlong, side * (o.avenueWidth / 2 + 6));
    buildings.push(place(o, ga, o.stoa, sx, sz, facing(ga + (side * Math.PI) / 2 + Math.PI)));
  }
  const keepClear = Math.atan2(o.avenueWidth / 2 + 10, stoaAlong - o.stoaLength / 2) + 0.08;
  const step = o.houseSpacing / o.houseRing;
  for (let a = keepClear; a <= Math.PI * 2 - keepClear; a += step) {
    const [hx, hz] = at(o, ga + a, o.houseRing);
    const id = o.houses[Math.floor(hash2(Math.round(hx), Math.round(hz), o.seed) * o.houses.length)];
    buildings.push(place(o, ga, id, hx, hz, rotationToward(hx, hz, cx, cz)));
  }

  // The gate on the rim, fountains where the avenue meets the ring road, statues along it.
  const rim = rimRadius(o, ga);
  const [gx, gz] = at(o, ga, rim - 3);
  buildings.push(place(o, ga, o.gate, gx, gz, facing(ga), godSwap(o.zeus)));
  for (const side of [-1, 1]) {
    const [fx, fz] = at(o, ga, (o.ringRoad[0] + o.ringRoad[1]) / 2 + 1, side * (o.avenueWidth / 2 + 4));
    buildings.push(place(o, ga, o.fountain, fx, fz, 0, godSwap(o.zeus)));
    for (let along = o.ringRoad[1] + 3; along < o.cityStreet[0] - 1; along += 5) {
      const [sx, sz] = at(o, ga, along, side * (o.avenueWidth / 2 + 2));
      buildings.push(place(o, ga, o.statue, sx, sz, facing(ga + (side * Math.PI) / 2 + Math.PI), godSwap(o.zeus)));
    }
  }

  return { gateAngle: ga, gate: at(o, ga, rim), buildings, gods };
}
