import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera } from '../render/scene.js';
import { WEAPON_DEFS, playerCostume } from './costume.js';
import { GOD_STYLES, _hexDarken } from './body.js';

// ── First-person hands (children of camera, always on top) ──
export function createFPHands(god) {
  if (state.fpHands) { camera.remove(state.fpHands); state.fpHands = null; }
  if (!god) return;

  const style = GOD_STYLES[god.id] || { skin:'#F5CBA7', pants:'#1A237E' };
  const cloth = god.color || '#4488ff';

  // If armor is equipped, use armor color for sleeve/gauntlet
  const _FP_ARMOR = {
    stone:'#808080', gold:'#DAA520', diamond:'#4FC3F7',
    royal:'#6A1B9A', dark:'#212121', angel:'#F5F5F5'
  };
  const armorCol = playerCostume.armor ? (_FP_ARMOR[playerCostume.armor] || null) : null;

  // Materials rendered on top of everything (depthTest off)
  const mkMat = color => new THREE.MeshLambertMaterial({ color, depthTest: false, depthWrite: false });
  const skinMat   = armorCol ? mkMat(armorCol) : mkMat(style.skin);
  const sleeveMat = armorCol ? mkMat(_hexDarken(armorCol, 0.8)) : mkMat(cloth);
  const darkSkin  = armorCol ? mkMat(_hexDarken(armorCol, 0.6)) : mkMat(_hexDarken(style.skin, 0.80));

  const group = new THREE.Group();

  // ── Minecraft-style: יד ימין בלבד, פינה ימין-למטה, מוטה פנימה ──
  // FOV 75° אנכי, z=-0.50 → visible y ≈ ±0.38, visible x ≈ ±0.68 (16:9)
  // יד ימין: x=+0.46 (76% ימינה), y=-0.32 (84% למטה) → נראת בפינה כמו MC
  // rotation.z = -0.28 → הטיה פנימה ~16° (הכתף יוצאת מהמסך, האגרוף נראה)
  function makeArm(side) {
    const g = new THREE.Group();
    // Upper arm (sleeve) — mostly off-screen, just the bottom edge visible
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), sleeveMat);
    upper.position.y = 0;
    // Forearm (skin colour)
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.10), skinMat);
    lower.position.y = -0.19;
    // Fist
    const fist  = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.11), darkSkin);
    fist.position.y = -0.32;
    g.add(upper, lower, fist);

    if (side > 0) {
      // יד ימין — פינה ימין-למטה, מוטה ~16° פנימה
      g.position.set(0.46, -0.32, -0.50);
      g.rotation.z = -0.28;
    } else {
      // יד שמאל — מוסתרת (כמו מיינקראפט)
      g.visible = false;
      g.position.set(-0.46, -0.32, -0.50);
      g.rotation.z = 0.28;
    }
    g.name = side > 0 ? 'fpRightArm' : 'fpLeftArm';
    return g;
  }

  const rArm = makeArm( 1);
  const lArm = makeArm(-1);
  group.add(rArm, lArm);

  // Ensure the whole group renders over world geometry
  group.renderOrder = 9999;
  group.traverse(o => { if (o.isMesh) { o.renderOrder = 9999; o.material.depthTest = false; o.material.depthWrite = false; } });

  camera.add(group);
  state.fpHands = group;
}

