/**
 * Foam wake behind a moving boat: small pixel foam squares that spread and fade.
 */
import * as THREE from 'three';
import { SEA } from '../palette.js';
import { waveHeight } from '../sea/waves.js';

export function createWake(scene, { max = 120 } = {}) {
  const geo = new THREE.PlaneGeometry(0.35, 0.35).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: SEA.foam, transparent: true, opacity: 0.8, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geo, mat, max);
  mesh.name = 'visualsWake';
  mesh.frustumCulled = false;
  scene.add(mesh);

  const bits = Array.from({ length: max }, () => ({ life: 0, x: 0, z: 0, vx: 0, vz: 0, s: 1 }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let next = 0, carry = 0;

  return {
    mesh,
    /** Emit foam at the stern of `boat` moving at `speed`, then advance all foam. */
    update(boat, speed, t, dt) {
      carry += Math.abs(speed) * dt * 6;
      const back = -2.4, yaw = boat.rotation.y;
      while (carry >= 1) {
        carry -= 1;
        const side = (next % 2 ? 1 : -1) * (0.3 + Math.random() * 0.5);
        const b = bits[next];
        b.x = boat.position.x + Math.cos(yaw) * back - Math.sin(yaw) * side;
        b.z = boat.position.z - Math.sin(yaw) * back - Math.cos(yaw) * side;
        b.vx = -Math.sin(yaw) * side * 0.6;
        b.vz = -Math.cos(yaw) * side * 0.6;
        b.life = 1; b.s = 0.6 + Math.random() * 0.8;
        next = (next + 1) % max;
      }
      bits.forEach((b, i) => {
        b.life = Math.max(0, b.life - dt * 0.5);
        b.x += b.vx * dt; b.z += b.vz * dt;
        const s = b.life > 0 ? b.s * (1.6 - b.life) : 0;
        v.set(b.x, waveHeight(b.x, b.z, t) + 0.03, b.z);
        m4.compose(v, q, sc.set(s, 1, s));
        mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { scene.remove(mesh); geo.dispose(); mat.dispose(); },
  };
}
