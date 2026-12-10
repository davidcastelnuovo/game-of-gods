/**
 * Character poses for the game's bodies (player/body.js and villagers):
 * reads limbs from group.userData { rArm, lArm, rLeg, lLeg, torso, headMesh }.
 * Each pose is a pure function of time, so any body can be animated the same way.
 */

const POSES = {
  idle(t) {
    const breathe = Math.sin(t * 1.6) * 0.04;
    return { armL: breathe, armR: -breathe, legL: 0, legR: 0, armSpread: 0.06, bob: Math.sin(t * 1.6) * 0.02, lean: 0, head: Math.sin(t * 0.5) * 0.15 };
  },
  walk(t) {
    const s = Math.sin(t * 7);
    return { armL: s * 0.6, armR: -s * 0.6, legL: -s * 0.6, legR: s * 0.6, armSpread: 0.05, bob: Math.abs(Math.cos(t * 7)) * 0.06, lean: 0.04, head: 0 };
  },
  run(t) {
    const s = Math.sin(t * 11);
    return { armL: s * 1.0, armR: -s * 1.0, legL: -s * 0.95, legR: s * 0.95, armSpread: 0.1, bob: Math.abs(Math.cos(t * 11)) * 0.12, lean: 0.18, head: -0.1 };
  },
  swim(t) {
    const s = Math.sin(t * 4);
    return { armL: -2.6 + s * 0.9, armR: -2.6 - s * 0.9, legL: s * 0.4, legR: -s * 0.4, armSpread: 0.4, bob: Math.sin(t * 2) * 0.08, lean: 1.2, head: -0.9 };
  },
  row(t) {
    const s = Math.sin(t * 2.4);
    return { armL: -1.1 + s * 0.5, armR: -1.1 + s * 0.5, legL: -1.4, legR: -1.4, armSpread: 0.25, bob: 0, lean: 0.2 - s * 0.25, head: 0 };
  },
  sit(t) {
    return { armL: -0.3, armR: -0.3, legL: -1.5, legR: -1.5, armSpread: 0.1, bob: Math.sin(t * 1.5) * 0.01, lean: 0, head: Math.sin(t * 0.4) * 0.3 };
  },
  wave(t) {
    return { armL: 0, armR: -2.7, legL: 0, legR: 0, armSpread: 0.4 + Math.sin(t * 8) * 0.35, bob: 0, lean: 0, head: 0.1 };
  },
};

export const CHARACTER_POSES = Object.keys(POSES);

const lerp = (a, b, k) => a + (b - a) * k;

/**
 * Animate a body toward a pose. Call every frame.
 * @param {THREE.Group} body  group with userData limbs
 * @param {keyof POSES} pose  'idle' | 'walk' | 'run' | 'swim' | 'row' | 'sit' | 'wave'
 * @param {number} t          seconds
 * @param {number} dt         frame time, for smooth blending between poses
 */
export function animateCharacter(body, pose, t, dt = 1 / 60) {
  const p = (POSES[pose] || POSES.idle)(t);
  const { rArm, lArm, rLeg, lLeg, torso, headMesh } = body.userData;
  const k = Math.min(1, dt * 10);
  const st = body.userData.animState || (body.userData.animState = { baseY: torso ? torso.position.y : 0, lean: 0 });

  if (lArm) { lArm.rotation.x = lerp(lArm.rotation.x, p.armL, k); lArm.rotation.z = lerp(lArm.rotation.z, p.armSpread, k); }
  if (rArm) { rArm.rotation.x = lerp(rArm.rotation.x, p.armR, k); rArm.rotation.z = lerp(rArm.rotation.z, -p.armSpread, k); }
  if (lLeg) lLeg.rotation.x = lerp(lLeg.rotation.x, p.legL, k);
  if (rLeg) rLeg.rotation.x = lerp(rLeg.rotation.x, p.legR, k);
  if (headMesh) headMesh.rotation.y = lerp(headMesh.rotation.y, p.head, k);

  st.lean = lerp(st.lean, p.lean, k);
  body.rotation.x = st.lean;
  if (torso) torso.position.y = st.baseY + p.bob;
}

/** Pick a pose from movement: speed in blocks/s, plus flags. */
export function poseFor({ speed = 0, inWater = false, inBoat = false, rowing = false } = {}) {
  if (inBoat) return rowing ? 'row' : 'sit';
  if (inWater) return 'swim';
  if (speed > 5) return 'run';
  if (speed > 0.3) return 'walk';
  return 'idle';
}
