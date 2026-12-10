import * as THREE from 'three';

// ── BLOCK DEFINITIONS ─────────────────────────────────
export const BD = {
  grass:   { n:'דשא',    e:'🌿', t:0x56c936, s:0x8B6914, b:0x6B4510 },
  dirt:    { n:'אדמה',   e:'🟫', t:0x9c7a3c, s:0x8B6914, b:0x7a5c2e },
  stone:   { n:'אבן',    e:'🪨', t:0x9E9E9E, s:0x777777, b:0x555555 },
  wood:    { n:'עץ',     e:'🌲', t:0xb07030, s:0x9c6028, b:0xb07030 },
  leaves:  { n:'עלים',   e:'🍃', t:0x4caf50, s:0x388e3c, b:0x2e7d32 },
  sand:    { n:'חול',    e:'🏜️', t:0xFFD54F, s:0xF9A825, b:0xE65100 },
  water:   { n:'מים',    e:'💧', t:0x00B4D8, s:0x0096C7, b:0x023E8A, op:0.62 },  // Aegean turquoise
  gold:    { n:'זהב',    e:'⭐', t:0xFFD700, s:0xFFA000, b:0xFF6F00 },
  diamond: { n:'יהלום',  e:'💎', t:0x00E5FF, s:0x00BCD4, b:0x0097A7 },
  lava:    { n:'לבה',    e:'🔥', t:0xFF5722, s:0xBF360C, b:0x7F0000, em:0x280000 },
  snow:    { n:'שלג',    e:'❄️', t:0xECEFF1, s:0xCFD8DC, b:0x90A4AE },
  brick:   { n:'לבנה',   e:'🧱', t:0xEF5350, s:0xC62828, b:0xB71C1C },
  glass:   { n:'זכוכית', e:'🔷', t:0xB3E5FC, s:0x81D4FA, b:0x4FC3F7, op:0.4 },
  cloud:   { n:'ענן',    e:'☁️', t:0xFFFFFF, s:0xE8E8E8, b:0xCCCCCC },
  rainbow: { n:'קשת',    e:'🌈', t:0xFF69B4, s:0x9C27B0, b:0x3F51B5 },
  TNT:      { n:'TNT',       e:'💥', t:0xf44336, s:0xC62828, b:0xf44336 },
  door_wood:  { n:'דלת עץ',   e:'🚪', t:0xA0522D, s:0x8B4513, b:0x6B3410 },
  door_iron:  { n:'דלת ברזל', e:'🔩', t:0xB0BEC5, s:0x78909C, b:0x546E7A },
  window_glass:{ n:'חלון',    e:'🪟', t:0xB3E5FC, s:0x81D4FA, b:0x4FC3F7, op:0.5 },
  // ── Cyclades blocks ──────────────────────────────────────
  whitewash:   { n:'טיח לבן',    e:'🤍', t:0xF5F0E8, s:0xDDD8CC, b:0xC8C2B5 },
  blue_dome:   { n:'כיפה כחולה', e:'💙', t:0x1A6BB5, s:0x0D4F8B, b:0x083A6B },
  cobble_aegean:{ n:'אבן אגאית', e:'🪨', t:0x8A9BAE, s:0x6B7A8D, b:0x4F5E6E },
  terracotta:  { n:'חרס',        e:'🟤', t:0xC4714A, s:0xA85A35, b:0x8B4420 },
  sea_shallow: { n:'ים רדוד',    e:'🩵', t:0x48CAE4, s:0x00B4D8, b:0x0096C7, op:0.58 },
  sea_deep:    { n:'ים עמוק',    e:'🔵', t:0x023E8A, s:0x03045E, b:0x020030, op:0.80 },
  bougainvillea:{ n:'בוגנוויליה',e:'🌸', t:0xFF006E, s:0xC9184A, b:0x85002B },
  marble:      { n:'שיש',        e:'⬜', t:0xE8E0D5, s:0xCFC4B5, b:0xB5A898 },
  volcanic:    { n:'בזלת',       e:'⚫', t:0x3D3535, s:0x2A2222, b:0x1A1212 },
  blue_door:   { n:'דלת כחולה',  e:'🚪', t:0x1A6BB5, s:0x0D4F8B, b:0x083A6B },
  blue_window: { n:'חלון כחול',  e:'🪟', t:0x48CAE4, s:0x00B4D8, b:0x0096C7, op:0.55 },
};

export const PALETTE = ['grass','dirt','stone','wood','leaves','sand','water',
                 'gold','diamond','lava','snow','brick','glass','cloud','rainbow','TNT',
                 'whitewash','blue_dome','cobble_aegean','terracotta','marble','volcanic',
                 'bougainvillea','sea_shallow','sea_deep','blue_door','blue_window'];

// Shared geometry
export const BGEOM      = new THREE.BoxGeometry(1,1,1);
export const WIN_GEOM    = new THREE.BoxGeometry(1,1,0.1); // חלון דק בציר Z
// Water is a bit shorter so the surface sits below the top of the cube — gives
// it a liquid-pool look instead of a solid ice block.
export const WATER_GEOM  = new THREE.BoxGeometry(1, 0.88, 1);
WATER_GEOM.translate(0, -0.06, 0); // bottom stays at y=0, top sits at ~y=0.88

// Material cache
const MC = {};
export function mat(hex, opts) {
  const k = hex + JSON.stringify(opts||{});
  if (!MC[k]) MC[k] = new THREE.MeshLambertMaterial({ color:hex, ...opts });
  return MC[k];
}
