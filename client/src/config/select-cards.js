import * as THREE from 'three';
import { state } from '../core/state.js';

// ── Pixel-art god display data (8 featured gods) ──
export const GOG_DISPLAY = [
  { id:'zeus',       nameHeb:'זאוס',      emoji:'⚡', deco:['⛅','☁️'],
    bg:'linear-gradient(160deg,#0d1b6e 0%,#1a3a9e 50%,#0d1b6e 100%)',
    particle:'lightning' },
  { id:'poseidon',   nameHeb:'פוסידון',   emoji:'🔱', deco:['🌊','🐠'],
    bg:'linear-gradient(160deg,#003545 0%,#006878 50%,#003545 100%)',
    particle:'bubbles' },
  { id:'hades',      nameHeb:'האדס',      emoji:'💀', deco:['🦴','🔥'],
    bg:'linear-gradient(160deg,#070707 0%,#1a0505 50%,#070707 100%)',
    particle:'fire' },
  { id:'artemis',    nameHeb:'ארטמיס',    emoji:'🏹', deco:['🌙','🌿'],
    bg:'linear-gradient(160deg,#061406 0%,#0d2b0d 50%,#061406 100%)',
    particle:'leaves' },
  { id:'athena',     nameHeb:'אתינה',     emoji:'🦉', deco:['📚','⭐'],
    bg:'linear-gradient(160deg,#160830 0%,#2d1260 50%,#160830 100%)',
    particle:'stars' },
  { id:'hephaestus', nameHeb:'הפייסטוס',  emoji:'🔨', deco:['🔥','⚒️'],
    bg:'linear-gradient(160deg,#2a0500 0%,#5a1200 50%,#2a0500 100%)',
    particle:'sparks' },
  { id:'hermes',     nameHeb:'הרמס',      emoji:'🪽', deco:['☁️','✨'],
    bg:'linear-gradient(160deg,#002040 0%,#004080 50%,#002040 100%)',
    particle:'wind' },
  { id:'ares',       nameHeb:'ארס',       emoji:'⚔️', deco:['🛡️','🩸'],
    bg:'linear-gradient(160deg,#1e0000 0%,#500000 50%,#1e0000 100%)',
    particle:'blood' },
];

// ── Weapon display data (8 god-weapons) ──
export const GOG_WEAPON_DEFS = [
  { id:'bolt',     nameHeb:'הברק של זאוס',           emoji:'⚡', godId:'zeus',
    deco:['☁️','⚡'], bg:'linear-gradient(160deg,#0d1b6e,#1a3a9e)', damage:4,
    desc:'מיידי ברק אדיר — נזק 4' },
  { id:'trident',  nameHeb:'הקלשון של פוסידון',      emoji:'🔱', godId:'poseidon',
    deco:['🌊','🐠'], bg:'linear-gradient(160deg,#003545,#006878)', damage:3,
    desc:'שולט במים — נזק 3' },
  { id:'axedual',  nameHeb:'הגרזן הדו-ראשי של האדס', emoji:'🪓', godId:'hades',
    deco:['💀','🔥'], bg:'linear-gradient(160deg,#070707,#1a0505)', damage:5,
    desc:'קטלני ומפחיד — נזק 5' },
  { id:'huntbow',  nameHeb:'הקשת של ארטמיס',         emoji:'🏹', godId:'artemis',
    deco:['🌙','🌿'], bg:'linear-gradient(160deg,#061406,#0d2b0d)', damage:2,
    desc:'ירי מדויק מרחוק — נזק 2' },
  { id:'aegis',    nameHeb:'המגן של אתינה',           emoji:'🛡️', godId:'athena',
    deco:['📚','⭐'], bg:'linear-gradient(160deg,#160830,#2d1260)', damage:2,
    desc:'הגנה עם נזק — נזק 2' },
  { id:'hammer',   nameHeb:'הפטיש של הייפסטוס',      emoji:'🔨', godId:'hephaestus',
    deco:['🔥','⚒️'], bg:'linear-gradient(160deg,#2a0500,#5a1200)', damage:4,
    desc:'פגיעת פטיש כבד — נזק 4' },
  { id:'caduceus', nameHeb:'הקדוקיאוס של הרמס',      emoji:'⚕️', godId:'hermes',
    deco:['☁️','✨'], bg:'linear-gradient(160deg,#002040,#004080)', damage:1,
    desc:'ריפוי וטלפורטציה — נזק 1' },
  { id:'gladius',  nameHeb:'החרב של ארס',             emoji:'⚔️', godId:'ares',
    deco:['🛡️','🩸'], bg:'linear-gradient(160deg,#1e0000,#500000)', damage:3,
    desc:'חרב מלחמה מהירה — נזק 3' },
];

state.selectedGogWeapon = null;

