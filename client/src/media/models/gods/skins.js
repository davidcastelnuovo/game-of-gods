/**
 * Colours of the gods (model: god.geo.json, one shared body). Bone name → colour,
 * same rules as creatures/skins.js; `item` colours every item_* bone. Which bones each
 * god wears (beard, helmet, trident…) is in config/god-npcs.js.
 */
import { RAMPS } from '../../visuals/palette.js';

const face = (color, eye = 0x2A1A10, kind = 'eyes') => ({ color, face: kind, eye });
const glowing = (color) => ({ color, emissive: true });
const cloth = (color) => ({ color, pattern: 'fur' });
const skin = { light: 0xF0CDA6, warm: 0xE2B48A, tan: 0xC9935F, pale: 0xD8D2CC };
const gold = 0xE2B84A, white = RAMPS.marble[2], silver = 0xC9CCD2, bronze = RAMPS.bronze[2];

/** A robed body: chiton, sash, cape and limbs in skin tone. */
const robed = (tone, robe, sash, cape) => ({
  body: cloth(robe), robe: cloth(robe), sash, cape: cloth(cape),
  arm: tone, leg: tone, head: face(tone),
});

export const GOD_SKINS = {
  zeus: { ...robed(skin.warm, white, gold, 0x2B4C9A), head: face(skin.warm, 0x3A6FD8),
    hair: silver, beard: silver, crown: glowing(gold), item: glowing(0xFFE45C) },
  poseidon: { ...robed(skin.tan, 0x3E9C9A, gold, 0x174E7A), hair: 0xDDE6EA, beard: 0xDDE6EA,
    crown: { color: 0x46C3CF, emissive: true }, item: gold },
  athena: { ...robed(skin.light, white, 0x6A3F9A, 0x6A3F9A), head: face(skin.light, 0x5A6E7A),
    helmet: bronze, item: 0x8A6B49, item_shield: gold, item_spear: 0x8A6B49 },
  apollo: { ...robed(skin.light, white, gold, 0xE98A2A), hair: 0xE8C25A, wreath: RAMPS.olive[0],
    item: glowing(gold) },
  artemis: { ...robed(skin.light, 0x4E7A3A, 0xB8B0A0, 0x3F5A22), hair: 0x7A4A24, item: 0xB0926F },
  ares: { ...robed(skin.tan, 0x9A2A22, RAMPS.bronze[0], 0x5A1410), head: face(skin.tan, 0xB81E10),
    beard: 0x2A1A10, helmet: bronze, item: 0x6A4C28, item_shield: RAMPS.bronze[2] },
  aphrodite: { ...robed(skin.light, 0xF2A7C3, gold, 0xE86BAE), head: face(skin.light, 0x2C8A6A),
    hair: 0xF2CE7A, wreath: RAMPS.bougainvillea[2], item: 0xD8261E },
  hephaestus: { ...robed(skin.tan, 0x6B4A2E, 0x2E2420, 0x3E2E22), hair: 0x2A1A10, beard: 0x2A1A10,
    item: 0x55504A },
  hermes: { ...robed(skin.light, 0x8EC3E6, gold, 0xEDE7DC), hat: 0xEAD6A6,
    hair: 0xA06A2E, item: glowing(gold) },
  demeter: { ...robed(skin.warm, 0x7C8B55, gold, 0xC49A5E), hair: 0x8A5A2E, wreath: gold, item: gold },
  dionysus: { ...robed(skin.warm, 0x6A2A7A, 0x3F5A22, 0x4A1A5A), hair: 0x3A2412,
    wreath: 0x7A2A8A, item: 0x5F7D36, item_thyrsus: 0x5F7D36 },
  hades: { ...robed(skin.pale, 0x2E2E36, 0x6A1A1A, 0x101014), head: face(skin.pale, 0xFF3A10, 'glow'),
    beard: 0x15151A, helmet: { color: 0x22222A }, item: 0x3A3A44 },
};
