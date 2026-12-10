import * as THREE from 'three';

     // [{mesh, vel, life}] — flying debris after creature death

// ── Costume state ──────────────────────────────────────
export const ARMOR_DEFS = [
  {id:'stone',   n:'אבן',    e:'🪨', color:'#9E9E9E'},
  {id:'gold',    n:'זהב',    e:'⭐', color:'#FFD700'},
  {id:'diamond', n:'יהלום',  e:'💎', color:'#00E5FF'},
  {id:'royal',   n:'מלכותי', e:'👑', color:'#9C27B0'},
  {id:'dark',    n:'אפל',    e:'🖤', color:'#212121'},
  {id:'angel',   n:'מלאך',   e:'😇', color:'#FFFFFF'},
];
export const WEAPON_DEFS = [
  {id:'sword',   n:'חרב',    e:'⚔️', damage:2},
  {id:'axe',     n:'גרזן',   e:'🪓', damage:3},
  {id:'bow',     n:'קשת',    e:'🏹', damage:1},
  {id:'staff',   n:'שרביט',  e:'🪄', damage:1},
  {id:'trident', n:'שלשול',  e:'🔱', damage:2},
];
export const TOOL_DEFS = [
  {id:'pickaxe', n:'פטיש',   e:'⛏️'},
  {id:'shovel',  n:'כף',     e:'🪺'},
  {id:'saw',     n:'מסור',   e:'🪚'},
  {id:'hammer',  n:'פטיש',   e:'🔨'},
];
export let playerCostume = { armor: null, weapon: null, tool: null };
