/**
 * Mount Olympus: a floating island in the clouds above Paros, as data.
 * shared/world/olympus/ turns it into blocks; client/src/olympus/ brings it to life
 * (the gods at their palaces, the mythological creatures in its gardens).
 *
 * Distances are in blocks from the island's centre. `top` is the city's ground row;
 * it must leave the underside above SKY_FLOOR and the temple roof below MAX_FLY_Y
 * (shared/config/world.mjs).
 */
export const OLYMPUS = {
  id: 'olympus',
  name: 'האולימפוס',
  center: [228, 138],        // world x, z: high above Paros' east coast, far from Parikia
  top: 216,                  // city ground row; the temple's roof ends ~28 rows higher
  radius: 50,                // rim radius; the rim wobbles by ±edgeWobble
  edgeWobble: 4,
  depth: 24,                 // how far the rocky underside hangs below the city at its middle
  seed: 4321,

  // The sacred hill in the middle: three marble terraces (outer radius, height above the city).
  acropolis: [[21, 2], [19, 4], [17, 6]],
  temple: 'grand_temple',    // Zeus' throne hall on the acropolis, facing the gate

  // Rings around the acropolis, from the inside out (radius bands).
  ringRoad: [21, 25],
  palaceRing: 31,            // the palaces' centres
  cityStreet: [37.5, 40],
  houseRing: 43.5,
  houseSpacing: 11,          // blocks of arc between neighbouring houses
  houses: ['ancient_house', 'ancient_house_tall'],
  avenueWidth: 5,            // marble avenue from the gate to the acropolis stairs

  // One palace per god (ids from client/src/config/gods.js), around the ring starting
  // next to the gate; the twelfth place on the ring is the gate itself. Zeus rules from the temple.
  palace: 'god_palace',
  palaces: ['poseidon', 'athena', 'apollo', 'artemis', 'ares', 'aphrodite',
            'hephaestus', 'hermes', 'demeter', 'dionysus', 'hades'],
  zeus: 'zeus',

  stoa: 'stoa', stoaLength: 15,          // two colonnades flanking the avenue in the city
  gate: 'propylaea',
  gateToward: [-1, 0.1],     // the gate and the avenue face west, toward Parikia
  fountain: 'fountain',
  statue: 'statue',
  trees: 0.35,               // laurel/olive density in the gardens (0..1)

  // Solid cloud blocks: puffs on the rim, under the rock and around the city, so from
  // below only the temple's roof peeks out of the clouds.
  clouds: { rim: 90, under: 50, drifting: 40 },
  // Painted clouds (sprites, nothing to stand on): one layer burying the underside, one
  // ring round the city's edge. Radius from the centre, height relative to `top`, size in blocks.
  cloudBank: [
    { count: 36, radius: [0, 58], height: [-36, -8], size: [50, 100] },
    { count: 44, radius: [56, 95], height: [-26, -2], size: [35, 75] },
  ],

  // Mythological creatures living in the gardens (client spawns them when the world loads).
  creatures: [
    { id: 'pegasus_m', count: 3 },
    { id: 'unicorn', count: 2 },
    { id: 'griffin', count: 2 },
    { id: 'phoenix_g', count: 1 },
    { id: 'sphinx', count: 1 },
    { id: 'kir_deer_m', count: 2 },
    { id: 'butterfly', count: 4 },
  ],
};
