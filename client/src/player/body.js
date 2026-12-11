import * as THREE from 'three';
import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { enableShadows } from '../world/instanced-blocks.js';
import { playerCostume } from './costume.js';
import { roundRect } from './first-person.js';

// ── Local player body (shown in 3rd-person modes) ──────────

// Per-god skin/hair/pants colours
export const GOD_STYLES = {
  zeus:       { skin:'#F5CBA7', hair:'#E0E0E0', pants:'#1A237E' },
  apollo:     { skin:'#F0C485', hair:'#D4A017', pants:'#1B5E20' },
  athena:     { skin:'#E8B89A', hair:'#3E2723', pants:'#1A237E' },
  artemis:    { skin:'#D4A574', hair:'#2C1810', pants:'#1B5E20' },
  ares:       { skin:'#C9956B', hair:'#1A0A00', pants:'#B71C1C' },
  hermes:     { skin:'#F5DEB3', hair:'#8B6914', pants:'#4A148C' },
  poseidon:   { skin:'#B8D4E8', hair:'#1A237E', pants:'#0D47A1' },
  hephaestus: { skin:'#8D6E63', hair:'#212121', pants:'#4E342E' },
  aphrodite:  { skin:'#FADADD', hair:'#FFD700', pants:'#880E4F' },
  dionysus:   { skin:'#F5CBA7', hair:'#212121', pants:'#6A1B9A' },
  demeter:    { skin:'#DEBA8B', hair:'#795548', pants:'#1B5E20' },
  hades:      { skin:'#D7CCC8', hair:'#111111', pants:'#212121' },
  hera:       { skin:'#F5E6D8', hair:'#4A148C', pants:'#880E4F' },
  hecate:     { skin:'#E8D5E0', hair:'#000000', pants:'#311B92' },
};

