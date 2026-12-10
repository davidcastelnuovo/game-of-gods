/**
 * Preview-only stand-in for player/body.js: same userData limb names,
 * so animateCharacter() drives it exactly like a game body.
 */
import * as THREE from 'three';

const limb = (w, h, d, color, pivotY) => {
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
  mesh.position.y = -h / 2;
  mesh.castShadow = true;
  pivot.add(mesh);
  pivot.position.y = pivotY;
  return pivot;
};

export function createDemoFigure({ skin = 0xE8B98F, tunic = 0xF2EEE4, belt = 0x1E5FA6, legs = 0x8C6D4E } = {}) {
  const body = new THREE.Group();
  const torso = new THREE.Group();
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.28), new THREE.MeshLambertMaterial({ color: tunic }));
  chest.position.y = 1.05;
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.3), new THREE.MeshLambertMaterial({ color: belt }));
  sash.position.y = 0.78;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshLambertMaterial({ color: skin }));
  head.position.y = 1.62;
  const lArm = limb(0.16, 0.62, 0.16, skin, 1.36); lArm.position.x = 0.34;
  const rArm = limb(0.16, 0.62, 0.16, skin, 1.36); rArm.position.x = -0.34;
  torso.add(chest, sash, head, lArm, rArm);
  const lLeg = limb(0.2, 0.7, 0.2, legs, 0.7); lLeg.position.x = 0.13;
  const rLeg = limb(0.2, 0.7, 0.2, legs, 0.7); rLeg.position.x = -0.13;
  body.add(torso, lLeg, rLeg);
  [chest, sash, head].forEach((m) => { m.castShadow = true; });
  Object.assign(body.userData, { torso, headMesh: head, lArm, rArm, lLeg, rLeg });
  return body;
}
