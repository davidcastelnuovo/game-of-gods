import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera, scene } from './scene.js';
import { sun, sunTarget } from './lighting.js';

// ── SKY SYSTEM ────────────────────────────────────────
state.skyDome = null;
state.sunSphere = null;
state.moonSphere = null;
export const gameClouds = [];
let _skyTime = 0;

export function setupSky() {
  // Sky dome removed — the gradient horizon was an ugly hard line against the
  // terrain. The flat scene.background color is used instead (updated dynamically
  // in updateSky for day / sunset / night transitions). skyDome stays null so all
  // the existing `if (skyDome)` guards in enter/exit underwater etc. just skip.
  state.skyDome = null;

  // ── Sun sphere ──
  const sunGeo = new THREE.SphereGeometry(3.8, 20, 14);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xFFFBCC, fog: false });
  state.sunSphere = new THREE.Mesh(sunGeo, sunMat);
  state.sunSphere.renderOrder = -1;
  state.sunSphere.name = 'sunSphere';
  // Soft halo
  const haloM = new THREE.Mesh(
    new THREE.SphereGeometry(6.2, 20, 14),
    new THREE.MeshBasicMaterial({ color: 0xFFF8AA, fog: false, transparent: true, opacity: 0.22 })
  );
  state.sunSphere.add(haloM);
  scene.add(state.sunSphere);

  // ── Moon sphere ──
  state.moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0xDDEEFF, fog: false })
  );
  state.moonSphere.renderOrder = -1;
  state.moonSphere.name = 'moonSphere';
  scene.add(state.moonSphere);

  // ── 3D Clouds ──
  const cloudMat = new THREE.MeshLambertMaterial({
    color: 0xEEF4FF, transparent: true, opacity: 0.91, fog: false, depthWrite: false
  });
  const cBoxes = [
    new THREE.BoxGeometry(9, 2.4, 5.5),
    new THREE.BoxGeometry(6, 2.0, 4.2),
    new THREE.BoxGeometry(7, 2.6, 7.0),
    new THREE.BoxGeometry(11, 2.0, 5.2),
    new THREE.BoxGeometry(5, 1.8, 5.0),
    new THREE.BoxGeometry(8, 2.2, 6.0),
  ];
  // Cloud layers: low (30-38), mid (42-55), high cirrus (60-75)
  const cloudLayers = [
    { count: 15, yMin: 30, yMax: 38, opacity: 0.91, scale: 1.0 },  // low cumulus
    { count: 18, yMin: 42, yMax: 55, opacity: 0.80, scale: 1.3 },  // mid altitude
    { count: 10, yMin: 60, yMax: 75, opacity: 0.45, scale: 1.8 },  // high cirrus
  ];
  for (const layer of cloudLayers) {
    const layerMat = layer.opacity === 0.91 ? cloudMat : new THREE.MeshLambertMaterial({
      color: 0xEEF4FF, transparent: true, opacity: layer.opacity, fog: false, depthWrite: false
    });
    for (let i = 0; i < layer.count; i++) {
      const g = new THREE.Group();
      const parts = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < parts; j++) {
        const box = new THREE.Mesh(cBoxes[(i + j) % cBoxes.length], layerMat);
        box.position.set(
          (Math.random() - 0.5) * 10 * layer.scale,
          Math.random() * 2.2,
          (Math.random() - 0.5) * 7 * layer.scale
        );
        box.scale.setScalar(layer.scale);
        g.add(box);
      }
      const wSZ = state.worldSZ || 64;
      g.position.set(
        Math.random() * wSZ * 3 - wSZ * 0.5,
        layer.yMin + Math.random() * (layer.yMax - layer.yMin),
        Math.random() * wSZ * 3 - wSZ * 0.5
      );
      g.userData.windSpeed = 0.3 + Math.random() * 0.6;
      g.renderOrder = -1;
      scene.add(g);
      gameClouds.push(g);
    }
  }
}

export function updateSky(dt) {
  _skyTime += dt * 0.018; // full day ~55 seconds
  const sa = _skyTime * Math.PI * 2;

  // Move sky dome to follow camera (always centred on player)
  if (state.skyDome) state.skyDome.position.copy(camera.position);

  // Sun orbit
  if (state.sunSphere) {
    const sr = 130;
    state.sunSphere.position.set(
      camera.position.x + Math.cos(sa) * sr,
      55 + Math.sin(sa) * 75,
      camera.position.z - 45
    );
    sun.position.copy(state.sunSphere.position);
    // Keep the shadow camera centred on the player so the map's footprint
    // follows wherever they walk. Without this, shadows only exist near origin.
    sunTarget.position.set(camera.position.x, 0, camera.position.z);
    // Disable shadow casting when the sun is below the horizon — otherwise the
    // light direction inverts and shadows point the wrong way.
    sun.castShadow = Math.sin(sa) > 0.05;
    // Sunrise/sunset warm tint
    const dayT = Math.max(0, Math.sin(sa));
    sun.intensity = 1.2 + dayT * 1.0;
    // Sky color: day → warm sunset/sunrise → night
    let fogC;
    if (dayT > 0.35) {
      fogC = new THREE.Color(0x87ceeb); // full day — blue sky
    } else if (dayT > 0.08) {
      // Sunset/sunrise — warm orange/amber glow
      const sunsetT = (dayT - 0.08) / (0.35 - 0.08); // 0→1
      fogC = new THREE.Color(0xFF9944).lerp(new THREE.Color(0x87ceeb), sunsetT);
    } else {
      fogC = new THREE.Color(0x0d1b3a); // night
    }
    scene.background.lerp(fogC, 0.04);
  }

  // Moon (opposite side of sky)
  if (state.moonSphere) {
    state.moonSphere.position.set(
      camera.position.x - Math.cos(sa) * 120,
      55 - Math.sin(sa) * 75,
      camera.position.z - 40
    );
  }

  // Move clouds with wind
  const wSZ = state.worldSZ || 64;
  gameClouds.forEach(c => {
    c.position.x += c.userData.windSpeed * dt;
    if (c.position.x > wSZ + 40) c.position.x = -40;
  });
}