// Darken/lighten a '#rrggbb' hex colour by factor f (0.8 = 20% darker, 1.2 = 20% lighter)
export function _hexDarken(hex, f) {
  const v = parseInt((hex || '#888888').replace('#',''), 16);
  const r = Math.min(255, Math.round(((v >> 16) & 0xFF) * f));
  const g = Math.min(255, Math.round(((v >>  8) & 0xFF) * f));
  const b = Math.min(255, Math.round((v & 0xFF) * f));
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// 8×8 pixelated material from a draw callback
function _pixMat8(drawFn, opts) {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  drawFn(c.getContext('2d'));
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter  = THREE.NearestFilter;
  return new THREE.MeshLambertMaterial({ map: tex, ...(opts || {}) });
}

export function createGodBody(god) {
  if (state.playerBody) { scene.remove(state.playerBody); state.playerBody = null; }
  if (!god) return;

  const style      = GOD_STYLES[god.id] || { skin:'#F5CBA7', hair:'#5D4037', pants:'#1A237E' };
  const cloth      = god.color || '#4488ff';
  const clothDark  = _hexDarken(cloth, 0.68);
  const skinDark   = _hexDarken(style.skin, 0.82);
  const pantsDark  = _hexDarken(style.pants, 0.68);
  const hairDark   = _hexDarken(style.hair, 0.72);
  const boot       = '#2C1A0E';

  // ── Armor colour scheme (baked into body materials) ──
  const _ARMOR_COLORS = {
    stone:   { plate:'#808080', trim:'#606060', accent:'#9E9E9E' },
    gold:    { plate:'#DAA520', trim:'#B8860B', accent:'#FFD700' },
    diamond: { plate:'#4FC3F7', trim:'#0288D1', accent:'#B3E5FC' },
    royal:   { plate:'#6A1B9A', trim:'#4A148C', accent:'#FFD700' },
    dark:    { plate:'#212121', trim:'#111111', accent:'#B71C1C' },
    angel:   { plate:'#F5F5F5', trim:'#E0E0E0', accent:'#FFD700' },
  };
  const armorId = playerCostume.armor;
  const ac = armorId ? (_ARMOR_COLORS[armorId] || _ARMOR_COLORS.stone) : null;
  // If we have armor, use it for torso/arms/legs instead of cloth/pants
  const torsoColor    = ac ? ac.plate : cloth;
  const torsoDark     = ac ? ac.trim  : clothDark;
  const legColor      = ac ? _hexDarken(ac.plate, 0.85) : style.pants;
  const legColorDark  = ac ? _hexDarken(ac.trim, 0.85)  : pantsDark;
  const armColor      = ac ? ac.plate : cloth;
  const armColorDark  = ac ? ac.trim  : clothDark;
  const accentColor   = ac ? ac.accent : _hexDarken(cloth, 0.5);

  const group = new THREE.Group();
  const mk = (geo, col) => new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col }));

  // ── HEAD ──────────────────────────────────────────────────
  const faceMat = _pixMat8(ctx => {
    ctx.fillStyle = style.skin; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = style.hair;
    ctx.fillRect(0, 0, 8, 1);
    ctx.fillRect(0, 1, 2, 1); ctx.fillRect(6, 1, 2, 1);
    ctx.fillStyle = '#1A0A00'; ctx.fillRect(1, 3, 2, 2); ctx.fillRect(5, 3, 2, 2);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(2, 3, 1, 1); ctx.fillRect(6, 3, 1, 1);
    ctx.fillStyle = skinDark; ctx.fillRect(3, 5, 2, 1);
    ctx.fillStyle = '#A04030'; ctx.fillRect(2, 6, 4, 1);
    ctx.fillStyle = '#1A0A00'; ctx.fillRect(2, 6, 1, 1); ctx.fillRect(5, 6, 1, 1);
  });
  const hairSideMat = _pixMat8(ctx => {
    ctx.fillStyle = style.hair; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = hairDark;
    for (let x = 0; x < 8; x += 2) ctx.fillRect(x, 0, 1, 3);
    ctx.fillStyle = style.skin; ctx.fillRect(0, 3, 8, 5);
    ctx.fillStyle = hairDark;   ctx.fillRect(0, 3, 8, 1);
  });
  const hairTopMat = _pixMat8(ctx => {
    ctx.fillStyle = style.hair; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = hairDark;
    for (let y = 0; y < 8; y += 2) ctx.fillRect(0, y, 8, 1);
  });
  const hairBackMat = _pixMat8(ctx => {
    ctx.fillStyle = style.hair; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = hairDark;
    for (let x = 0; x < 8; x++) ctx.fillRect(x, x % 3, 1, 1);
  });
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.5),
    [hairSideMat, hairSideMat, hairTopMat,
     new THREE.MeshLambertMaterial({ color: style.skin }),
     faceMat, hairBackMat]
  );
  head.position.y = 1.55;
  group.add(head);
  group.userData.headMesh = head;

  // ── TORSO (uses armor color if equipped) ────────────────
  const shirtFront = _pixMat8(ctx => {
    ctx.fillStyle = torsoColor; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = torsoDark; ctx.fillRect(2, 0, 4, 1);
    // Armor pattern: horizontal plates
    if (ac) {
      ctx.fillStyle = torsoDark;
      for (let y = 1; y < 8; y += 2) ctx.fillRect(0, y, 8, 1);
      // Center emblem
      ctx.fillStyle = accentColor; ctx.fillRect(3, 2, 2, 2);
    } else {
      ctx.fillStyle = accentColor;
      for (let y = 2; y < 7; y += 2) ctx.fillRect(3, y, 2, 1);
    }
  });
  const shirtSide = _pixMat8(ctx => {
    ctx.fillStyle = torsoDark; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = _hexDarken(torsoColor, 0.55);
    for (let y = 0; y < 8; y += 3) ctx.fillRect(0, y, 8, 1);
  });
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.70, 0.24),
    [shirtSide, shirtSide,
     new THREE.MeshLambertMaterial({ color: torsoDark }),
     new THREE.MeshLambertMaterial({ color: torsoDark }),
     shirtFront, shirtSide]
  );
  torso.position.y = 0.92;
  group.add(torso);

  // ── Shoulder pads (only with armor) ─────────────────────
  if (ac) {
    const shoulderL = mk(new THREE.BoxGeometry(0.28, 0.14, 0.28), ac.plate);
    shoulderL.position.set(0.34, 1.25, 0); group.add(shoulderL);
    const shoulderR = mk(new THREE.BoxGeometry(0.28, 0.14, 0.28), ac.plate);
    shoulderR.position.set(-0.34, 1.25, 0); group.add(shoulderR);
    // Shoulder spikes/accents
    const spikeL = mk(new THREE.BoxGeometry(0.10, 0.10, 0.10), ac.accent);
    spikeL.position.set(0.34, 1.35, 0); group.add(spikeL);
    const spikeR = mk(new THREE.BoxGeometry(0.10, 0.10, 0.10), ac.accent);
    spikeR.position.set(-0.34, 1.35, 0); group.add(spikeR);
    // Belt
    const belt = mk(new THREE.BoxGeometry(0.50, 0.08, 0.30), ac.trim);
    belt.position.set(0, 0.58, 0); group.add(belt);
    const buckle = mk(new THREE.BoxGeometry(0.10, 0.10, 0.06), ac.accent);
    buckle.position.set(0, 0.58, 0.15); group.add(buckle);
  }

  // ── ARMS (armor colored if equipped) ────────────────────
  const sleeveMat = _pixMat8(ctx => {
    ctx.fillStyle = armColor; ctx.fillRect(0, 0, 8, 4);
    if (ac) {
      ctx.fillStyle = armColorDark;
      for (let y = 0; y < 4; y += 2) ctx.fillRect(0, y, 8, 1);
      ctx.fillStyle = armColor; ctx.fillRect(0, 4, 8, 4);
    } else {
      ctx.fillStyle = style.skin; ctx.fillRect(0, 3, 8, 5);
      ctx.fillStyle = skinDark;
      for (let x = 0; x < 8; x += 2) ctx.fillRect(x, 4, 1, 1);
    }
  });
  const armSideMat = _pixMat8(ctx => {
    ctx.fillStyle = armColorDark; ctx.fillRect(0, 0, 8, 4);
    if (ac) {
      ctx.fillStyle = armColor; ctx.fillRect(0, 4, 8, 4);
    } else {
      ctx.fillStyle = skinDark; ctx.fillRect(0, 3, 8, 5);
    }
  });
  const armMats = [armSideMat, armSideMat,
    new THREE.MeshLambertMaterial({ color: armColor }),
    new THREE.MeshLambertMaterial({ color: ac ? armColor : style.skin }),
    sleeveMat, armSideMat];

  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.60, 0.19), armMats);
  rArm.position.set(0.315, 0.92, 0);
  group.add(rArm);

  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.60, 0.19), armMats);
  lArm.position.set(-0.315, 0.92, 0);
  group.add(lArm);

  // ── LEGS (armor colored if equipped) ────────────────────
  const legFront = _pixMat8(ctx => {
    ctx.fillStyle = legColor; ctx.fillRect(0, 0, 8, 6);
    ctx.fillStyle = legColorDark;
    for (let y = 0; y < 6; y += 3) ctx.fillRect(0, y, 8, 1);
    if (ac) {
      // Armored boots
      ctx.fillStyle = _hexDarken(ac.trim, 0.7); ctx.fillRect(0, 6, 8, 2);
    } else {
      ctx.fillStyle = boot; ctx.fillRect(0, 6, 8, 2);
    }
  });
  const legBack = _pixMat8(ctx => {
    ctx.fillStyle = legColorDark; ctx.fillRect(0, 0, 8, 6);
    if (ac) {
      ctx.fillStyle = _hexDarken(ac.trim, 0.5); ctx.fillRect(0, 6, 8, 2);
    } else {
      ctx.fillStyle = _hexDarken(boot, 0.7); ctx.fillRect(0, 6, 8, 2);
    }
  });
  const bootColor = ac ? _hexDarken(ac.trim, 0.7) : boot;
  const legMats = [legBack, legBack,
    new THREE.MeshLambertMaterial({ color: legColor }),
    new THREE.MeshLambertMaterial({ color: bootColor }),
    legFront, legBack];

  const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.66, 0.20), legMats);
  rLeg.position.set(0.115, 0.33, 0);
  group.add(rLeg);

  const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.66, 0.20), legMats);
  lLeg.position.set(-0.115, 0.33, 0);
  group.add(lLeg);

  // ── GOD-SPECIFIC HELMET / ACCESSORIES ───────────────────
  const godId = god.id;
  if (godId === 'zeus') {
    // Golden crown with lightning spikes
    const crown = mk(new THREE.BoxGeometry(0.56, 0.08, 0.56), 0xFFD700);
    crown.position.set(0, 1.84, 0); group.add(crown);
    for (let i = 0; i < 5; i++) {
      const spike = mk(new THREE.BoxGeometry(0.06, 0.18, 0.06), 0xFFD700);
      const a = (i / 5) * Math.PI * 2;
      spike.position.set(Math.cos(a)*0.22, 2.0, Math.sin(a)*0.22); group.add(spike);
    }
    const gemTop = mk(new THREE.BoxGeometry(0.08, 0.08, 0.08), 0xFFFF00);
    gemTop.position.set(0, 2.1, 0); group.add(gemTop);
  } else if (godId === 'poseidon') {
    // Sea crown with coral spikes
    const crown = mk(new THREE.BoxGeometry(0.56, 0.10, 0.56), 0x0277BD);
    crown.position.set(0, 1.84, 0); group.add(crown);
    const s1 = mk(new THREE.BoxGeometry(0.08, 0.20, 0.08), 0x00BCD4);
    s1.position.set(0, 1.98, 0.22); group.add(s1);
    const s2 = mk(new THREE.BoxGeometry(0.08, 0.16, 0.08), 0x00ACC1);
    s2.position.set(0.20, 1.96, 0.10); group.add(s2);
    const s3 = mk(new THREE.BoxGeometry(0.08, 0.16, 0.08), 0x00ACC1);
    s3.position.set(-0.20, 1.96, 0.10); group.add(s3);
    const pearl = mk(new THREE.BoxGeometry(0.06, 0.06, 0.06), 0xE0F7FA);
    pearl.position.set(0, 2.1, 0.22); group.add(pearl);
  } else if (godId === 'hades') {
    // Dark horned helmet covering the head
    const helm = mk(new THREE.BoxGeometry(0.56, 0.30, 0.56), 0x1A1A1A);
    helm.position.set(0, 1.72, 0); group.add(helm);
    const visor = mk(new THREE.BoxGeometry(0.52, 0.06, 0.06), 0x0D0D0D);
    visor.position.set(0, 1.60, 0.28); group.add(visor);
    // Large horns
    const hornL = mk(new THREE.BoxGeometry(0.08, 0.35, 0.08), 0x333333);
    hornL.position.set(0.24, 2.05, 0); hornL.rotation.z = -0.35; group.add(hornL);
    const hornR = mk(new THREE.BoxGeometry(0.08, 0.35, 0.08), 0x333333);
    hornR.position.set(-0.24, 2.05, 0); hornR.rotation.z = 0.35; group.add(hornR);
    // Horn tips
    const tipL = mk(new THREE.BoxGeometry(0.05, 0.14, 0.05), 0x555555);
    tipL.position.set(0.34, 2.30, 0); tipL.rotation.z = -0.5; group.add(tipL);
    const tipR = mk(new THREE.BoxGeometry(0.05, 0.14, 0.05), 0x555555);
    tipR.position.set(-0.34, 2.30, 0); tipR.rotation.z = 0.5; group.add(tipR);
    // Red eye slits
    const eyeL = mk(new THREE.BoxGeometry(0.06, 0.03, 0.04), 0xFF0000);
    eyeL.position.set(0.10, 1.62, 0.29); group.add(eyeL);
    const eyeR = mk(new THREE.BoxGeometry(0.06, 0.03, 0.04), 0xFF0000);
    eyeR.position.set(-0.10, 1.62, 0.29); group.add(eyeR);
  } else if (godId === 'ares') {
    // Spartan war helmet with large crest
    const helm = mk(new THREE.BoxGeometry(0.56, 0.26, 0.56), 0x8B0000);
    helm.position.set(0, 1.74, 0); group.add(helm);
    const crest = mk(new THREE.BoxGeometry(0.08, 0.35, 0.50), 0xFF0000);
    crest.position.set(0, 2.04, 0); group.add(crest);
    // Face guard
    const guardL = mk(new THREE.BoxGeometry(0.06, 0.20, 0.06), 0x6B0000);
    guardL.position.set(0.22, 1.55, 0.22); group.add(guardL);
    const guardR = mk(new THREE.BoxGeometry(0.06, 0.20, 0.06), 0x6B0000);
    guardR.position.set(-0.22, 1.55, 0.22); group.add(guardR);
  } else if (godId === 'athena') {
    // Wisdom helm with owl crest
    const helm = mk(new THREE.BoxGeometry(0.56, 0.22, 0.56), 0x4A148C);
    helm.position.set(0, 1.76, 0); group.add(helm);
    const crest = mk(new THREE.BoxGeometry(0.06, 0.20, 0.30), 0x7B1FA2);
    crest.position.set(0, 1.97, 0); group.add(crest);
    // Owl eye emblems on front
    const owlL = mk(new THREE.BoxGeometry(0.08, 0.08, 0.06), 0xFFD700);
    owlL.position.set(0.12, 1.76, 0.28); group.add(owlL);
    const owlR = mk(new THREE.BoxGeometry(0.08, 0.08, 0.06), 0xFFD700);
    owlR.position.set(-0.12, 1.76, 0.28); group.add(owlR);
    const owlBeak = mk(new THREE.BoxGeometry(0.04, 0.06, 0.06), 0xFFA000);
    owlBeak.position.set(0, 1.72, 0.30); group.add(owlBeak);
  } else if (godId === 'artemis') {
    // Hunter's hood with ears/leaf
    const hood = mk(new THREE.BoxGeometry(0.56, 0.16, 0.56), 0x2E7D32);
    hood.position.set(0, 1.78, 0); group.add(hood);
    const backHood = mk(new THREE.BoxGeometry(0.40, 0.30, 0.14), 0x1B5E20);
    backHood.position.set(0, 1.60, -0.30); group.add(backHood);
    const leaf1 = mk(new THREE.BoxGeometry(0.05, 0.18, 0.10), 0x4CAF50);
    leaf1.position.set(0.22, 1.94, 0); leaf1.rotation.z = -0.4; group.add(leaf1);
    const leaf2 = mk(new THREE.BoxGeometry(0.05, 0.14, 0.08), 0x66BB6A);
    leaf2.position.set(-0.18, 1.90, 0.10); leaf2.rotation.z = 0.3; group.add(leaf2);
  } else if (godId === 'hermes') {
    // Winged helmet
    const helm = mk(new THREE.BoxGeometry(0.54, 0.14, 0.54), 0xE0E0E0);
    helm.position.set(0, 1.78, 0); group.add(helm);
    // Wings (larger, more visible)
    const wL1 = mk(new THREE.BoxGeometry(0.24, 0.16, 0.08), 0xFFFFFF);
    wL1.position.set(0.38, 1.84, 0); wL1.rotation.z = 0.4; group.add(wL1);
    const wL2 = mk(new THREE.BoxGeometry(0.16, 0.10, 0.06), 0xEEEEEE);
    wL2.position.set(0.52, 1.94, 0); wL2.rotation.z = 0.6; group.add(wL2);
    const wR1 = mk(new THREE.BoxGeometry(0.24, 0.16, 0.08), 0xFFFFFF);
    wR1.position.set(-0.38, 1.84, 0); wR1.rotation.z = -0.4; group.add(wR1);
    const wR2 = mk(new THREE.BoxGeometry(0.16, 0.10, 0.06), 0xEEEEEE);
    wR2.position.set(-0.52, 1.94, 0); wR2.rotation.z = -0.6; group.add(wR2);
  } else if (godId === 'hephaestus') {
    // Smith's helmet with visor and fire glow
    const helm = mk(new THREE.BoxGeometry(0.56, 0.22, 0.56), 0x4E342E);
    helm.position.set(0, 1.76, 0); group.add(helm);
    const visor = mk(new THREE.BoxGeometry(0.50, 0.10, 0.08), 0x3E2723);
    visor.position.set(0, 1.62, 0.28); group.add(visor);
    const glow = mk(new THREE.BoxGeometry(0.40, 0.04, 0.04), 0xFF6F00);
    glow.position.set(0, 1.64, 0.30); group.add(glow);
  } else if (godId === 'aphrodite') {
    // Flower crown
    const crown = mk(new THREE.BoxGeometry(0.54, 0.06, 0.54), 0xFFD700);
    crown.position.set(0, 1.82, 0); group.add(crown);
    const colors = [0xFF69B4, 0xFF1493, 0xFFB6C1, 0xFF69B4, 0xFF1493];
    for (let i = 0; i < 5; i++) {
      const flower = mk(new THREE.BoxGeometry(0.08, 0.10, 0.08), colors[i]);
      const a = (i / 5) * Math.PI * 2;
      flower.position.set(Math.cos(a)*0.24, 1.90, Math.sin(a)*0.24); group.add(flower);
    }
  } else if (godId === 'dionysus') {
    // Grape vine crown
    const vine = mk(new THREE.BoxGeometry(0.54, 0.06, 0.54), 0x2E7D32);
    vine.position.set(0, 1.82, 0); group.add(vine);
    const grapes = [[-0.18,0], [0,0.20], [0.18,0], [-0.10,-0.18], [0.10,-0.18]];
    grapes.forEach(([x,z]) => {
      const g = mk(new THREE.BoxGeometry(0.07, 0.07, 0.07), 0x6A1B9A);
      g.position.set(x, 1.88, z); group.add(g);
    });
  } else if (godId === 'demeter') {
    // Wheat crown
    const crown = mk(new THREE.BoxGeometry(0.54, 0.06, 0.54), 0x8D6E63);
    crown.position.set(0, 1.82, 0); group.add(crown);
    for (let i = 0; i < 4; i++) {
      const wheat = mk(new THREE.BoxGeometry(0.04, 0.22, 0.04), 0xFFD54F);
      const a = (i / 4) * Math.PI * 2;
      wheat.position.set(Math.cos(a)*0.22, 1.98, Math.sin(a)*0.22);
      wheat.rotation.z = Math.cos(a) * 0.3;
      group.add(wheat);
    }
  } else if (godId === 'hera') {
    // Royal tiara
    const tiara = mk(new THREE.BoxGeometry(0.54, 0.08, 0.54), 0xFFD700);
    tiara.position.set(0, 1.84, 0); group.add(tiara);
    const topGem = mk(new THREE.BoxGeometry(0.10, 0.14, 0.10), 0xE040FB);
    topGem.position.set(0, 1.96, 0.18); group.add(topGem);
    const sideL = mk(new THREE.BoxGeometry(0.06, 0.10, 0.06), 0xCE93D8);
    sideL.position.set(0.20, 1.92, 0.10); group.add(sideL);
    const sideR = mk(new THREE.BoxGeometry(0.06, 0.10, 0.06), 0xCE93D8);
    sideR.position.set(-0.20, 1.92, 0.10); group.add(sideR);
  } else if (godId === 'hecate') {
    // Mystic hood with moon emblem
    const hood = mk(new THREE.BoxGeometry(0.56, 0.20, 0.56), 0x1A0033);
    hood.position.set(0, 1.76, 0); group.add(hood);
    const moon = mk(new THREE.BoxGeometry(0.10, 0.10, 0.06), 0xCFD8DC);
    moon.position.set(0, 1.88, 0.28); group.add(moon);
    const star1 = mk(new THREE.BoxGeometry(0.05, 0.05, 0.04), 0xFFFF00);
    star1.position.set(0.16, 1.90, 0.26); group.add(star1);
    const star2 = mk(new THREE.BoxGeometry(0.05, 0.05, 0.04), 0xFFFF00);
    star2.position.set(-0.16, 1.90, 0.26); group.add(star2);
  }

  // ── NAME LABEL ────────────────────────────────────────────
  const lblCanvas = document.createElement('canvas');
  lblCanvas.width = 256; lblCanvas.height = 48;
  const lctx = lblCanvas.getContext('2d');
  lctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(lctx, 0, 0, 256, 48, 10); lctx.fill();
  lctx.fillStyle = god.color || '#ffffff';
  lctx.font = 'bold 22px Courier New';
  lctx.textAlign = 'center'; lctx.textBaseline = 'middle';
  lctx.fillText((god.emoji || '') + ' ' + (god.name || ''), 128, 24);
  const lblTex = new THREE.CanvasTexture(lblCanvas);
  const label = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: lblTex, transparent: true, depthTest: false })
  );
  label.scale.set(1.9, 0.36, 1);
  label.position.y = 2.2;
  group.add(label);
  group.userData.labelSprite = label;

  // Animation targets
  group.userData.rArm  = rArm;
  group.userData.lArm  = lArm;
  group.userData.rLeg  = rLeg;
  group.userData.lLeg  = lLeg;
  group.userData.torso = torso;

  group.visible = false; // hidden until a mode sets it visible
  enableShadows(group);
  scene.add(group);
  state.playerBody = group;
}
