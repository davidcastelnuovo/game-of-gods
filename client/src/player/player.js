import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera } from '../render/scene.js';
import { SZ } from '../world/world-store.js';
import { hasBlock, isWaterAt } from '../world/instanced-blocks.js';
import { K } from '../input/keyboard.js';
import { locked } from '../input/pointer-lock.js';
import { SWING_DUR } from './targeting.js';
import { BOW_SHOOT_DUR } from '../combat/arrows.js';
import { playTone } from '../audio/sound.js';
import { wsBroadcastMove } from '../net/websocket.js';

// ── PLAYER ────────────────────────────────────────────
export const PW=0.3, PH=1.8, EYE=1.6;
const GRAVITY=-26, JUMP_V=10, SPEED=5.5, FLY_SPEED=10;
const WATER_GRAVITY=-5, SWIM_SPEED=4, SWIM_SPEED_MULT=0.55; // מים: כבידה עדינה, שחייה, האטה

export const player = {
  pos: new THREE.Vector3(SZ/2, 16, SZ/2),
  vel: new THREE.Vector3(),
  yaw: 0, pitch: 0,
  onGround: false,
  flying: false,
};

// Double-tap Space detection for fly toggle
state.lastSpaceTime = 0;

// Toroidal wrap helpers — wrap block-lookup coordinates to [0, worldSZ)
// so the world tiles seamlessly at its edges.
export function wrapX(x) { const w = state.worldSZ; return ((Math.round(x) % w) + w) % w; }
export function wrapZ(z) { const w = state.worldSZ; return ((Math.round(z) % w) + w) % w; }

// Check if player AABB overlaps any block (uses wrapped coordinates)
function playerOverlaps() {
  const {x,y,z} = player.pos;
  for (const dx of [-PW, PW])
    for (const dz of [-PW, PW])
      for (const dy of [0, PH*.5, PH-0.01])
        if (hasBlock(wrapX(x+dx), y+dy, wrapZ(z+dz))) return true;
  return false;
}

// Check if player is standing on solid ground (uses wrapped coordinates)
function checkGround() {
  const {x,y,z} = player.pos;
  for (const dx of [-PW, PW])
    for (const dz of [-PW, PW])
      if (hasBlock(wrapX(x+dx), y-0.05, wrapZ(z+dz))) return true;
  return false;
}
// בדוק אם השחקן מוצא בתוך מים (רגליים או מותן)
export function playerInWater() {
  const {x, y, z} = player.pos;
  const wx = wrapX(x), wz = wrapZ(z);
  return isWaterAt(wx, y|0, wz) || isWaterAt(wx, (y + PH * 0.4)|0, wz);
}
// בדוק אם ראש השחקן מתחת למים (לאפקט חזותי)
export function playerHeadInWater() {
  const {x, y, z} = player.pos;
  return isWaterAt(wrapX(x), (y + EYE * 0.85)|0, wrapZ(z));
}

