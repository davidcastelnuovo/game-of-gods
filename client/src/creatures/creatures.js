import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { enableShadows, hasBlock } from '../world/instanced-blocks.js';
import { player } from '../player/player.js';
import { playTone } from '../audio/sound.js';
import { showInfo } from '../ui/library.js';

 // { type: 'structure'|'creature'|'interact', id } — element being placed via F

// ── CREATURES ─────────────────────────────────────────
export const CREATURE_DEFS = [
  // ── חיות רגילות ──────────────────────────────────────
  {id:'pig',       n:'חזיר',     e:'🐷', ground:true,  scale:0.7, archetype:'quadruped', hp:3},
  {id:'horse',     n:'סוס',      e:'🐎', ground:true,  scale:0.9, archetype:'quadruped', hp:5},
  {id:'unicorn',   n:'חד קרן',   e:'🦄', ground:true,  scale:0.9, archetype:'quadruped', hp:5},
  {id:'cerberus',  n:'קרברוס',   e:'🐕', ground:true,  scale:0.8, archetype:'quadruped', hp:6},
  {id:'sphinx',    n:'ספינקס',   e:'🦅', ground:true,  scale:1.0, archetype:'quadruped', hp:7},
  {id:'chimera',   n:'כימרה',    e:'🐲', ground:true,  scale:1.0, archetype:'quadruped', hp:8},
  // ── ביפדים (שתי רגליים) ─────────────────────────────
  {id:'minotaur',  n:'מינוטאור', e:'🐂', ground:true,  scale:1.1, archetype:'biped', hp:7},
  {id:'medusa',    n:'מדוסה',    e:'🦁', ground:true,  scale:0.9, archetype:'biped', hp:5},
  {id:'satyr',     n:'סאטיר',    e:'🐐', ground:true,  scale:0.8, archetype:'biped', hp:4},
  {id:'cyclops',   n:'קיקלופ',   e:'👾', ground:true,  scale:1.3, archetype:'biped', hp:8},
  {id:'cyclops2',  n:'חד-עין',   e:'🌀', ground:true,  scale:1.5, archetype:'biped', hp:10},
  // ── מעופפים ─────────────────────────────────────────
  {id:'dragon',    n:'דרקון',    e:'🐉', ground:false, scale:1.4, archetype:'flying', floatH:6, hp:10},
  {id:'griffin',   n:'גריפין',   e:'🦁', ground:false, scale:1.0, archetype:'flying', floatH:5, hp:6},
  {id:'phoenix_m', n:'פניקס',    e:'🔥', ground:false, scale:1.0, archetype:'flying', floatH:6, hp:6},
  {id:'butterfly', n:'פרפר',     e:'🦋', ground:false, scale:0.5, archetype:'flying', floatH:3, hp:2},
  {id:'harpy',     n:'הארפיה',   e:'🦅', ground:false, scale:0.9, archetype:'flying', floatH:5, hp:4},
  {id:'hydra',     n:'הידרה',    e:'🐍', ground:false, scale:1.1, archetype:'flying', floatH:4, hp:8},
  // ── יצורי מים ──────────────────────────────────────
  {id:'dolphin',   n:'דולפין',   e:'🐬', ground:false, scale:0.8, archetype:'aquatic', floatH:2, hp:4},
  {id:'fish',      n:'דג',       e:'🐟', ground:false, scale:0.5, archetype:'aquatic', floatH:1, hp:2},
  {id:'mermaid',   n:'בת ים',    e:'🧜‍♀️', ground:false, scale:0.8, archetype:'aquatic', floatH:2, hp:5},
  // ── חיות מיתולוגיות ייחודיות (GOG) ────────────────────
  {id:'kraken_m',  n:'קראקן',    e:'🐙', ground:false, scale:1.3, archetype:'kraken',  floatH:2, hp:12},
  {id:'kir_deer_m',n:'איילת קירינייה',e:'🦌', ground:true, scale:0.95, archetype:'quadruped', hp:6},
  {id:'manticore_m',n:'מנטיקור', e:'🦁', ground:false, scale:1.1, archetype:'manticore', floatH:4, hp:9},
  {id:'phoenix_g', n:'פניקס',    e:'🔥', ground:false, scale:1.0, archetype:'phoenix', floatH:6, hp:7},
  {id:'pegasus_m', n:'פגסוס',    e:'🐴', ground:false, scale:1.0, archetype:'pegasus', floatH:5, hp:6},
];

export const creatures = [];

function emojiTex(emoji) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.font = '96px serif'; x.textAlign='center'; x.textBaseline='middle';
  x.fillText(emoji, 64, 72);
  return new THREE.CanvasTexture(c);
}

// ── 3D CREATURE BODY SYSTEM ────────────────────────────
function flatMat(hex, opts = {}) {
  return new THREE.MeshLambertMaterial({ color: hex, ...opts });
}

// 6-face shaded material: top bright, bottom dark, front base, sides dim
// BoxGeometry face order: [+x, -x, +y, -y, +z, -z]
function shadedMat(hex, opts = {}) {
  const mk = c => new THREE.MeshLambertMaterial({ color: c, ...opts });
  const top  = new THREE.Color(hex).lerp(new THREE.Color(0xffffff), 0.28).getHex();
  const bot  = new THREE.Color(hex).lerp(new THREE.Color(0x000000), 0.28).getHex();
  const side = new THREE.Color(hex).lerp(new THREE.Color(0x000000), 0.12).getHex();
  return [mk(side), mk(bot), mk(top), mk(bot), mk(hex), mk(side)];
}

