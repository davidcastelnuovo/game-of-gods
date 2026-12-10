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
  center: [190, 150],        // world x, z: above the hills between Lefkes and Marpissa
  top: 108,                  // city ground row; the temple's roof ends ~28 rows higher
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
  fountain: 'fountain',
  statue: 'statue',
  trees: 0.35,               // laurel/olive density in the gardens (0..1)

  clouds: { rim: 46, under: 22, drifting: 14 },   // cloud puffs on the rim, under it and around it

  // Iris' rainbow stair: a spiral around a cloud pillar, from the hills south of Parikia
  // (relative to the centre) up to the gate, so walkers can reach Olympus too. The pillar takes the nearest
  // free, gentle patch of land within `search` blocks of `at`.
  stair: { at: [-54, 28], radius: 3.5, search: 12, block: 'rainbow', pillar: 'cloud' },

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