// ── FP Body overlay (legs) ─────────────────────────────
// מחובר למצלמה — תמיד בתחתית המסך, מציג רגליים+חגורה כאילו מסתכלים מהראש.
// FOV 75° אנכי, z=-0.50 → visible y ≈ ±0.38.
// חגורה ב-y=-0.18, ירכיים ב-y=-0.28, שוקיים ב-y=-0.37 (כמעט בקצה).
export function createFPBody(god) {
  if (state.fpBody) { camera.remove(state.fpBody); state.fpBody = null; }
  if (!god) return;

  const style  = GOD_STYLES[god.id] || { skin:'#F5CBA7', hair:'#5D4037', pants:'#1A237E' };
  const cloth  = god.color || '#4488ff';
  const boot   = 0x2C1A0E;

  const mkMat = col => new THREE.MeshLambertMaterial({ color: col, depthTest:false, depthWrite:false });
  const mk = (geo, col) => {
    const m = new THREE.Mesh(geo, mkMat(col));
    m.renderOrder = 998;
    return m;
  };

  const group = new THREE.Group();

  // חגורה / חלק תחתון של החולצה
  const belt = mk(new THREE.BoxGeometry(0.30, 0.07, 0.05), cloth);
  belt.position.set(0, -0.175, -0.50);
  group.add(belt);

  // כל רגל = pivot בירך → ירך → שוק → נעל
  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.105, -0.215, -0.50);
    pivot.name = side > 0 ? 'fpRLeg' : 'fpLLeg';

    const thigh = mk(new THREE.BoxGeometry(0.13, 0.13, 0.07), style.pants);
    thigh.position.y = -0.065;

    const shin  = mk(new THREE.BoxGeometry(0.11, 0.12, 0.06), style.pants);
    shin.position.y = -0.185;

    const shoe  = mk(new THREE.BoxGeometry(0.12, 0.05, 0.09), boot);
    shoe.position.set(0, -0.27, 0.015); // נעל קצת קדימה
    pivot.add(thigh, shin, shoe);
    return pivot;
  }

  group.add(makeLeg(-1), makeLeg(1));

  group.traverse(o => {
    if (o.isMesh) { o.renderOrder = 998; o.material.depthTest = false; o.material.depthWrite = false; }
  });

  camera.add(group);
  state.fpBody = group;
  group.visible = false;
}