// 8×8 pixel-art face with eyes — placed on the front (+Z, index 4) face of a head BoxGeometry
function headTex(skinHex, eyeHex) {
  eyeHex = eyeHex || 0x111111;
  const cv = document.createElement('canvas'); cv.width = cv.height = 8;
  const x  = cv.getContext('2d');
  const sk = new THREE.Color(skinHex);
  x.fillStyle = '#' + sk.getHexString(); x.fillRect(0,0,8,8);
  const dk = new THREE.Color(skinHex).lerp(new THREE.Color(0x000000), 0.22);
  x.fillStyle = '#' + dk.getHexString(); x.fillRect(2,5,4,1);    // snout shadow
  const ey = new THREE.Color(eyeHex);
  x.fillStyle = '#' + ey.getHexString(); x.fillRect(1,2,2,2); x.fillRect(5,2,2,2); // eyes
  x.fillStyle = '#ffffff'; x.fillRect(2,2,1,1); x.fillRect(6,2,1,1);               // glints
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  return new THREE.MeshLambertMaterial({ map: tex });
}

const C_PALETTES = {
  pig:       { skin:0xFFB6C1, snout:0xFF91A4, dark:0xE87070 },
  horse:     { coat:0x8B4513, mane:0x4A1A00,  hoof:0x2F1B00 },
  unicorn:   { coat:0xF0F0FF, mane:0xFF69B4,  horn:0xFFD700 },
  cerberus:  { fur:0x2F2F2F,  eyes:0xFF0000,  fang:0xFFFFFF },
  sphinx:    { body:0xDAA520, head:0xF4C87A,  dark:0xB8860B },
  chimera:   { lion:0xDAA520, snake:0x228B22, goat:0x8B7355 },
  minotaur:  { skin:0x8B6914, bull:0x4A2F00,  horn:0xFFF8DC },
  medusa:    { skin:0x7CFC00, snake:0x228B22, eye:0xFF0000  },
  satyr:     { skin:0xDEB887, fur:0x8B4513,   horn:0x654321 },
  cyclops:   { skin:0x6B8E23, cloth:0x8B7355, eye:0xFFD700  },
  cyclops2:  { skin:0x808000, cloth:0x556B2F, eye:0xFF4500  },
  dragon:    { scale:0x1A6B1A,belly:0x5C8A3C, horn:0xFFD700 },
  griffin:   { eagle:0x8B6914,lion:0xDAA520,  beak:0xFFD700 },
  phoenix_m: { fire:0xFF4500, gold:0xFFD700,  dark:0xCC2200 },
  butterfly: { wing1:0xFF6B35,wing2:0xFFD700, body:0x2F1B00 },
  harpy:     { skin:0xDEB887, feather:0x4A4A00,claw:0xDAA520},
  hydra:     { scale:0x006400,belly:0x228B22, eye:0xFF0000  },
  dolphin:   { top:0x708090,  belly:0xF0F8FF, fin:0x4F6070  },
  fish:      { scale:0xFF7F50,fin:0xFFD700,   eye:0x000000  },
  mermaid:   { skin:0xFFE4C4, hair:0x00CED1,  tail:0x20B2AA },
  // GOG mythological creatures
  kraken_m:  { body:0x2B0B3D, tentacle:0x4A1259, eye:0xFF2200, sucker:0x8B3A8B, belly:0x3D1A54 },
  kir_deer_m:{ coat:0xDAA520, belly:0xFFE4B5, antler:0xB8860B, hoof:0x654321, eye:0x4169E1 },
  manticore_m:{ lion:0xCC8800, mane:0x8B4513, wing:0x3B1A1A, tail:0x6B2222, sting:0x1A1A1A, face:0xDEB887 },
  phoenix_g: { fire:0xFF4500, gold:0xFFD700, ember:0xFF2200, wing:0xFF8C00, tail:0xFFFF00, core:0xFFA500 },
  pegasus_m: { coat:0xF5F5FF, mane:0xE8E8FF, wing:0xFFFFFF, hoof:0xC0C0C0, eye:0x4169E1 },
};

