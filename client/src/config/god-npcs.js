/**
 * The gods as characters living on Olympus. Names, emojis and colours come from
 * config/gods.js; colours of their bodies from media/models/gods/skins.js.
 * `wear`: which of the shared model's optional bones each god shows.
 * `line`: what the god says when you come near (short: the game speaks little).
 */
export const GOD_MODEL = 'gods/god';

/** Bones of gods/god.geo.json that only some gods wear. */
export const OPTIONAL_BONES = [
  'beard', 'hair', 'crown', 'wreath', 'helmet', 'hat', 'cape',
  'item_bolt', 'item_trident', 'item_bident', 'item_spear', 'item_caduceus', 'item_thyrsus',
  'item_hammer', 'item_sheaf', 'item_apple', 'item_lyre', 'item_bow', 'item_shield',
];

export const GOD_NPCS = {
  zeus:       { wear: ['hair', 'beard', 'crown', 'cape', 'item_bolt'],        line: 'ברוך הבא לאולימפוס, בן תמותה.' },
  poseidon:   { wear: ['hair', 'beard', 'crown', 'cape', 'item_trident'],     line: 'הים כולו שלי. הפלג בזהירות.' },
  athena:     { wear: ['helmet', 'cape', 'item_spear', 'item_shield'],        line: 'חוכמה חזקה מכל חרב.' },
  apollo:     { wear: ['hair', 'wreath', 'cape', 'item_lyre'],                 line: 'השמש זורחת למי שבונה.' },
  artemis:    { wear: ['hair', 'item_bow'],                                    line: 'היער והחיות בשמירתי.' },
  ares:       { wear: ['helmet', 'beard', 'cape', 'item_spear', 'item_shield'], line: 'מי מעז להילחם בי?' },
  aphrodite:  { wear: ['hair', 'wreath', 'item_apple'],                        line: 'אהבה תביא לך מאמינים.' },
  hephaestus: { wear: ['hair', 'beard', 'item_hammer'],                        line: 'הנפחייה שלי חמה תמיד.' },
  hermes:     { wear: ['hat', 'hair', 'item_caduceus'],                        line: 'יש לי הודעה בשבילך!' },
  demeter:    { wear: ['hair', 'wreath', 'item_sheaf'],                        line: 'מה שתזרע, תקצור.' },
  dionysus:   { wear: ['hair', 'wreath', 'cape', 'item_thyrsus'],              line: 'בוא, חגוג איתנו!' },
  hades:      { wear: ['helmet', 'beard', 'cape', 'item_bident'],              line: 'גם השאול מחכה לך...' },
};

/** How the gods move and greet. */
export const NPC_BEHAVIOUR = {
  scale: 1.5,            // gods stand taller than mortals (~2.6 blocks)
  rigs: ['biped'],
  walkSpeed: 0.7,
  wanderChance: 0.35,
  idleSeconds: [3, 7],
  walkSeconds: [2, 4],
  greetDistance: 6,      // blocks: the god turns to you and speaks
  greetCooldown: 25,     // seconds before the same god speaks again
  turnRate: 5,
};
