import { camera, scene } from './scene.js';
import { sun, hemiLight, ambientLight } from './lighting.js';
import { createSky, createSea } from '../media/visuals/index.js';

// ── SKY SYSTEM ────────────────────────────────────────
// Sky dome, sun, clouds, day cycle and the live sea all come from media/visuals.
// This file only owns their lifetime in the game scene.
let sky = null;
let sea = null;

export function setupSky() {
  teardownSky();
  sky = createSky(scene, { sun, hemi: hemiLight, ambient: ambientLight });
  sea = createSea(scene);
}

export function teardownSky() {
  if (sky) { sky.dispose(); sky = null; }
  if (sea) { sea.dispose(); sea = null; }
}

export function updateSky(dt) {
  if (!sky) return;
  sky.update(dt, camera);
  sea.update(dt, camera, sky);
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
