/**
 * The archipelago as data. A new island, bay, village or harbour is a new entry here;
 * shared/world/ turns it into blocks.
 *
 * Coordinates are in blocks, relative to each island's centre: +x east, +z south.
 * Scale: 1 block ≈ 140 m horizontally, heights exaggerated ×4 so mountains read in voxels.
 *
 * Home island is modelled on Paros: Profitis Ilias in the middle, the deep bay of Naoussa
 * in the north, Parikia's harbour bay on the west, Lefkes in the hills, the marina of
 * Piso Livadi and Golden Beach on the east, Antiparos across a narrow channel to the SW.
 */

import { OLYMPUS } from './olympus.mjs';

export const ARCHIPELAGO = {
  size: 320,
  sky: OLYMPUS,              // Mount Olympus floating above Paros (shared/config/olympus.mjs)
  seed: 1999,
  spawn: { island: 'paros', x: -48, z: -7 },  // on Parikia's quay, facing the open square

  islands: [
    {
      id: 'paros',
      name: 'פרוס',
      realPlace: 'Paros',
      center: [176, 150],
      radius: [60, 74],          // E-W, N-S half-axes
      coastNoise: 0.14,
      plain: 9,                  // how fast the coastal plain rises inland
      bays: [
        { id: 'naoussa',  at: [4, -56],  radius: 22, depth: 1.6 },
        { id: 'naoussa_mouth', at: [0, -74], radius: 12, depth: 1.4 },
        { id: 'plastira', at: [-14, -46], radius: 8,  depth: 1.1 },
        { id: 'parikia',  at: [-64, -2],  radius: 18, depth: 1.4 },
        { id: 'agia_irini', at: [-56, 26], radius: 8, depth: 1.0 },
        { id: 'piso_livadi', at: [62, 8], radius: 9,  depth: 1.1 },
        { id: 'drios',    at: [18, 76],   radius: 9,  depth: 1.0 },
        { id: 'pounta',   at: [-50, 56],  radius: 12, depth: 1.0 },
      ],
      mountains: [
        { id: 'profitis_ilias', at: [-2, 6],   height: 36, radius: 22 },
        { id: 'ne_ridge',       at: [22, -22], height: 20, radius: 22 },
        { id: 'lefkes_hills',   at: [12, 22],  height: 18, radius: 20 },
        { id: 'south_hills',    at: [8, 48],   height: 12, radius: 22 },
        { id: 'west_hills',     at: [-30, -28], height: 10, radius: 18 },
      ],
      springs: [
        { id: 'lefkes',     at: [8, 12] },
        { id: 'petaloudes', at: [-30, 22] },   // Butterfly Valley
        { id: 'marathi',    at: [-12, -14] },
        { id: 'kefalos',    at: [26, -6] },
      ],
      beaches: [
        { id: 'kolymbithres', at: [-16, -52], radius: 9, boulders: true },
        { id: 'golden_beach', at: [50, 44],   radius: 14 },
        { id: 'santa_maria',  at: [34, -50],  radius: 10 },
        { id: 'parasporos',   at: [-54, 14],  radius: 7 },
        { id: 'pounta',       at: [-46, 50],  radius: 8 },
      ],
      quarries: [
        { id: 'marathi_marble', at: [-16, -10], radius: 5 },
      ],
      settlements: [
        { id: 'parikia',  name: 'פריקיה', type: 'port',     at: [-44, -2], radius: 20, harbor: true, windmill: true, church: true },
        { id: 'naoussa',  name: 'נאוסה',  type: 'fishing',  at: [26, -44], radius: 15, harbor: true, windmill: true, church: true },
        { id: 'lefkes',   name: 'לפקס',   type: 'mountain', at: [6, 18],   radius: 11,  church: true },
        { id: 'marpissa', name: 'מרפיסה', type: 'village',  at: [42, 2],   radius: 12,  windmill: true },
        { id: 'piso_livadi', name: 'פיסו ליבאדי', type: 'marina', at: [54, 12], radius: 11, harbor: true },
        { id: 'drios',    name: 'דריוס',  type: 'fishing',  at: [16, 64],  radius: 10,  harbor: true },
      ],
      roads: [
        ['parikia', 'naoussa'], ['parikia', 'lefkes'], ['lefkes', 'marpissa'],
        ['marpissa', 'piso_livadi'], ['lefkes', 'drios'], ['naoussa', 'marpissa'],
      ],
      // Blueprints placed by name (shared/config/blueprints/), at the nearest buildable spot.
      landmarks: [
        { blueprint: 'temple', at: [-28, -28], facing: 'east', maxSlope: 6, search: 6 },    // hilltop sanctuary above Parikia (like the Delion)
        { blueprint: 'chapel', at: [-2, 6], facing: 'sea' },                   // Profitis Ilias summit
        { blueprint: 'chapel', at: [22, -22], facing: 'sea' },
        { blueprint: 'chapel', at: [8, 46], facing: 'sea' },
      ],
      groves: 0.55,              // olive tree density in fields (0..1)
    },
    {
      id: 'antiparos',
      name: 'אנטיפרוס',
      realPlace: 'Antiparos',
      center: [104, 214],
      radius: [13, 30],
      coastNoise: 0.18,
      plain: 7,
      bays: [{ id: 'agios_georgios', at: [8, 26], radius: 7, depth: 1.0 }],
      mountains: [{ id: 'profitis_ilias_antiparos', at: [0, 6], height: 13, radius: 14 }],
      springs: [],
      beaches: [{ id: 'psaraliki', at: [8, -22], radius: 6 }, { id: 'soros', at: [10, 8], radius: 5 }],
      quarries: [],
      settlements: [
        { id: 'antiparos_town', name: 'אנטיפרוס', type: 'fishing', at: [4, -22], radius: 12, harbor: true, windmill: true, church: true },
      ],
      roads: [],
      landmarks: [{ blueprint: 'chapel', at: [0, 6], facing: 'sea' }],
      groves: 0.35,
    },
    {
      id: 'despotiko',
      name: 'דספוטיקו',
      realPlace: 'Despotiko (sanctuary of Apollo)',
      center: [80, 258],
      radius: [16, 12],
      coastNoise: 0.2,
      plain: 5,
      bays: [],
      mountains: [{ id: 'despotiko_hill', at: [-6, 0], height: 4, radius: 10 }],
      springs: [],
      beaches: [{ id: 'despotiko_beach', at: [13, 4], radius: 5 }],
      quarries: [],
      settlements: [],
      roads: [],
      landmarks: [{ blueprint: 'temple', at: [-2, 0], facing: 'east', maxSlope: 8, search: 6 }],
      groves: 0.1,
    },
  ],
};