export function updatePlayer(dt) {
  const p = player.pos;  // ← declared once here, in scope for the whole function
  const spd = player.flying
    ? FLY_SPEED * (state.selectedGod?.flyMult   ?? 1)
    : SPEED     * (state.selectedGod?.speedMult ?? 1);

  // In fly mode: forward follows camera pitch
  const fwd = player.flying
    ? new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw)*Math.cos(player.pitch))
    : new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const rgt = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const mv  = new THREE.Vector3();

  if (K.KeyW    || K.ArrowUp)    mv.addScaledVector(fwd, 1);
  if (K.KeyS    || K.ArrowDown)  mv.addScaledVector(fwd,-1);
  if (K.KeyA    || K.ArrowLeft)  mv.addScaledVector(rgt,-1);
  if (K.KeyD    || K.ArrowRight) mv.addScaledVector(rgt, 1);
  if (mv.lengthSq() > 0) mv.normalize().multiplyScalar(spd);

  if (player.flying) {
    // ── FLY MODE ──
    player.vel.y = K.Space ? FLY_SPEED : (K.ShiftLeft || K.ShiftRight) ? -FLY_SPEED : mv.y;
    player.vel.x = mv.x;
    player.vel.z = mv.z;

    p.x += player.vel.x * dt;
    if (playerOverlaps()) { p.x -= player.vel.x * dt; }
    p.z += player.vel.z * dt;
    if (playerOverlaps()) { p.z -= player.vel.z * dt; }
    p.y += player.vel.y * dt;
    if (playerOverlaps()) { p.y -= player.vel.y * dt; }

    p.y = Math.max(0, Math.min(40, p.y));

  } else {
    // ── WALK / SWIM MODE ──
    const inWater = playerInWater();
    player.vel.x = mv.x * (inWater ? SWIM_SPEED_MULT : 1);
    player.vel.z = mv.z * (inWater ? SWIM_SPEED_MULT : 1);

    if (inWater) {
      // ── מצב מים: כבידה עדינה + שחייה ──
      player.vel.y += WATER_GRAVITY * dt;              // שקיעה איטית
      player.vel.y = Math.max(player.vel.y, -1.5);     // מהירות שקיעה מקסימלית
      if (K.Space)                         player.vel.y =  SWIM_SPEED; // שחה למעלה
      if (K.ShiftLeft || K.ShiftRight)     player.vel.y = -SWIM_SPEED; // צלול מטה
      player.onGround = false;
    } else {
      // ── קרקע יבשה ──
      // Jump
      if (K.Space && player.onGround) {
        player.vel.y = JUMP_V;
        player.onGround = false;
        playTone(280, .13, 'triangle');
      }

      // Gravity
      if (!player.onGround) {
        player.vel.y = Math.max(player.vel.y + GRAVITY * dt, -40);
      } else {
        if (!checkGround()) player.onGround = false;
        else player.vel.y = 0;
      }
    }

    // ── X ──
    p.x += player.vel.x * dt;
    if (playerOverlaps()) { p.x -= player.vel.x * dt; player.vel.x = 0; }

    // ── Z ──
    p.z += player.vel.z * dt;
    if (playerOverlaps()) { p.z -= player.vel.z * dt; player.vel.z = 0; }

    // ── Y ──
    p.y += player.vel.y * dt;
    if (playerOverlaps()) {
      if (player.vel.y <= 0) {
        p.y = Math.floor(p.y) + 1;
        player.onGround = true;
      } else {
        p.y = Math.floor(p.y + PH) - PH;
      }
      player.vel.y = 0;
    }
  }

  // Toroidal wrap — stepping off one edge puts you on the opposite side
  if (p.x < 0)        p.x += state.worldSZ;
  if (p.x >= state.worldSZ) p.x -= state.worldSZ;
  if (p.z < 0)        p.z += state.worldSZ;
  if (p.z >= state.worldSZ) p.z -= state.worldSZ;
  // Vertical fall-out: respawn at centre (no wrap vertically)
  if (p.y < -5) { p.set(state.worldSZ / 2, 16, state.worldSZ / 2); player.vel.set(0, 0, 0); }

  // ── Body position (always follow player, visibility depends on mode) ──
  if (state.playerBody) {
    state.playerBody.position.set(p.x, p.y, p.z);
    state.playerBody.rotation.y = Math.PI + player.yaw; // face the direction of travel
  }

  // ── Body visibility per mode ──
  // מבט ראשון: מסתירים ראש, גו וזרועות (fpHands במקומן) — רק רגליים נראות בתחתית
  // מבט שלישי: הכל נראה
  if (state.playerBody) {
    state.playerBody.visible = true;
    const fp    = (state.camMode === 0);
    const hd    = state.playerBody.userData.headMesh;
    const lb    = state.playerBody.userData.labelSprite;
    const torso = state.playerBody.userData.torso;
    const rArm  = state.playerBody.userData.rArm;
    const lArm  = state.playerBody.userData.lArm;
    const rLeg  = state.playerBody.userData.rLeg;
    const lLeg  = state.playerBody.userData.lLeg;
    if (hd)    hd.visible    = !fp;   // ראש
    if (lb)    lb.visible    = !fp;   // שם
    if (torso) torso.visible = !fp;   // גו
    if (rArm)  rArm.visible  = !fp;   // זרוע ימין
    if (lArm)  lArm.visible  = !fp;   // זרוע שמאל
    if (rLeg)  rLeg.visible  = !fp;   // רגל ימין — fpBody עושה זאת
    if (lLeg)  lLeg.visible  = !fp;   // רגל שמאל
  }
  // הצג/הסתר fpBody — נראה רק כשמביטים למטה (pitch-based)
  if (state.fpBody) {
    if (state.camMode !== 0 || !locked) {
      state.fpBody.visible = false;
    } else {
      state.fpBody.visible = true;
      // pitch: negative = looking down, positive = looking up
      const PITCH_START = Math.PI * 0.11;   // ~20° — מתחיל להיראות
      const PITCH_FULL  = Math.PI * 0.50;   // ~90° — גלוי לחלוטין
      const pitchClamped = Math.max(0, Math.min(1,
        (-player.pitch - PITCH_START) / (PITCH_FULL - PITCH_START)
      ));
      const pitchFactor = pitchClamped * pitchClamped;

      if (pitchFactor <= 0) {
        state.fpBody.visible = false;
      } else {
        state.fpBody.scale.setScalar(1); // always full scale
        const slideY = (1 - pitchFactor) * (-0.45);
        const t2 = performance.now() / 1000;
        const moving2 = K.KeyW || K.KeyA || K.KeyS || K.KeyD ||
                       K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight;
        const legAmp  = moving2 ? 0.28 : 0;
        const legFreq = 9;
        const lLeg = state.fpBody.getObjectByName('fpLLeg');
        const rLeg = state.fpBody.getObjectByName('fpRLeg');
        if (lLeg) lLeg.rotation.x = Math.sin(t2 * legFreq) * legAmp;
        if (rLeg) rLeg.rotation.x = Math.sin(t2 * legFreq + Math.PI) * legAmp;
        const bob = Math.sin(t2 * legFreq * 2) * (moving2 ? 0.007 : 0);
        state.fpBody.position.y = slideY + bob;
        state.fpBody.position.x = 0;
        state.fpBody.position.z = 0;
      }
    }
  }

  // ── Camera update by mode ──
  if (state.camMode === 0) {
    // 👁️ First-person — rotation order must be set here (not in 3rd-person, where
    //    setting it every frame after lookAt() would silently override the quaternion)
    camera.rotation.order = 'YXZ';
    camera.position.set(p.x, p.y + EYE, p.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

  } else {
    // Full vertical orbit: -0.4 rad (look slightly up) → 1.35 rad (look almost straight down)
    const cp     = Math.max(-0.4, Math.min(1.35, player.pitch));
    const hDist  = Math.cos(cp);   // horizontal reach factor (shrinks as you look down)
    const vOff   = Math.sin(cp);   // vertical offset factor (positive = camera goes UP)
    const tgtY   = p.y + 1.1;     // look-at target: mid-chest / head level

    if (state.camMode === 1) {
      // 🎮 Third-person BACK — orbits behind, distance controlled by scroll wheel
      camera.position.set(
        p.x + Math.sin(player.yaw) * hDist * state.camDist,
        Math.max(p.y + 0.3, tgtY + vOff * state.camDist), // don't go underground
        p.z + Math.cos(player.yaw) * hDist * state.camDist
      );
    } else if (state.camMode === 2) {
      // 🤩 Third-person FRONT — orbits in front
      camera.position.set(
        p.x - Math.sin(player.yaw) * hDist * state.camDist,
        Math.max(p.y + 0.3, tgtY + vOff * state.camDist),
        p.z - Math.cos(player.yaw) * hDist * state.camDist
      );
    } else {
      // 🦅 Bird's-eye — elevated orbit; camDist controls height
      const bpitch = -1.1;
      const bd = state.camDist * 2.2; // bird's-eye naturally needs more distance
      camera.position.set(
        p.x + Math.sin(player.yaw) * Math.cos(-bpitch) * bd,
        p.y  + Math.sin(-bpitch) * bd,
        p.z  + Math.cos(player.yaw) * Math.cos(-bpitch) * bd
      );
    }
    camera.lookAt(p.x, tgtY, p.z);
  }

  // ── קדם אנימציית נדנוד נשק ───────────────────────────────
  if (state.weaponSwingT >= 0) { state.weaponSwingT += dt; if (state.weaponSwingT >= SWING_DUR) state.weaponSwingT = -1; }
  if (state.bowShootT >= 0) { state.bowShootT += dt; if (state.bowShootT >= BOW_SHOOT_DUR) state.bowShootT = -1; }

  // ── 3rd-person body animations ────────────────────────────
  // Arms, legs and torso swing while walking; right arm swings during mining.
  if (state.playerBody && state.camMode !== 0 && state.playerBody.visible) {
    const t      = performance.now() / 1000;
    const moving = K.KeyW || K.KeyA || K.KeyS || K.KeyD ||
                   K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight;
    const walkFreq  = 7;
    const walkAmp   = moving ? 0.5 : 0;
    const mineSwing = state.lmbDown ? 0.85 * Math.sin(t * 12) : 0;
    // הנפה אלכסונית גם בגוף
    let swingAngle3p = 0, swingZ3p = 0;
    if (state.weaponSwingT >= 0) {
      const prog = state.weaponSwingT / SWING_DUR;
      swingAngle3p = prog < 0.25
        ? -0.9 * (prog / 0.25)
        : 2.2 * Math.sin(Math.PI * (prog - 0.25) / 0.75);
      swingZ3p = state.weaponSwingDir * 0.55 * (1 - 2 * prog);
    }

    const rArm  = state.playerBody.userData.rArm;
    const lArm  = state.playerBody.userData.lArm;
    const rLeg  = state.playerBody.userData.rLeg;
    const lLeg  = state.playerBody.userData.lLeg;
    const torso = state.playerBody.userData.torso;

    if (rArm) {
      rArm.rotation.x =  mineSwing + swingAngle3p + Math.sin(t * walkFreq) * walkAmp;
      rArm.rotation.z = -0.1 + swingZ3p;  // הטיה קלה + אלכסון
    }
    if (lArm)  lArm.rotation.x  =  Math.sin(t * walkFreq + Math.PI) * walkAmp;
    if (rLeg)  rLeg.rotation.x  =  Math.sin(t * walkFreq + Math.PI) * walkAmp * 0.8;
    if (lLeg)  lLeg.rotation.x  =  Math.sin(t * walkFreq) * walkAmp * 0.8;
    if (torso) torso.rotation.z  =  moving ? Math.sin(t * walkFreq * 2) * 0.02 : 0;
    // Subtle vertical body-bob while walking
    state.playerBody.position.y = moving ? p.y + Math.sin(t * walkFreq * 2) * 0.03 : p.y;
  }

  // ── First-person hand animation ──────────────────────────
  if (state.fpHands) {
    const show = (state.camMode === 0 && locked);
    state.fpHands.visible = show;
    if (show) {
      const t   = performance.now() / 1000;
      const moving = K.KeyW || K.KeyA || K.KeyS || K.KeyD ||
                     K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight;
      const bobFreq = 8;
      const bobAmp  = moving ? 0.016 : 0;

      const rArm = state.fpHands.getObjectByName('fpRightArm');
      const lArm = state.fpHands.getObjectByName('fpLeftArm');

      if (rArm) {
        const mineSwing = state.lmbDown ? 0.45 * Math.sin(t * 14) : 0;
        let swingX = 0, swingZ = 0;
        if (state.weaponSwingT >= 0) {
          const prog = state.weaponSwingT / SWING_DUR;
          // ── ציר X: הרמה מהירה → מכה חזקה למטה ──
          swingX = prog < 0.25
            ? -1.1 * (prog / 0.25)
            : 3.0 * Math.sin(Math.PI * (prog - 0.25) / 0.75);
          // ── ציר Z: אלכסון — עובר מצד אחד לצד השני לאורך כל הנדנוד ──
          // weaponSwingDir=+1 → מתחיל ימינה ועובר שמאלה  (↘ top-right→bottom-left)
          // weaponSwingDir=-1 → מתחיל שמאלה ועובר ימינה (↙ top-left→bottom-right)
          swingZ = state.weaponSwingDir * 0.78 * (1 - 2 * prog);
        }
        rArm.rotation.x = mineSwing + swingX + Math.sin(t * bobFreq) * bobAmp * 2.0;
        rArm.rotation.z = -0.28 + swingZ;  // -0.28 = הטיית בסיס + אלכסון
        rArm.position.y = -0.32 + Math.sin(t * bobFreq) * bobAmp;
        rArm.position.x =  0.46 + Math.sin(t * bobFreq * 2) * bobAmp * 0.4;

        // ── Bow shoot animation overlay ──
        if (state.bowShootT >= 0) {
          const bProg = state.bowShootT / BOW_SHOOT_DUR;
          if (bProg < 0.3) {
            // Pull-back phase: arm pulls back, slight tilt
            const pull = bProg / 0.3;
            rArm.rotation.x -= pull * 0.4;  // pull arm back
            rArm.position.z = -pull * 0.08; // move hand back
          } else if (bProg < 0.5) {
            // Release phase: snap forward
            const release = (bProg - 0.3) / 0.2;
            rArm.rotation.x += release * 0.8; // snap forward
            rArm.position.z = -0.08 + release * 0.12; // push forward
          } else {
            // Recovery: return to normal
            const recov = (bProg - 0.5) / 0.5;
            rArm.rotation.x += (1 - recov) * 0.3;
            rArm.position.z = 0.04 * (1 - recov);
          }
        }
      }
      // ── Left arm: bow hold animation ──
      if (lArm && state.bowShootT >= 0) {
        const bProg = state.bowShootT / BOW_SHOOT_DUR;
        lArm.visible = true;
        if (bProg < 0.3) {
          // Steady hold
          lArm.rotation.x = -0.3;
          lArm.rotation.z = 0.4;
        } else if (bProg < 0.5) {
          // Recoil from release
          const r = (bProg - 0.3) / 0.2;
          lArm.rotation.x = -0.3 + r * 0.2;
          lArm.rotation.z = 0.4 - r * 0.15;
        } else {
          const r = (bProg - 0.5) / 0.5;
          lArm.rotation.x = -0.1 * (1 - r);
          lArm.rotation.z = 0.25 * (1 - r);
        }
      }

      // fpBody pitch logic is now handled earlier in updatePlayer (see above)
    }
  }

  // Broadcast position to other players (throttled inside)
  wsBroadcastMove();
}