// ── FP Weapon mesh ─────────────────────────────────────
// Builds a weapon mesh on the right arm based on playerCostume.weapon.
// Called by updateCostumeHUD() whenever equipment changes.
export function updateFPWeapon() {
  if (!state.fpHands) return;
  const rArm = state.fpHands.getObjectByName('fpRightArm');
  if (!rArm) return;
  // Remove existing weapon mesh
  const old = rArm.getObjectByName('fpWeapon');
  if (old) rArm.remove(old);

  const wDef = WEAPON_DEFS.find(d => d.id === playerCostume.weapon);
  if (!wDef) return;

  const wg = new THREE.Group(); wg.name = 'fpWeapon';
  const mk = (geo, col) => {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color: col, depthTest: false, depthWrite: false}));
    m.renderOrder = 999;
    return m;
  };

  // מיקומים יחסיים לקבוצת הזרוע (arm group) במצב FP.
  // הזרוע עומדת ב-y=0.05 (מצלמה). אגרוף ב-y_rel=-0.27 → abs y=-0.22.
  // טווח נראות: ±0.34. נשקים מוצבים מה"אגרוף" כלפי מעלה.
  if (wDef.id === 'sword') {
    // ── חרב ארוכה ────────────────────────────────────────
    const pommel = mk(new THREE.BoxGeometry(0.06, 0.04, 0.06), 0x5D4037);
    pommel.position.y = -0.30;
    const grip   = mk(new THREE.BoxGeometry(0.04, 0.14, 0.04), 0x8B4513);
    grip.position.y   = -0.21;
    const guardL = mk(new THREE.BoxGeometry(0.09, 0.03, 0.04), 0xFFD700);
    guardL.position.set(-0.10, -0.12, 0);
    const guardR = mk(new THREE.BoxGeometry(0.09, 0.03, 0.04), 0xFFD700);
    guardR.position.set(+0.10, -0.12, 0);
    const ricasso = mk(new THREE.BoxGeometry(0.038, 0.07, 0.038), 0xE8E8E8);
    ricasso.position.y = -0.05;
    const blade  = mk(new THREE.BoxGeometry(0.026, 0.52, 0.026), 0xDDDDDD);  // ארוך פי 2
    blade.position.y  = +0.22;
    const tip    = mk(new THREE.BoxGeometry(0.014, 0.10, 0.014), 0xBBBBBB);
    tip.position.y    = +0.50;
    wg.add(pommel, grip, guardL, guardR, ricasso, blade, tip);

  } else if (wDef.id === 'axe') {
    // ── גרזן ─────────────────────────────────────────────
    const shaft  = mk(new THREE.BoxGeometry(0.05, 0.32, 0.05), 0x8B4513);
    shaft.position.y  = -0.10;                            // עוקץ עולה מהאגרוף
    const headB  = mk(new THREE.BoxGeometry(0.20, 0.16, 0.05), 0x607D8B);
    headB.position.set(0.07, +0.08, 0);                   // ראש הגרזן — רחב
    const edge   = mk(new THREE.BoxGeometry(0.06, 0.20, 0.04), 0x90A4AE);
    edge.position.set(0.17, +0.06, 0);                    // להב חד בצד
    const spike  = mk(new THREE.BoxGeometry(0.06, 0.05, 0.04), 0x78909C);
    spike.position.set(0.04, +0.18, 0);                   // קרן עליונה
    wg.add(shaft, headB, edge, spike);

  } else if (wDef.id === 'bow') {
    // ── קשת עם חץ ────────────────────────────────────────
    const grip   = mk(new THREE.BoxGeometry(0.05, 0.12, 0.04), 0x8B6914);
    grip.position.y = -0.04;                              // אחיזה מרכזית
    // זרועות קשת (מסועפות החוצה)
    const upArm  = mk(new THREE.BoxGeometry(0.038, 0.17, 0.04), 0x7A5C10);
    upArm.position.y = +0.16; upArm.rotation.x = 0.22;   // כלפי מעלה + נוטה
    const dnArm  = mk(new THREE.BoxGeometry(0.038, 0.17, 0.04), 0x7A5C10);
    dnArm.position.y = -0.24; dnArm.rotation.x = -0.22;  // כלפי מטה + נוטה
    const upTip  = mk(new THREE.BoxGeometry(0.03, 0.07, 0.03), 0x6B5010);
    upTip.position.y = +0.26; upTip.rotation.x = 0.45;
    const dnTip  = mk(new THREE.BoxGeometry(0.03, 0.07, 0.03), 0x6B5010);
    dnTip.position.y = -0.34; dnTip.rotation.x = -0.45;
    // מיתר
    const string = mk(new THREE.BoxGeometry(0.006, 0.54, 0.006), 0xF5DEB3);
    string.position.set(-0.05, -0.04, 0);
    // חץ (לאורך ציר ה-Z — כיוון הכוונת)
    const shaft2 = mk(new THREE.BoxGeometry(0.012, 0.012, 0.30), 0xD2691E);
    shaft2.position.set(-0.02, -0.04, -0.06);
    const head2  = mk(new THREE.BoxGeometry(0.028, 0.028, 0.07), 0x9E9E9E);
    head2.position.set(-0.02, -0.04, +0.11);              // ראש חץ מתכתי
    const flt1   = mk(new THREE.BoxGeometry(0.06, 0.025, 0.01), 0xFF5252);
    flt1.position.set(-0.02, -0.01, -0.20);               // נוצה אנכית
    const flt2   = mk(new THREE.BoxGeometry(0.01, 0.06, 0.01), 0xFF5252);
    flt2.position.set(-0.02, -0.04, -0.20);               // נוצה אופקית
    wg.add(grip, upArm, dnArm, upTip, dnTip, string, shaft2, head2, flt1, flt2);

  } else if (wDef.id === 'staff') {
    // ── שרביט ────────────────────────────────────────────
    const staff  = mk(new THREE.BoxGeometry(0.05, 0.40, 0.05), 0x6A1B9A);
    staff.position.y  = -0.04;                            // עמוד שרביט
    const band1  = mk(new THREE.BoxGeometry(0.065, 0.03, 0.065), 0xAA00FF);
    band1.position.y  = +0.12;                            // חגורת עיטור
    const band2  = mk(new THREE.BoxGeometry(0.065, 0.03, 0.065), 0xAA00FF);
    band2.position.y  = +0.18;
    const orb    = mk(new THREE.BoxGeometry(0.11, 0.11, 0.11), 0xE040FB);
    orb.position.y    = +0.24;                            // כדור כוח בראש
    const glow   = mk(new THREE.BoxGeometry(0.07, 0.07, 0.07), 0xFFFFFF);
    glow.position.y   = +0.24;                            // ניצוץ לבן במרכז
    wg.add(staff, band1, band2, orb, glow);

  } else if (wDef.id === 'trident') {
    // ── תלת-שיניים ───────────────────────────────────────
    const pole   = mk(new THREE.BoxGeometry(0.04, 0.36, 0.04), 0x546E7A);
    pole.position.y   = -0.05;                            // מוט
    const collar = mk(new THREE.BoxGeometry(0.07, 0.04, 0.07), 0x78909C);
    collar.position.y = +0.14;                            // אוגן
    // שלוש שיניים — אמצעית ארוכה
    const prongs = [[-0.07, 0.10], [0, 0.14], [0.07, 0.10]];
    prongs.forEach(([x, h]) => {
      const p = mk(new THREE.BoxGeometry(0.025, h, 0.025), 0x90CAF9);
      p.position.set(x, +0.18 + h / 2, 0);
      wg.add(p);
    });
    wg.add(pole, collar);
  }

  wg.traverse(o => {
    if (o.isMesh) { o.renderOrder = 9999; o.material.depthTest = false; o.material.depthWrite = false; }
  });
  rArm.add(wg);
}

