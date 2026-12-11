/**
 * The whole sky: dome, sun, clouds and the scene lights they drive.
 * Usage: const sky = createSky(scene, { sun, hemi, ambient }); sky.update(dt, camera) each frame.
 */
import * as THREE from 'three';
import { STYLE } from '../style.js';
import { dayState } from './day-cycle.js';
import { createSkyDome } from './sky-dome.js';
import { createSunSprite } from './sun.js';
import { createClouds } from './clouds.js';

const WHITE = new THREE.Color(0xffffff);

/**
 * @param {THREE.Scene} scene
 * @param {{sun?: THREE.DirectionalLight, hemi?: THREE.HemisphereLight, ambient?: THREE.AmbientLight, phase?: number}} lights
 *   Existing game lights to drive; any can be omitted.
 */
export function createSky(scene, { sun, hemi, ambient, phase = 0.18 } = {}) {
  const root = new THREE.Group();
  root.name = 'visualsSky';
  const dome = createSkyDome();
  const sunSprite = createSunSprite();
  const clouds = createClouds();
  root.add(dome.mesh, sunSprite, clouds.group);
  scene.add(root);

  const sunDirection = new THREE.Vector3();
  const sunColor = new THREE.Color();
  const horizonColor = new THREE.Color();
  const zenithColor = new THREE.Color();
  const cloudTint = new THREE.Color();
  let t = phase;
  let paused = false;
  const tinted = new Set();   // cloud groups outside the sky (cloud banks) that follow its light

  const sky = {
    root, sunDirection, sunColor, horizonColor, zenithColor,
    get phase() { return t; },
    setPhase(p) { t = ((p % 1) + 1) % 1; },
    setPaused(v) { paused = v; },
    /** Light a cloud group in the scene like the sky's own clouds (sunset pink, night grey). */
    tintClouds(group, on = true) { if (on) tinted.add(group); else tinted.delete(group); },
    update(dt, camera) {
      if (!root.visible) return;   // hidden (e.g. underwater): leave fog and background to the caller
      if (!paused) t = (t + dt / STYLE.dayLength) % 1;
      const s = dayState(t, sunDirection);
      sunColor.setHex(s.sun);
      horizonColor.setHex(s.horizon);
      zenithColor.setHex(s.zenith);

      root.position.copy(camera.position);
      dome.uniforms.uZenith.value.copy(zenithColor);
      dome.uniforms.uHorizon.value.copy(horizonColor);
      dome.uniforms.uSunDir.value.copy(sunDirection);
      dome.uniforms.uSunColor.value.copy(sunColor);

      sunSprite.position.copy(sunDirection).multiplyScalar(STYLE.skyRadius * 0.85);
      sunSprite.material.color.copy(sunColor);
      sunSprite.visible = s.sunHeight > -0.12;

      clouds.update(dt, cloudTint.copy(horizonColor).lerp(sunColor, 0.5).lerp(WHITE, Math.max(0, s.sunHeight)));
      for (const g of tinted) for (const c of g.children) c.material.color.copy(cloudTint);

      if (sun) {
        sun.color.copy(sunColor);
        sun.intensity = s.light;
        sun.position.copy(camera.position).addScaledVector(sunDirection, 100);
        if (sun.target) sun.target.position.set(camera.position.x, 0, camera.position.z);
        sun.castShadow = s.sunHeight > 0.05;
      }
      if (hemi) { hemi.color.copy(zenithColor); hemi.intensity = s.ambient; }
      if (ambient) ambient.intensity = s.ambient * 0.5;
      if (scene.fog) scene.fog.color.copy(horizonColor);
      if (scene.background && scene.background.isColor) scene.background.copy(horizonColor);
    },
    dispose() { scene.remove(root); },
  };
  return sky;
}