function buildCreatureBody(def) {
  const s = def.scale;
  const pal = C_PALETTES[def.id] || {};
  const group = new THREE.Group();
  const ud = group.userData;

  // Helper: head with pixel-art face on +Z face (index 4)
  function mkHead(geo, skinCol, eyeCol) {
    const m = shadedMat(skinCol);
    m[4] = headTex(skinCol, eyeCol || 0x111111);
    return new THREE.Mesh(geo, m);
  }

  if (def.archetype === 'quadruped') {
    // ── Forward = +Z ─────────────────────────────────
    const bodyCol = pal.coat || pal.body || pal.fur || pal.skin || 0xFFB6C1;
    const headCol = pal.head || pal.skin || bodyCol;
    const legCol  = pal.hoof || pal.dark || pal.fur || 0x5C3010;

    ud.head = mkHead(new THREE.BoxGeometry(0.6*s,0.55*s,0.55*s), headCol);
    ud.head.position.set(0, 0.82*s, 0.5*s);   // ראש ב-+Z
    group.add(ud.head);

    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.5*s, 0.6*s, s), shadedMat(bodyCol));
    ud.body.position.set(0, 0.5*s, 0);         // גוף לאורך Z
    group.add(ud.body);

    const legGeo = new THREE.BoxGeometry(0.22*s, 0.48*s, 0.22*s);
    const lm = shadedMat(legCol);
    ud.legFL = new THREE.Mesh(legGeo, lm); ud.legFL.position.set(+0.15*s, 0.04*s, +0.3*s);
    ud.legFR = new THREE.Mesh(legGeo, lm); ud.legFR.position.set(-0.15*s, 0.04*s, +0.3*s);
    ud.legBL = new THREE.Mesh(legGeo, lm); ud.legBL.position.set(+0.15*s, 0.04*s, -0.3*s);
    ud.legBR = new THREE.Mesh(legGeo, lm); ud.legBR.position.set(-0.15*s, 0.04*s, -0.3*s);
    [ud.legFL, ud.legFR, ud.legBL, ud.legBR].forEach(l => group.add(l));

    // זנב
    const qtail = new THREE.Mesh(new THREE.BoxGeometry(0.14*s,0.14*s,0.25*s), shadedMat(legCol));
    qtail.position.set(0, 0.55*s, -0.55*s); group.add(qtail);

    if (def.id === 'unicorn') {
      const horn = new THREE.Mesh(new THREE.BoxGeometry(0.08*s,0.45*s,0.08*s), flatMat(0xFFD700));
      horn.position.set(0, 1.18*s, 0.5*s); group.add(horn);
    }
    if (def.id === 'cerberus') {
      const hGeo = new THREE.BoxGeometry(0.42*s,0.42*s,0.42*s);
      const h2 = mkHead(hGeo, 0x2F2F2F, 0xFF0000); h2.position.set(+0.4*s, 0.9*s, 0.4*s); group.add(h2);
      const h3 = mkHead(hGeo, 0x2F2F2F, 0xFF0000); h3.position.set(-0.4*s, 0.9*s, 0.4*s); group.add(h3);
    }

  } else if (def.archetype === 'biped') {
    // ── Forward = +Z (ביפד כבר נכון) ─────────────────
    const skinCol = pal.skin || 0xDEB887;
    const bodyCol = pal.cloth || pal.bull || skinCol;
    const legCol  = pal.fur   || pal.dark || bodyCol;
    const eyeCol  = pal.eye   || 0x111111;

    ud.head = mkHead(new THREE.BoxGeometry(0.6*s,0.6*s,0.6*s), skinCol, eyeCol);
    ud.head.position.set(0, 1.35*s, 0); group.add(ud.head);

    if (def.id === 'cyclops' || def.id === 'cyclops2') {
      // עין ענקית אחת במרכז
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.32*s,0.32*s,0.07*s), flatMat(pal.eye||0xFFD700));
      eye.position.set(0, 1.4*s, 0.33*s); group.add(eye);
      const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.14*s,0.14*s,0.07*s), flatMat(0x111111));
      pupil.position.set(0, 1.4*s, 0.36*s); group.add(pupil);
    }

    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.6*s,0.72*s,0.38*s), shadedMat(bodyCol));
    ud.body.position.set(0, 0.7*s, 0); group.add(ud.body);

    const armGeo = new THREE.BoxGeometry(0.22*s,0.58*s,0.22*s);
    ud.armL = new THREE.Mesh(armGeo, shadedMat(skinCol)); ud.armL.position.set( 0.45*s, 0.75*s, 0); group.add(ud.armL);
    ud.armR = new THREE.Mesh(armGeo, shadedMat(skinCol)); ud.armR.position.set(-0.45*s, 0.75*s, 0); group.add(ud.armR);

    const legGeo2 = new THREE.BoxGeometry(0.25*s,0.62*s,0.25*s);
    ud.legL = new THREE.Mesh(legGeo2, shadedMat(legCol)); ud.legL.position.set( 0.18*s, 0.05*s, 0); group.add(ud.legL);
    ud.legR = new THREE.Mesh(legGeo2, shadedMat(legCol)); ud.legR.position.set(-0.18*s, 0.05*s, 0); group.add(ud.legR);

    if (def.id === 'minotaur') {
      ud.head.material = shadedMat(0x4A2F00); ud.head.material[4] = headTex(0x4A2F00, 0xFF0000);
      const horn1 = new THREE.Mesh(new THREE.BoxGeometry(0.1*s,0.4*s,0.1*s), flatMat(0xFFF8DC));
      horn1.position.set( 0.2*s, 1.78*s, 0); horn1.rotation.z=-0.3; group.add(horn1);
      const horn2 = horn1.clone(); horn2.position.x=-0.2*s; horn2.rotation.z=0.3; group.add(horn2);
    }
    if (def.id === 'medusa') {
      for (let i=0;i<6;i++) {
        const sn = new THREE.Mesh(new THREE.BoxGeometry(0.1*s,0.35*s,0.1*s), shadedMat(0x228B22));
        const a=(i/6)*Math.PI*2;
        sn.position.set(Math.cos(a)*0.28*s, 1.74*s, Math.sin(a)*0.28*s); group.add(sn);
      }
    }
    if (def.id === 'satyr') {
      const hc = shadedMat(0x654321);
      const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.1*s,0.28*s,0.1*s),hc); h1.position.set( 0.16*s,1.75*s,0); group.add(h1);
      const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.1*s,0.28*s,0.1*s),hc); h2.position.set(-0.16*s,1.75*s,0); group.add(h2);
      ud.legL.material = shadedMat(0x8B4513);
      ud.legR.material = shadedMat(0x8B4513);
    }

  } else if (def.archetype === 'flying') {
    // ── Forward = +Z ─────────────────────────────────
    const bodyCol = pal.scale || pal.fire || pal.feather || pal.eagle || 0x4A8A4A;
    const wingCol = pal.wing1 || pal.feather || pal.dark || bodyCol;
    const headCol = pal.lion  || pal.gold    || bodyCol;

    ud.head = mkHead(new THREE.BoxGeometry(0.55*s,0.5*s,0.5*s), headCol);
    ud.head.position.set(0, 0.28*s, 0.52*s);   // ראש ב-+Z
    group.add(ud.head);

    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.42*s,0.5*s,0.9*s), shadedMat(bodyCol));
    group.add(ud.body);

    // זנב ב--Z
    const ftail = new THREE.Mesh(new THREE.BoxGeometry(0.2*s,0.18*s,0.35*s), shadedMat(wingCol));
    ftail.position.set(0, 0, -0.6*s); group.add(ftail);

    // כנפיים ב-±X (forward=+Z → כנפיים יוצאות לצדדים)
    if (def.id === 'butterfly') {
      ud.wingL = new THREE.Mesh(new THREE.BoxGeometry(0.75*s,0.85*s,0.06*s), flatMat(pal.wing1||0xFF6B35));
      ud.wingR = new THREE.Mesh(new THREE.BoxGeometry(0.75*s,0.85*s,0.06*s), flatMat(pal.wing2||0xFFD700));
    } else {
      ud.wingL = new THREE.Mesh(new THREE.BoxGeometry(0.95*s,0.12*s,0.5*s), shadedMat(wingCol));
      ud.wingR = new THREE.Mesh(new THREE.BoxGeometry(0.95*s,0.12*s,0.5*s), shadedMat(wingCol));
    }
    ud.wingL.position.set(+0.72*s, 0.22*s, 0);  // כנף שמאל ב-+X
    ud.wingR.position.set(-0.72*s, 0.22*s, 0);  // כנף ימין ב--X
    group.add(ud.wingL); group.add(ud.wingR);

    if (def.id === 'hydra') {
      for (let i=0;i<3;i++) {
        const nk = new THREE.Mesh(new THREE.BoxGeometry(0.18*s,0.45*s,0.18*s), shadedMat(0x006400));
        const h  = mkHead(new THREE.BoxGeometry(0.3*s,0.3*s,0.3*s), 0x006400, 0xFF0000);
        const ox = (i-1)*0.4;
        nk.position.set(ox*s, 0.55*s, 0.38*s); group.add(nk);
        h.position.set(ox*s,  0.88*s, 0.55*s);  group.add(h);
      }
    }

  } else if (def.archetype === 'aquatic') {
    if (def.id === 'mermaid') {
      // ── Mermaid: biped upper + fishtail ─────────────
      const skinCol = pal.skin||0xFFE4C4;
      ud.head = mkHead(new THREE.BoxGeometry(0.5*s,0.5*s,0.5*s), skinCol);
      ud.head.position.set(0, 1.3*s, 0); group.add(ud.head);
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52*s,0.3*s,0.52*s), shadedMat(pal.hair||0x00CED1));
      hair.position.set(0, 1.27*s, -0.1*s); group.add(hair);
      ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.5*s,0.62*s,0.32*s), shadedMat(skinCol));
      ud.body.position.set(0, 0.74*s, 0); group.add(ud.body);
      ud.armL = new THREE.Mesh(new THREE.BoxGeometry(0.18*s,0.52*s,0.18*s), shadedMat(skinCol));
      ud.armL.position.set( 0.38*s, 0.78*s, 0); group.add(ud.armL);
      ud.armR = new THREE.Mesh(new THREE.BoxGeometry(0.18*s,0.52*s,0.18*s), shadedMat(skinCol));
      ud.armR.position.set(-0.38*s, 0.78*s, 0); group.add(ud.armR);
      ud.tail = new THREE.Mesh(new THREE.BoxGeometry(0.44*s,0.72*s,0.22*s), shadedMat(pal.tail||0x20B2AA));
      ud.tail.position.set(0, 0.08*s, 0); group.add(ud.tail);
      const mfin = new THREE.Mesh(new THREE.BoxGeometry(0.72*s,0.15*s,0.1*s), shadedMat(pal.tail||0x20B2AA));
      mfin.position.set(0, -0.28*s, 0); group.add(mfin);
    } else {
      // ── Dolphin / Fish — Forward = +Z ───────────────
      const bodyCol = pal.top||pal.scale||0x708090;
      const finCol  = pal.fin||0x4F6070;
      const bellyCol = pal.belly || new THREE.Color(bodyCol).lerp(new THREE.Color(0xffffff),0.35).getHex();
      ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.42*s,0.4*s,1.1*s), shadedMat(bodyCol));
      group.add(ud.body);
      // חרטום ב-+Z
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.22*s,0.22*s,0.32*s), shadedMat(bellyCol));
      nose.position.set(0, 0, +0.68*s); group.add(nose);
      // סנפיר עליון
      const topFin = new THREE.Mesh(new THREE.BoxGeometry(0.09*s,0.32*s,0.25*s), shadedMat(finCol));
      topFin.position.set(0, 0.3*s, 0.1*s); group.add(topFin);
      // זנב ב--Z
      ud.tail = new THREE.Mesh(new THREE.BoxGeometry(0.48*s,0.1*s,0.32*s), shadedMat(finCol));
      ud.tail.position.set(0, 0, -0.68*s); group.add(ud.tail);
      // כנפיים צדדיות קטנות
      const sideF = new THREE.Mesh(new THREE.BoxGeometry(0.3*s,0.08*s,0.22*s), shadedMat(finCol));
      sideF.position.set(+0.28*s, 0, 0.1*s); group.add(sideF);
      const sideF2 = sideF.clone(); sideF2.position.x = -0.28*s; group.add(sideF2);
      if (def.id === 'fish') {
        const eyeM = new THREE.Mesh(new THREE.BoxGeometry(0.08*s,0.08*s,0.06*s), flatMat(0x111111));
        eyeM.position.set(+0.22*s, 0.1*s, 0.5*s); group.add(eyeM);
        const eyeM2 = eyeM.clone(); eyeM2.position.x = -0.22*s; group.add(eyeM2);
      }
    }

  } else if (def.archetype === 'kraken') {
    // ── Kraken: massive sea monster with tentacles ──────
    const bodyCol = pal.body || 0x2B0B3D;
    const tentCol = pal.tentacle || 0x4A1259;
    const bellyCol = pal.belly || 0x3D1A54;

    // Large bulbous head/mantle
    ud.head = mkHead(new THREE.BoxGeometry(0.9*s, 0.8*s, 0.85*s), bodyCol, pal.eye||0xFF2200);
    ud.head.position.set(0, 0.6*s, 0);
    group.add(ud.head);

    // Two big menacing eyes on sides
    const bigEye1 = new THREE.Mesh(new THREE.BoxGeometry(0.25*s,0.2*s,0.08*s), flatMat(pal.eye||0xFF2200));
    bigEye1.position.set(+0.38*s, 0.7*s, 0.35*s); group.add(bigEye1);
    const pupil1 = new THREE.Mesh(new THREE.BoxGeometry(0.1*s,0.12*s,0.08*s), flatMat(0x111111));
    pupil1.position.set(+0.38*s, 0.7*s, 0.39*s); group.add(pupil1);
    const bigEye2 = bigEye1.clone(); bigEye2.position.x = -0.38*s; group.add(bigEye2);
    const pupil2 = pupil1.clone(); pupil2.position.x = -0.38*s; group.add(pupil2);

    // Body/mantle
    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.75*s, 0.55*s, 0.7*s), shadedMat(bellyCol));
    ud.body.position.set(0, 0.05*s, 0);
    group.add(ud.body);

    // 8 tentacles hanging down in a circle
    ud.tentacles = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tx = Math.cos(a) * 0.35 * s;
      const tz = Math.sin(a) * 0.35 * s;
      // Upper tentacle segment
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.16*s, 0.55*s, 0.16*s), shadedMat(tentCol));
      t1.position.set(tx, -0.35*s, tz);
      t1.rotation.z = Math.cos(a) * 0.25;
      t1.rotation.x = -Math.sin(a) * 0.25;
      group.add(t1);
      // Lower tentacle tip (thinner)
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.1*s, 0.4*s, 0.1*s), shadedMat(tentCol));
      t2.position.set(tx * 1.4, -0.82*s, tz * 1.4);
      t2.rotation.z = Math.cos(a) * 0.45;
      t2.rotation.x = -Math.sin(a) * 0.45;
      group.add(t2);
      // Suckers (dots on tentacles)
      const suck = new THREE.Mesh(new THREE.BoxGeometry(0.06*s,0.06*s,0.06*s), flatMat(pal.sucker||0x8B3A8B));
      suck.position.set(tx*1.1, -0.5*s, tz*1.1); group.add(suck);
      ud.tentacles.push(t1, t2);
    }

  } else if (def.archetype === 'manticore') {
    // ── Manticore: lion body + bat wings + scorpion tail + human-like face ──
    const lionCol = pal.lion || 0xCC8800;
    const maneCol = pal.mane || 0x8B4513;
    const wingCol = pal.wing || 0x3B1A1A;
    const tailCol = pal.tail || 0x6B2222;
    const faceCol = pal.face || 0xDEB887;

    // Lion body
    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.6*s, 0.6*s, 1.05*s), shadedMat(lionCol));
    ud.body.position.set(0, 0.5*s, 0);
    group.add(ud.body);

    // Human-like face head
    ud.head = mkHead(new THREE.BoxGeometry(0.6*s, 0.58*s, 0.55*s), faceCol, 0xFF0000);
    ud.head.position.set(0, 0.92*s, 0.55*s);
    group.add(ud.head);

    // Mane around head
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.75*s, 0.65*s, 0.4*s), shadedMat(maneCol));
    mane.position.set(0, 0.9*s, 0.3*s); group.add(mane);

    // Rows of sharp teeth
    const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.35*s, 0.08*s, 0.06*s), flatMat(0xFFFFFF));
    teeth.position.set(0, 0.68*s, 0.78*s); group.add(teeth);

    // 4 lion legs
    const legGeo = new THREE.BoxGeometry(0.22*s, 0.48*s, 0.22*s);
    const lm = shadedMat(lionCol);
    ud.legFL = new THREE.Mesh(legGeo, lm); ud.legFL.position.set(+0.2*s, 0.04*s, +0.35*s);
    ud.legFR = new THREE.Mesh(legGeo, lm); ud.legFR.position.set(-0.2*s, 0.04*s, +0.35*s);
    ud.legBL = new THREE.Mesh(legGeo, lm); ud.legBL.position.set(+0.2*s, 0.04*s, -0.35*s);
    ud.legBR = new THREE.Mesh(legGeo, lm); ud.legBR.position.set(-0.2*s, 0.04*s, -0.35*s);
    [ud.legFL, ud.legFR, ud.legBL, ud.legBR].forEach(l => group.add(l));

    // Bat wings (dark, angular)
    ud.wingL = new THREE.Mesh(new THREE.BoxGeometry(1.0*s, 0.14*s, 0.6*s), shadedMat(wingCol));
    ud.wingR = new THREE.Mesh(new THREE.BoxGeometry(1.0*s, 0.14*s, 0.6*s), shadedMat(wingCol));
    ud.wingL.position.set(+0.75*s, 0.7*s, -0.05*s);
    ud.wingR.position.set(-0.75*s, 0.7*s, -0.05*s);
    group.add(ud.wingL); group.add(ud.wingR);
    // Wing membrane details
    const memL = new THREE.Mesh(new THREE.BoxGeometry(0.65*s, 0.06*s, 0.35*s), shadedMat(wingCol));
    memL.position.set(+1.1*s, 0.6*s, 0.05*s); group.add(memL);
    const memR = memL.clone(); memR.position.x = -1.1*s; group.add(memR);

    // Scorpion tail — arched segments
    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.15*s, 0.15*s, 0.35*s), shadedMat(tailCol));
    seg1.position.set(0, 0.7*s, -0.65*s); seg1.rotation.x = -0.3; group.add(seg1);
    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.13*s, 0.13*s, 0.3*s), shadedMat(tailCol));
    seg2.position.set(0, 0.95*s, -0.85*s); seg2.rotation.x = -0.6; group.add(seg2);
    const seg3 = new THREE.Mesh(new THREE.BoxGeometry(0.11*s, 0.11*s, 0.25*s), shadedMat(tailCol));
    seg3.position.set(0, 1.2*s, -0.9*s); seg3.rotation.x = -1.0; group.add(seg3);
    // Stinger
    const sting = new THREE.Mesh(new THREE.BoxGeometry(0.08*s, 0.2*s, 0.08*s), flatMat(pal.sting||0x1A1A1A));
    sting.position.set(0, 1.42*s, -0.82*s); group.add(sting);

  } else if (def.archetype === 'phoenix') {
    // ── Phoenix: majestic fire bird ─────────────────────
    const fireCol = pal.fire || 0xFF4500;
    const goldCol = pal.gold || 0xFFD700;
    const emberCol = pal.ember || 0xFF2200;
    const wingCol = pal.wing || 0xFF8C00;
    const tailCol = pal.tail || 0xFFFF00;
    const coreCol = pal.core || 0xFFA500;

    // Elegant bird head
    ud.head = mkHead(new THREE.BoxGeometry(0.45*s, 0.42*s, 0.42*s), goldCol, 0xFF0000);
    ud.head.position.set(0, 0.38*s, 0.55*s);
    group.add(ud.head);
    // Crest/crown of flames on head
    const crest1 = new THREE.Mesh(new THREE.BoxGeometry(0.06*s, 0.25*s, 0.06*s), flatMat(fireCol));
    crest1.position.set(0, 0.68*s, 0.55*s); group.add(crest1);
    const crest2 = new THREE.Mesh(new THREE.BoxGeometry(0.06*s, 0.2*s, 0.06*s), flatMat(emberCol));
    crest2.position.set(+0.1*s, 0.63*s, 0.52*s); crest2.rotation.z = -0.3; group.add(crest2);
    const crest3 = crest2.clone(); crest3.position.x = -0.1*s; crest3.rotation.z = 0.3; group.add(crest3);

    // Beak
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.12*s, 0.1*s, 0.18*s), flatMat(0xFF6600));
    beak.position.set(0, 0.3*s, 0.72*s); group.add(beak);

    // Body - glowing fire core
    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.45*s, 0.45*s, 0.85*s), shadedMat(coreCol));
    group.add(ud.body);

    // Fire wings — large and flowing
    ud.wingL = new THREE.Mesh(new THREE.BoxGeometry(1.15*s, 0.12*s, 0.65*s), shadedMat(wingCol));
    ud.wingR = new THREE.Mesh(new THREE.BoxGeometry(1.15*s, 0.12*s, 0.65*s), shadedMat(wingCol));
    ud.wingL.position.set(+0.82*s, 0.18*s, 0);
    ud.wingR.position.set(-0.82*s, 0.18*s, 0);
    group.add(ud.wingL); group.add(ud.wingR);
    // Wing flame tips
    const ftipL = new THREE.Mesh(new THREE.BoxGeometry(0.4*s,0.08*s,0.35*s), flatMat(fireCol));
    ftipL.position.set(+1.35*s, 0.15*s, 0); group.add(ftipL);
    const ftipR = ftipL.clone(); ftipR.position.x = -1.35*s; group.add(ftipR);

    // Long flowing tail of flames
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.2*s, 0.16*s, 0.4*s), shadedMat(fireCol));
    t1.position.set(0, 0, -0.6*s); group.add(t1);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.25*s, 0.12*s, 0.35*s), shadedMat(tailCol));
    t2.position.set(0, -0.05*s, -0.9*s); group.add(t2);
    const t3 = new THREE.Mesh(new THREE.BoxGeometry(0.18*s, 0.1*s, 0.3*s), shadedMat(emberCol));
    t3.position.set(0, -0.1*s, -1.15*s); group.add(t3);
    // Side tail feathers
    const tf1 = new THREE.Mesh(new THREE.BoxGeometry(0.12*s,0.08*s,0.3*s), flatMat(goldCol));
    tf1.position.set(+0.15*s, -0.05*s, -0.95*s); tf1.rotation.y = 0.3; group.add(tf1);
    const tf2 = tf1.clone(); tf2.position.x = -0.15*s; tf2.rotation.y = -0.3; group.add(tf2);

  } else if (def.archetype === 'pegasus') {
    // ── Pegasus: white winged horse ─────────────────────
    const coatCol = pal.coat || 0xF5F5FF;
    const maneCol = pal.mane || 0xE8E8FF;
    const wingCol = pal.wing || 0xFFFFFF;
    const hoofCol = pal.hoof || 0xC0C0C0;

    // Horse head
    ud.head = mkHead(new THREE.BoxGeometry(0.55*s, 0.52*s, 0.55*s), coatCol, pal.eye||0x4169E1);
    ud.head.position.set(0, 0.88*s, 0.55*s);
    group.add(ud.head);

    // Mane flowing down neck
    const maneTop = new THREE.Mesh(new THREE.BoxGeometry(0.12*s, 0.3*s, 0.5*s), shadedMat(maneCol));
    maneTop.position.set(0, 1.02*s, 0.25*s); group.add(maneTop);

    // Horse body
    ud.body = new THREE.Mesh(new THREE.BoxGeometry(0.5*s, 0.58*s, 1.0*s), shadedMat(coatCol));
    ud.body.position.set(0, 0.5*s, 0);
    group.add(ud.body);

    // 4 horse legs with silver hooves
    const legGeo = new THREE.BoxGeometry(0.2*s, 0.48*s, 0.2*s);
    const lm = shadedMat(coatCol);
    ud.legFL = new THREE.Mesh(legGeo, lm); ud.legFL.position.set(+0.15*s, 0.04*s, +0.32*s);
    ud.legFR = new THREE.Mesh(legGeo, lm); ud.legFR.position.set(-0.15*s, 0.04*s, +0.32*s);
    ud.legBL = new THREE.Mesh(legGeo, lm); ud.legBL.position.set(+0.15*s, 0.04*s, -0.32*s);
    ud.legBR = new THREE.Mesh(legGeo, lm); ud.legBR.position.set(-0.15*s, 0.04*s, -0.32*s);
    [ud.legFL, ud.legFR, ud.legBL, ud.legBR].forEach(l => group.add(l));
    // Silver hooves
    for (const leg of [ud.legFL, ud.legFR, ud.legBL, ud.legBR]) {
      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.22*s,0.08*s,0.22*s), flatMat(hoofCol));
      hoof.position.set(leg.position.x, -0.15*s, leg.position.z); group.add(hoof);
    }

    // Large feathered wings
    ud.wingL = new THREE.Mesh(new THREE.BoxGeometry(1.2*s, 0.14*s, 0.6*s), shadedMat(wingCol));
    ud.wingR = new THREE.Mesh(new THREE.BoxGeometry(1.2*s, 0.14*s, 0.6*s), shadedMat(wingCol));
    ud.wingL.position.set(+0.85*s, 0.72*s, 0);
    ud.wingR.position.set(-0.85*s, 0.72*s, 0);
    group.add(ud.wingL); group.add(ud.wingR);
    // Wing feather details
    const feathL = new THREE.Mesh(new THREE.BoxGeometry(0.5*s,0.08*s,0.4*s), shadedMat(maneCol));
    feathL.position.set(+1.35*s, 0.68*s, 0); group.add(feathL);
    const feathR = feathL.clone(); feathR.position.x = -1.35*s; group.add(feathR);

    // Flowing tail
    const ptail = new THREE.Mesh(new THREE.BoxGeometry(0.14*s, 0.14*s, 0.4*s), shadedMat(maneCol));
    ptail.position.set(0, 0.55*s, -0.65*s); group.add(ptail);
  }

  // ── Kir Deer special parts (within quadruped) ─────────
  if (def.id === 'kir_deer_m') {
    // Large golden antlers (branching)
    const antCol = C_PALETTES.kir_deer_m.antler;
    // Main antler shafts
    const antL = new THREE.Mesh(new THREE.BoxGeometry(0.08*s,0.5*s,0.08*s), flatMat(antCol));
    antL.position.set(+0.18*s, 1.3*s, 0.5*s); antL.rotation.z = -0.2; group.add(antL);
    const antR = new THREE.Mesh(new THREE.BoxGeometry(0.08*s,0.5*s,0.08*s), flatMat(antCol));
    antR.position.set(-0.18*s, 1.3*s, 0.5*s); antR.rotation.z = 0.2; group.add(antR);
    // Branches (left)
    const brL1 = new THREE.Mesh(new THREE.BoxGeometry(0.06*s,0.25*s,0.06*s), flatMat(antCol));
    brL1.position.set(+0.3*s, 1.45*s, 0.5*s); brL1.rotation.z = -0.5; group.add(brL1);
    const brL2 = new THREE.Mesh(new THREE.BoxGeometry(0.06*s,0.2*s,0.06*s), flatMat(antCol));
    brL2.position.set(+0.22*s, 1.55*s, 0.45*s); brL2.rotation.z = -0.8; group.add(brL2);
    // Branches (right)
    const brR1 = new THREE.Mesh(new THREE.BoxGeometry(0.06*s,0.25*s,0.06*s), flatMat(antCol));
    brR1.position.set(-0.3*s, 1.45*s, 0.5*s); brR1.rotation.z = 0.5; group.add(brR1);
    const brR2 = new THREE.Mesh(new THREE.BoxGeometry(0.06*s,0.2*s,0.06*s), flatMat(antCol));
    brR2.position.set(-0.22*s, 1.55*s, 0.45*s); brR2.rotation.z = 0.8; group.add(brR2);
    // Golden glow spot on forehead
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.1*s,0.1*s,0.06*s), flatMat(0xFFD700));
    glow.position.set(0, 0.95*s, 0.78*s); group.add(glow);
  }

  return group;
}

