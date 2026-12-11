import * as THREE from 'three';
import { camera } from './scene.js';
import { setScreenPixelation } from '../media/visuals/index.js';

// ── RENDERER ──────────────────────────────────────────
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
setScreenPixelation(renderer); // light pixel look; scale lives in media/visuals/style.js
renderer.shadowMap.enabled = true;
// PCFShadowMap is ~2x faster than the soft variant — shadow edges are
// slightly harder but the performance gain is significant at 60 FPS targets.
renderer.shadowMap.type    = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