// ── Costume select display data (8 god outfits) ──────────
export const GOG_COSTUME_DEFS = [
  { id:'zeus_royal',      nameHeb:'תלבושת מלכותית',  emoji:'👑',
    deco:['⚡','☁️'], bg:'linear-gradient(160deg,#0d1b6e,#1a3a9e)',
    desc:'שריון זהב מלכותי — חפץ כוח',   armorId:'royal'   },
  { id:'poseidon_sea',    nameHeb:'ציוד הים',         emoji:'🔱',
    deco:['🌊','🐠'], bg:'linear-gradient(160deg,#003545,#006878)',
    desc:'ציוד ים עמוק — הגנה במים',     armorId:'diamond' },
  { id:'hades_hell',      nameHeb:'שריון הגיהנום',   emoji:'💀',
    deco:['🦴','🔥'], bg:'linear-gradient(160deg,#070707,#1a0505)',
    desc:'שריון גיהנום — חסין לאש',      armorId:'dark'    },
  { id:'artemis_hunter',  nameHeb:'סט הציידת',       emoji:'🏹',
    deco:['🌙','🌿'], bg:'linear-gradient(160deg,#061406,#0d2b0d)',
    desc:'ציוד ציד — זריזות ודיוק',      armorId:'stone'   },
  { id:'athena_guard',    nameHeb:'ציוד המגנה',      emoji:'🦉',
    deco:['📚','⭐'], bg:'linear-gradient(160deg,#160830,#2d1260)',
    desc:'שריון אתנה — הגנה וחוכמה',    armorId:'gold'    },
  { id:'heph_smith',      nameHeb:'תלבושת הנפח',    emoji:'🔨',
    deco:['🔥','⚒️'], bg:'linear-gradient(160deg,#2a0500,#5a1200)',
    desc:'מדי הנפח — חסין לחום',         armorId:'gold'    },
  { id:'hermes_msg',      nameHeb:'סט השליח',        emoji:'🪽',
    deco:['☁️','✨'], bg:'linear-gradient(160deg,#002040,#004080)',
    desc:'ציוד שליח — מהיר כרוח',        armorId:'stone'   },
  { id:'ares_war',        nameHeb:'שריון המלחמה',   emoji:'⚔️',
    deco:['🛡️','🩸'], bg:'linear-gradient(160deg,#1e0000,#500000)',
    desc:'שריון מלחמה — בלתי ניתן לעצירה', armorId:'royal' },
];

// ── Creature select display data (8 mythological creatures) ──
export const GOG_CREATURE_DEFS = [
  { id:'hydra',     nameHeb:'הידרה',          emoji:'🐉',
    deco:['🔥','⚡'], bg:'linear-gradient(160deg,#0a0f03,#1a2505)',
    desc:'מפלצת מרובת ראשים — מגנה ותוקפת', creatureId:'hydra'   },
  { id:'kraken',    nameHeb:'קראקן',          emoji:'🐙',
    deco:['🌊','💧'], bg:'linear-gradient(160deg,#00050f,#001535)',
    desc:'אדון הים — שולט בגלים',           creatureId:'kraken_m' },
  { id:'cerberus',  nameHeb:'סרברוס',         emoji:'🐕',
    deco:['🦴','🔥'], bg:'linear-gradient(160deg,#070707,#1a0505)',
    desc:'שומר השאול — נאמן ועז',           creatureId:'cerberus'},
  { id:'kir_deer',  nameHeb:'איילת קירינייה', emoji:'🦌',
    deco:['🌙','🌿'], bg:'linear-gradient(160deg,#061406,#0d2b0d)',
    desc:'האיילה האגדית — מהירה כרוח',      creatureId:'kir_deer_m' },
  { id:'manticore', nameHeb:'מנטיקור',        emoji:'🦁',
    deco:['🦇','🩸'], bg:'linear-gradient(160deg,#200000,#500010)',
    desc:'גוף אריה, כנפי עטלף — אדיר',     creatureId:'manticore_m' },
  { id:'phoenix',   nameHeb:'פניקס',          emoji:'🦅',
    deco:['🔥','✨'], bg:'linear-gradient(160deg,#2a0500,#5a1200)',
    desc:'ציפור האש — קם לתחיה',            creatureId:'phoenix_g' },
  { id:'pegasus',   nameHeb:'פגסוס',          emoji:'🐴',
    deco:['☁️','✨'], bg:'linear-gradient(160deg,#001040,#003080)',
    desc:'הסוס המעופף — שמיים פתוחים',      creatureId:'pegasus_m' },
  { id:'minotaur',  nameHeb:'מינוטאור',       emoji:'🐂',
    deco:['🛡️','💪'], bg:'linear-gradient(160deg,#1e0000,#500000)',
    desc:'שומר המבוך — כוח ללא גבול',       creatureId:'minotaur'},
];

state.selectedGogCostume = null;
state.selectedGogCreature = null;