export function spawnCreature(defId, atPos = null, silent = false) {
  const def = CREATURE_DEFS.find(d => d.id === defId);
  if (!def) return;

  const group = buildCreatureBody(def);
  // Receive-only: many sub-meshes per creature (body, limbs, wings, horns)
  // would dominate the shadow pass if they all cast. They still look lit
  // correctly because they receive shadows from terrain around them.
  enableShadows(group, { cast: false });

  let sx, sz;
  let sy = 1;
  if (atPos) {
    // Precise placement via F key — use provided position
    sx = atPos.x; sz = atPos.z;
    for (let y = 20; y >= 0; y--) {
      if (hasBlock(Math.floor(sx), y, Math.floor(sz))) { sy = y + 1; break; }
    }
  } else {
    // Random spawn near player (god abilities / library direct-click fallback)
    const px = player.pos.x, pz = player.pos.z;
    sx = px + (Math.random() - 0.5) * 10;
    sz = pz + (Math.random() - 0.5) * 10;
    for (let y = 20; y >= 0; y--) {
      if (hasBlock(Math.floor(sx), y, Math.floor(sz))) { sy = y + 1; break; }
    }
  }
  const floatY = def.floatH ? sy + def.floatH : sy + 0.35 * def.scale;
  group.position.set(sx, floatY, sz);
  scene.add(group);

  const c = {
    group, def,
    hp: def.hp || 3,             // HP למערכת קרב
    vx: (Math.random() - 0.5) * 1.5,
    vz: (Math.random() - 0.5) * 1.5,
    baseY: floatY,
    phase: Math.random() * Math.PI * 2,
    state: 'wander',
    stateTimer: 0,
    walkT: 0,
  };
  creatures.push(c);
  // Tag all meshes so raycasting can navigate back to the creature object
  c.group.traverse(o => { if (o.isMesh) o.userData.creatureRef = c; });
  if (!silent) { playTone(550, .15, 'sine'); showInfo(`${def.e} ${def.n} נוסף לעולם!`); }
  return c;
}

