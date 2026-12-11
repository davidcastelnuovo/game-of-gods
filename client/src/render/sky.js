import { camera, scene } from './scene.js';
import { sun, hemiLight, ambientLight } from './lighting.js';
import { createSky, createSea } from '../media/visuals/index.js';

// ── SKY SYSTEM ────────────────────────────────────────
// Sky dome, sun, clouds, day cycle and the live sea all come from media/visuals.
// This file only owns their lifetime in the game scene.
let sky = null;
let sea = null;

/** seaSurface: world y of the live sea, or null for a world without open sea. */
export function setupSky({ seaSurface = null } = {}) {
  teardownSky();
  sky = createSky(scene, { sun, hemi: hemiLight, ambient: ambientLight });
  if (seaSurface !== null) sea = createSea(scene, { level: seaSurface });
}

export function teardownSky() {
  if (sky) { sky.dispose(); sky = null; }
  if (sea) { sea.dispose(); sea = null; }
}

export function updateSky(dt) {
  if (!sky) return;
  sky.update(dt, camera);
  if (sea) sea.update(dt, camera, sky);
}

/** Let the sky light a cloud group placed in the world (on = false stops it). */
export function tintWithSky(group, on = true) {
  if (sky) sky.tintClouds(group, on);
}

/** Hide sky and sea (underwater) or show them again. */
export function setSkyVisible(visible) {
  if (sky) sky.root.visible = visible;
  if (sea) sea.mesh.visible = visible;
}

/** Jump to a time of day: 0 sunrise, 0.25 noon, 0.5 sunset, 0.75 midnight. */
export function setSkyPhase(phase) {
  if (sky) sky.setPhase(phase);
}
