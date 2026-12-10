/**
 * Creature colours. One entry per model in this folder: bone name → colour.
 * A bone without an entry takes its parent's colour; `leg_fl` also matches `leg`, `tentacle_3_tip` matches `tentacle`.
 * A colour can be a spec: { color, pattern: 'fur'|'scales'|'feathers', face: 'eyes'|'cyclops'|'bird'|'glow', eye, emissive }.
 * Greek-world colours come from the shared palette so a palette change reaches the creatures too.
 */
import { RAMPS } from '../../visuals/palette.js';

const face = (color, face = 'eyes', eye = 0x1a1410) => ({ color, face, eye });
const gold = 0xD8B23A, horn = 0xEFE6CF, hoofDark = 0x3A2A1C, fang = 0xF4F1EA;

const horse = (coat, mane, eye = 0x24160C) => ({
  body: coat, head: face(coat, 'eyes', eye), mane, tail: mane, hoof: hoofDark, ears: coat,
});
const lion = (coat, mane) => ({ body: coat, head: face(0xE0B36A, 'eyes', 0x6B1A0A), mane, tail: coat, leg: coat });

export const CREATURE_SKINS = {
  pig: { body: 0xF0A3B0, head: face(0xF0A3B0), snout: 0xE57F92, ears: 0xE88A9C, tail: 0xE57F92 },
  horse: horse(0x8B5A2B, 0x3A2412),
  unicorn: { ...horse(RAMPS.marble[2], 0xE86BAE, 0x5B3FA0), horn: { color: gold, emissive: true } },
  pegasus_m: { ...horse(0xF5F5FA, 0xD9E2F2, 0x3B6FC4), hoof: 0xC9C9D2, wing: { color: 0xFFFFFF, pattern: 'feathers' } },
  kir_deer_m: { body: 0xC8913A, head: face(0xC8913A, 'eyes', 0x2C4FA8), ears: 0xB27E2E, tail: 0xF2E3C4, hoof: 0x5A3E22,
    antler: { color: gold, emissive: true }, glow: { color: 0xFFE27A, emissive: true } },
  cerberus: { body: 0x2C2A2A, head: face(0x2C2A2A, 'glow', 0xFF2A10), head_2: face(0x2C2A2A, 'glow', 0xFF2A10),
    head_3: face(0x2C2A2A, 'glow', 0xFF2A10), snout: 0x1C1B1B, collar: { color: 0xB8352E }, tail: 0x232121 },
  sphinx: { body: 0xD7A853, head: face(0xE8C08A, 'eyes', 0x1E5FA6), nemes: RAMPS.aegeanBlue[0], tail: 0xC4963F,
    wing: { color: 0xC9A04E, pattern: 'feathers' } },
  chimera: { ...lion(0xD39A3E, 0x8A4A1E), goat_head: face(0x8B7355), goat_horns: horn, tail: 0x3F7A2E,
    tail_snake: face(0x2F6A22, 'glow', 0xFFD000) },
  manticore_m: { ...lion(0xC98A2E, 0x7A3A16), teeth: fang, wing: 0x4A2420, tail: { color: 0x6B2222, pattern: 'scales' },
    sting: 0x151212 },
  griffin: { body: 0xD2A048, head: face(0xF2EEE4, 'bird', 0x111111), crest: 0xF2EEE4, beak: gold,
    wing: { color: 0x8B5E2B, pattern: 'feathers' }, tail: 0xC4903A },
  minotaur: { body: 0x6B4626, head: face(0x4A2F18, 'glow', 0xFF2200), snout: 0x3A2412, horn, ring: gold,
    arm: 0x6B4626, leg: 0x4A2F18, cloth: 0x8B2E22, hoof: 0x231811 },
  medusa: { body: 0x9CC46A, head: face(0x9CC46A, 'glow', 0xFFD000), arm: 0x9CC46A, leg: 0x9CC46A,
    dress: 0x7A2A4A, snakes: { color: 0x2F6A22, pattern: 'scales' } },
  satyr: { body: 0xDDB68A, head: face(0xDDB68A), arm: 0xDDB68A, leg: 0x7A4A24, fur: 0x7A4A24, horn: 0x5A3E22,
    hoof: 0x2A1E14, tail: 0x7A4A24 },
  cyclops: { body: 0x7E8F45, head: face(0x7E8F45, 'cyclops', 0x6B3A0A), arm: 0x7E8F45, leg: 0x6A7A38,
    cloth: 0x7A5A3A, belt: 0x4A3420, club: RAMPS.wood[3] },
  cyclops2: { body: 0x6E6A3A, head: face(0x6E6A3A, 'cyclops', 0xC23A00), arm: 0x6E6A3A, leg: 0x5A5630,
    cloth: 0x4A5A2E, belt: 0x2E2A1C, club: RAMPS.volcanic[0] },
  harpy: { body: 0xDDB68A, head: face(0xDDB68A, 'glow', 0xFFB000), hair: 0x2A2A18, arm: 0xDDB68A,
    leg: 0x9A7A3A, feathers: { color: 0x5A5A2A, pattern: 'feathers' }, talon: gold, wing: { color: 0x4A4A22, pattern: 'feathers' } },
  mermaid: { body: 0xF2D2B0, head: face(0xF2D2B0, 'eyes', 0x0F7A7A), hair: 0x1FB8C2, arm: 0xF2D2B0,
    tail: { color: 0x1E9C9A, pattern: 'scales' }, tail_fin: 0x46C3CF, top: 0xE8C0D8 },
  phoenix_m: { body: { color: 0xFF7A1A, pattern: 'feathers', emissive: true }, head: { ...face(0xFFC23A, 'bird', 0x8A0000), emissive: true },
    beak: 0xD45A00, crest: { color: 0xFF3A10, emissive: true }, wing: { color: 0xFF8C1A, pattern: 'feathers', emissive: true },
    wing_l_tip: { color: 0xFF3A10, emissive: true }, wing_r_tip: { color: 0xFF3A10, emissive: true },
    tail: { color: 0xFFC23A, pattern: 'feathers', emissive: true }, tail_flame: { color: 0xFF3A10, emissive: true }, leg: 0xD45A00 },
  dragon: { body: { color: 0x2E6B2A, pattern: 'scales' }, neck: { color: 0x2E6B2A, pattern: 'scales' },
    head: { ...face(0x2E6B2A, 'glow', 0xFFC000), pattern: 'scales' }, horn: gold, spikes: 0xD8B23A,
    wing: 0x1F4A1C, wing_l_tip: 0x3A7A34, wing_r_tip: 0x3A7A34, tail: { color: 0x2E6B2A, pattern: 'scales' }, leg: 0x224F20 },
  butterfly: { body: 0x2A1E14, head: 0x2A1E14, antenna: 0x2A1E14, wing: 0xFF7A2E, wing_l_tip: 0xFFC23A, wing_r_tip: 0xFFC23A, spot: 0x1E5FA6 },
  hydra: { body: { color: 0x1F5A2A, pattern: 'scales' }, neck: { color: 0x2A6A30, pattern: 'scales' },
    head: face(0x1F5A2A, 'glow', 0xFF2A10), head_n0: face(0x1F5A2A, 'glow', 0xFF2A10), head_n1: face(0x1F5A2A, 'glow', 0xFF2A10),
    head_n3: face(0x1F5A2A, 'glow', 0xFF2A10), head_n4: face(0x1F5A2A, 'glow', 0xFF2A10), leg: 0x174A20, tail: { color: 0x1F5A2A, pattern: 'scales' } },
  dolphin: { body: 0x6E8496, head: face(0x6E8496), nose: 0xB8C6D2, belly: 0xE4ECF2, fin: 0x55687A, tail: 0x6E8496, tail_fin: 0x55687A },
  fish: { body: { color: 0xFF8A3A, pattern: 'scales' }, head: face(0xFF9A4A), fin: 0xFFC23A, tail: 0xFF8A3A, tail_fin: 0xFFC23A },
  kraken_m: { body: 0x3D1A54, head: { color: 0x2B0B3D, pattern: 'scales' }, eye: { color: 0xFF3A10, emissive: true },
    tentacle: 0x4A1259, tentacle_0_tip: 0x7A3A8B, tentacle_1_tip: 0x7A3A8B, tentacle_2_tip: 0x7A3A8B, tentacle_3_tip: 0x7A3A8B,
    tentacle_4_tip: 0x7A3A8B, tentacle_5_tip: 0x7A3A8B, tentacle_6_tip: 0x7A3A8B, tentacle_7_tip: 0x7A3A8B },
};
CREATURE_SKINS.phoenix_g = { ...CREATURE_SKINS.phoenix_m, body: { color: 0xFFA020, pattern: 'feathers', emissive: true } };