export function updateCreatures(dt) {
  const t = performance.now() / 1000;
  creatures.forEach(c => {
    const { group, def } = c;
    const ud = group.userData;
    const isFlying = def.archetype === 'flying' || def.archetype === 'aquatic'
                   || def.archetype === 'kraken' || def.archetype === 'manticore'
                   || def.archetype === 'phoenix' || def.archetype === 'pegasus';

    // ── מכונת מצבים ──────────────────────────────────
    c.stateTimer -= dt;
    if (c.stateTimer <= 0) {
      const r = Math.random();
      if      (r < 0.50) { c.state = 'wander'; c.stateTimer = 3 + Math.random() * 5; }
      else if (r < 0.75) { c.state = 'idle';   c.stateTimer = 2 + Math.random() * 3; }
      else               { c.state = 'eat';    c.stateTimer = 1.5 + Math.random() * 2; }

      if (c.state === 'wander') {
        const spd = isFlying ? 2.5 : 1.8;
        c.vx = (Math.random() - 0.5) * spd;
        c.vz = (Math.random() - 0.5) * spd;
      } else {
        c.vx = 0; c.vz = 0;
      }
    }

    // ── תנועה ────────────────────────────────────────
    const nx = group.position.x + c.vx * dt;
    const nz = group.position.z + c.vz * dt;
    if (nx > 0 && nx < state.worldSZ) group.position.x = nx;
    if (nz > 0 && nz < state.worldSZ) group.position.z = nz;

    // ── סיבוב לכיוון תנועה ──────────────────────────
    if (Math.abs(c.vx) + Math.abs(c.vz) > 0.05) {
      const targetYaw = Math.atan2(c.vx, c.vz);
      let dy = targetYaw - group.rotation.y;
      dy = ((dy + Math.PI * 3) % (Math.PI * 2)) - Math.PI; // shortest arc
      group.rotation.y += dy * 0.1;
    }

    // ── Y: קרקע / ריחוף ──────────────────────────────
    if (!isFlying) {
      let gy = 1;
      for (let y = 20; y >= 0; y--) {
        if (hasBlock(Math.floor(group.position.x), y, Math.floor(group.position.z))) { gy = y + 1; break; }
      }
      c.baseY = gy + 0.35 * def.scale;
      group.position.y = c.baseY;
    } else {
      group.position.y = c.baseY + Math.sin(t * 1.3 + c.phase) * 0.38;
    }

    // ── אנימציית הליכה ───────────────────────────────
    const moving = Math.abs(c.vx) + Math.abs(c.vz) > 0.08;
    c.walkT += moving ? dt * 6 : 0;
    const w = Math.sin(c.walkT);

    if (def.archetype === 'quadruped') {
      // זוגות אלכסוניים: FL+BR ביחד, FR+BL הפוך — הליכה טבעית
      if (ud.legFL) ud.legFL.rotation.x = -w * 0.65;
      if (ud.legBR) ud.legBR.rotation.x = -w * 0.65;
      if (ud.legFR) ud.legFR.rotation.x = +w * 0.65;
      if (ud.legBL) ud.legBL.rotation.x = +w * 0.65;
      if (ud.body)  ud.body.position.y   = 0.5 * def.scale + Math.abs(w) * 0.04 * def.scale;

    } else if (def.archetype === 'biped') {
      if (ud.legL) ud.legL.rotation.x =  w * 0.7;
      if (ud.legR) ud.legR.rotation.x = -w * 0.7;
      if (ud.armL) ud.armL.rotation.x = -w * 0.5;
      if (ud.armR) ud.armR.rotation.x =  w * 0.5;

    } else if (def.archetype === 'flying') {
      const wf = Math.sin(t * 3.2 + c.phase);
      // כנפיים ב-±X → rotation.z מניד את הקצוות למעלה/מטה
      if (ud.wingL) ud.wingL.rotation.z = +wf * 0.55;
      if (ud.wingR) ud.wingR.rotation.z = -wf * 0.55;

    } else if (def.archetype === 'aquatic') {
      const wf = Math.sin(t * 2 + c.phase);
      // גוף לאורך Z → rotation.y = התנדנדות צידה (כמו דולפין)
      group.rotation.y += (wf * 0.12 - group.rotation.y) * 0.15;
      if (ud.tail) ud.tail.rotation.y = wf * 0.45;
      if (ud.armL) { ud.armL.rotation.x = wf * 0.4; ud.armR.rotation.x = -wf * 0.4; }

    } else if (def.archetype === 'kraken') {
      // Tentacle swaying animation
      const wf = Math.sin(t * 1.5 + c.phase);
      if (ud.tentacles) {
        ud.tentacles.forEach((tn, i) => {
          tn.rotation.z += Math.sin(t * 2.0 + i * 0.8) * 0.008;
          tn.rotation.x += Math.cos(t * 1.8 + i * 0.6) * 0.008;
        });
      }
      // Gentle body bob
      group.position.y = c.baseY + Math.sin(t * 0.8 + c.phase) * 0.25;

    } else if (def.archetype === 'manticore') {
      // Quadruped legs + wing flapping
      if (ud.legFL) ud.legFL.rotation.x = -w * 0.65;
      if (ud.legBR) ud.legBR.rotation.x = -w * 0.65;
      if (ud.legFR) ud.legFR.rotation.x = +w * 0.65;
      if (ud.legBL) ud.legBL.rotation.x = +w * 0.65;
      const wf = Math.sin(t * 2.8 + c.phase);
      if (ud.wingL) ud.wingL.rotation.z = +wf * 0.4;
      if (ud.wingR) ud.wingR.rotation.z = -wf * 0.4;

    } else if (def.archetype === 'phoenix') {
      // Fire bird — wing flapping + gentle body glow effect via position
      const wf = Math.sin(t * 3.5 + c.phase);
      if (ud.wingL) ud.wingL.rotation.z = +wf * 0.6;
      if (ud.wingR) ud.wingR.rotation.z = -wf * 0.6;
      // Slight rising/falling like flames
      group.position.y = c.baseY + Math.sin(t * 1.8 + c.phase) * 0.3;

    } else if (def.archetype === 'pegasus') {
      // Winged horse — quadruped legs + wing flapping
      if (ud.legFL) ud.legFL.rotation.x = -w * 0.55;
      if (ud.legBR) ud.legBR.rotation.x = -w * 0.55;
      if (ud.legFR) ud.legFR.rotation.x = +w * 0.55;
      if (ud.legBL) ud.legBL.rotation.x = +w * 0.55;
      const wf = Math.sin(t * 3.0 + c.phase);
      if (ud.wingL) ud.wingL.rotation.z = +wf * 0.5;
      if (ud.wingR) ud.wingR.rotation.z = -wf * 0.5;
    }

    // ── אנימציית אכילה / מנוחה ──────────────────────
    if (ud.head) {
      if (c.state === 'eat' && !isFlying) {
        ud.head.rotation.x = Math.sin(t * 4) * 0.3;
        ud.head.rotation.y *= 0.9;
      } else if (c.state === 'idle') {
        ud.head.rotation.y = Math.sin(t * 0.9 + c.phase) * 0.45;
        ud.head.rotation.x *= 0.85;
      } else {
        ud.head.rotation.x *= 0.85;
        ud.head.rotation.y *= 0.85;
      }
    }
  });
}