// ── נשק על גוף הדמות (מבט שלישי) ─────────────────────
// מצמיד נשק לזרוע הימנית של playerBody כדי שיהיה נראה מבחוץ.
export function updateBodyWeapon() {
  if (!state.playerBody) return;
  const rArm = state.playerBody.userData.rArm;
  if (!rArm) return;

  // הסר נשק ישן
  const old = rArm.getObjectByName('bodyWeapon');
  if (old) rArm.remove(old);

  const wDef = WEAPON_DEFS.find(d => d.id === playerCostume.weapon);
  if (!wDef) return;

  const wg = new THREE.Group(); wg.name = 'bodyWeapon';
  const mk = (geo, col) => new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col }));

  // הנשק תלוי מהאגרוף כלפי מטה (y=-0.30 הוא מרכז האגרוף בזרוע).
  if (wDef.id === 'sword') {
    // ── חרב ארוכה (גוף) ──────────────────────────────────
    const pommel = mk(new THREE.BoxGeometry(0.07, 0.05, 0.07), 0x5D4037);
    pommel.position.y = -0.28;
    const grip   = mk(new THREE.BoxGeometry(0.05, 0.16, 0.05), 0x8B4513);
    grip.position.y   = -0.38;
    const guardL = mk(new THREE.BoxGeometry(0.11, 0.04, 0.05), 0xFFD700);
    guardL.position.set(-0.12, -0.47, 0);
    const guardR = mk(new THREE.BoxGeometry(0.11, 0.04, 0.05), 0xFFD700);
    guardR.position.set(+0.12, -0.47, 0);
    const blade  = mk(new THREE.BoxGeometry(0.036, 0.72, 0.036), 0xDDDDDD);  // ארוך פי 1.6
    blade.position.y  = -0.86;
    const tip    = mk(new THREE.BoxGeometry(0.020, 0.14, 0.020), 0xBBBBBB);
    tip.position.y    = -1.25;
    wg.add(pommel, grip, guardL, guardR, blade, tip);

  } else if (wDef.id === 'axe') {
    // ── גרזן (גוף) ───────────────────────────────────────
    const shaft  = mk(new THREE.BoxGeometry(0.06, 0.48, 0.06), 0x8B4513);
    shaft.position.y  = -0.54;
    const headB  = mk(new THREE.BoxGeometry(0.24, 0.19, 0.06), 0x607D8B);
    headB.position.set(0.08, -0.33, 0);
    const edge   = mk(new THREE.BoxGeometry(0.07, 0.24, 0.05), 0x90A4AE);
    edge.position.set(0.19, -0.35, 0);
    const spike  = mk(new THREE.BoxGeometry(0.07, 0.06, 0.05), 0x78909C);
    spike.position.set(0.06, -0.24, 0);
    wg.add(shaft, headB, edge, spike);

  } else if (wDef.id === 'bow') {
    // ── קשת עם חץ (גוף) ──────────────────────────────────
    const grip   = mk(new THREE.BoxGeometry(0.05, 0.14, 0.05), 0x8B6914);
    grip.position.y = -0.36;
    const upArm  = mk(new THREE.BoxGeometry(0.04, 0.20, 0.045), 0x7A5C10);
    upArm.position.y = -0.22; upArm.rotation.x = 0.22;
    const dnArm  = mk(new THREE.BoxGeometry(0.04, 0.20, 0.045), 0x7A5C10);
    dnArm.position.y = -0.51; dnArm.rotation.x = -0.22;
    const upTip  = mk(new THREE.BoxGeometry(0.035, 0.08, 0.035), 0x6B5010);
    upTip.position.y = -0.12; upTip.rotation.x = 0.45;
    const dnTip  = mk(new THREE.BoxGeometry(0.035, 0.08, 0.035), 0x6B5010);
    dnTip.position.y = -0.62; dnTip.rotation.x = -0.45;
    const string = mk(new THREE.BoxGeometry(0.007, 0.58, 0.007), 0xF5DEB3);
    string.position.set(-0.05, -0.37, 0);
    // חץ לאורך Z (כיוון הכוונת)
    const shft   = mk(new THREE.BoxGeometry(0.014, 0.014, 0.34), 0xD2691E);
    shft.position.set(-0.02, -0.37, -0.10);
    const aHead  = mk(new THREE.BoxGeometry(0.032, 0.032, 0.08), 0x9E9E9E);
    aHead.position.set(-0.02, -0.37, +0.09);
    const flt1   = mk(new THREE.BoxGeometry(0.07, 0.03, 0.01), 0xFF5252);
    flt1.position.set(-0.02, -0.33, -0.26);
    const flt2   = mk(new THREE.BoxGeometry(0.01, 0.07, 0.01), 0xFF5252);
    flt2.position.set(-0.02, -0.37, -0.26);
    wg.add(grip, upArm, dnArm, upTip, dnTip, string, shft, aHead, flt1, flt2);

  } else if (wDef.id === 'staff') {
    // ── שרביט (גוף) ──────────────────────────────────────
    const staff  = mk(new THREE.BoxGeometry(0.06, 0.56, 0.06), 0x6A1B9A);
    staff.position.y  = -0.55;
    const band1  = mk(new THREE.BoxGeometry(0.08, 0.04, 0.08), 0xAA00FF);
    band1.position.y  = -0.30;
    const band2  = mk(new THREE.BoxGeometry(0.08, 0.04, 0.08), 0xAA00FF);
    band2.position.y  = -0.38;
    const orb    = mk(new THREE.BoxGeometry(0.13, 0.13, 0.13), 0xE040FB);
    orb.position.y    = -0.23;
    const glow   = mk(new THREE.BoxGeometry(0.08, 0.08, 0.08), 0xFFFFFF);
    glow.position.y   = -0.23;
    wg.add(staff, band1, band2, orb, glow);

  } else if (wDef.id === 'trident') {
    // ── תלת-שיניים (גוף) ─────────────────────────────────
    const pole   = mk(new THREE.BoxGeometry(0.05, 0.52, 0.05), 0x546E7A);
    pole.position.y   = -0.56;
    const collar = mk(new THREE.BoxGeometry(0.08, 0.05, 0.08), 0x78909C);
    collar.position.y = -0.31;
    const prongs = [[-0.08, 0.12], [0, 0.17], [0.08, 0.12]];
    prongs.forEach(([x, h]) => {
      const p = mk(new THREE.BoxGeometry(0.03, h, 0.03), 0x90CAF9);
      p.position.set(x, -0.31 + h / 2, 0);
      wg.add(p);
    });
    wg.add(pole, collar);
  }
  rArm.add(wg);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
