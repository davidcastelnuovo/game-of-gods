/**
 * Every creature in the game: name, stats, how it moves, which Blockbench model and rigs it uses.
 * Model: media/models/creatures/<id>.geo.json · colours: media/models/creatures/skins.js
 * Rigs (shared animations): media/models/animations/<rig>.animation.json
 *
 * move: 'ground' walks on blocks · 'fly' hovers floatH blocks up · 'swim' floats floatH up near water
 * speed: wander speed in blocks/s · runAt: speed above which the run animation plays
 */
const Q = ['quadruped'], B = ['biped'], WINGED_Q = ['quadruped', 'wings'], BIRD = ['flyer', 'wings'];

export const CREATURE_DEFS = [
  // ── ארבע רגליים ────────────────────────────────────
  { id: 'pig',        n: 'חזיר',     e: '🐷', move: 'ground', scale: 0.7,  hp: 3,  rigs: Q },
  { id: 'horse',      n: 'סוס',      e: '🐎', move: 'ground', scale: 0.9,  hp: 5,  rigs: Q, speed: 1.6 },
  { id: 'unicorn',    n: 'חד קרן',   e: '🦄', move: 'ground', scale: 0.9,  hp: 5,  rigs: Q, speed: 1.6 },
  { id: 'cerberus',   n: 'קרברוס',   e: '🐕', move: 'ground', scale: 0.8,  hp: 6,  rigs: [...Q, 'heads'] },
  { id: 'sphinx',     n: 'ספינקס',   e: '🦅', move: 'ground', scale: 1.0,  hp: 7,  rigs: WINGED_Q },
  { id: 'chimera',    n: 'כימרה',    e: '🐲', move: 'ground', scale: 1.0,  hp: 8,  rigs: Q },
  { id: 'kir_deer_m', n: 'איילת קירינייה', e: '🦌', move: 'ground', scale: 0.95, hp: 6, rigs: Q, speed: 1.8 },
  // ── שתי רגליים ─────────────────────────────────────
  { id: 'minotaur',   n: 'מינוטאור', e: '🐂', move: 'ground', scale: 1.1,  hp: 7,  rigs: B },
  { id: 'medusa',     n: 'מדוסה',    e: '🦁', move: 'ground', scale: 0.9,  hp: 5,  rigs: B },
  { id: 'satyr',      n: 'סאטיר',    e: '🐐', move: 'ground', scale: 0.8,  hp: 4,  rigs: B },
  { id: 'cyclops',    n: 'קיקלופ',   e: '👾', move: 'ground', scale: 1.3,  hp: 8,  rigs: B, speed: 0.9 },
  { id: 'cyclops2',   n: 'חד-עין',   e: '🌀', move: 'ground', scale: 1.5,  hp: 10, rigs: B, speed: 0.9 },
  // ── מעופפים ────────────────────────────────────────
  { id: 'dragon',     n: 'דרקון',    e: '🐉', move: 'fly', floatH: 6, scale: 1.05, hp: 10, rigs: BIRD },
  { id: 'griffin',    n: 'גריפין',   e: '🦁', move: 'fly', floatH: 5, scale: 1.0, hp: 6,  rigs: WINGED_Q },
  { id: 'phoenix_m',  n: 'פניקס',    e: '🔥', move: 'fly', floatH: 6, scale: 1.0, hp: 6,  rigs: BIRD },
  { id: 'butterfly',  n: 'פרפר',     e: '🦋', move: 'fly', floatH: 3, scale: 0.5, hp: 2,  rigs: BIRD },
  { id: 'harpy',      n: 'הארפיה',   e: '🦅', move: 'fly', floatH: 5, scale: 0.9, hp: 4,  rigs: ['biped', 'wings'] },
  { id: 'hydra',      n: 'הידרה',    e: '🐍', move: 'fly', floatH: 4, scale: 1.1, hp: 8,  rigs: [...Q, 'heads'] },
  // ── יצורי מים ──────────────────────────────────────
  { id: 'dolphin',    n: 'דולפין',   e: '🐬', move: 'swim', floatH: 2, scale: 0.8, hp: 4, rigs: ['swimmer'] },
  { id: 'fish',       n: 'דג',       e: '🐟', move: 'swim', floatH: 1, scale: 0.5, hp: 2, rigs: ['swimmer'] },
  { id: 'mermaid',    n: 'בת ים',    e: '🧜‍♀️', move: 'swim', floatH: 2, scale: 0.8, hp: 5, rigs: ['biped', 'swimmer'] },
  // ── חיות מיתולוגיות ייחודיות (GOG) ──────────────────
  { id: 'kraken_m',   n: 'קראקן',    e: '🐙', move: 'swim', floatH: 2, scale: 0.95, hp: 12, rigs: ['kraken'] },
  { id: 'manticore_m',n: 'מנטיקור',  e: '🦁', move: 'fly', floatH: 4, scale: 1.1, hp: 9,  rigs: WINGED_Q },
  { id: 'phoenix_g',  n: 'פניקס',    e: '🔥', move: 'fly', floatH: 6, scale: 1.0, hp: 7,  rigs: BIRD },
  { id: 'pegasus_m',  n: 'פגסוס',    e: '🐴', move: 'fly', floatH: 5, scale: 1.0, hp: 6,  rigs: WINGED_Q },
].map((d) => ({ model: `creatures/${d.id}`, speed: 1.2, runAt: 2.2, ground: d.move === 'ground', ...d }));

/** Behaviour knobs shared by all creatures. */
export const CREATURE_BEHAVIOUR = {
  wanderSeconds: [3, 8],
  idleSeconds: [2, 5],
  wanderChance: 0.6,
  fleeSeconds: 2.5,
  fleeSpeed: 4,
  turnRate: 6,          // how fast a creature turns toward where it walks (per second)
  hitFlashSeconds: 0.15,
  corpseSeconds: 1.2,   // after the die animation, before the body sinks away
  sinkSeconds: 0.8,
};
