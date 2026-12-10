import * as THREE from 'three';
import { scene } from './scene.js';

 // נדרש כדי שאובייקטים שמחוברים למצלמה (fpHands, נשק) יצטיירו

// ── LIGHTING ──────────────────────────────────────────
export const sun = new THREE.DirectionalLight(0xFFF8E8, 2.2);
sun.position.set(80, 100, 50);

// Dynamic shadows from the sun — orthographic shadow camera that tracks the
// player in updateSky() so the active shadow footprint always covers what the
// player sees. Map size 768² + PCFShadowMap is tuned for smooth 60 FPS even
// with a busy game-mode scene (villagers, monster waves, buildings).
sun.castShadow = true;
const _SHADOW_HALF = 40; // world units on each axis from the player center
sun.shadow.camera.left   = -_SHADOW_HALF;
sun.shadow.camera.right  =  _SHADOW_HALF;
sun.shadow.camera.top    =  _SHADOW_HALF;
sun.shadow.camera.bottom = -_SHADOW_HALF;
sun.shadow.camera.near   = 0.5;
sun.shadow.camera.far    = 200;
sun.shadow.mapSize.set(768, 768);
sun.shadow.bias          = -0.0005;
sun.shadow.normalBias    = 0.04;

// A target that follows the player so the shadow camera is always aimed at them.
export const sunTarget = new THREE.Object3D();
scene.add(sunTarget);
sun.target = sunTarget;

export const hemiLight = new THREE.HemisphereLight(0x6bb8e8, 0x5c3a1a, 0.70);
export const ambientLight = new THREE.AmbientLight(0x223040, 0.40);
scene.add(sun, ambientLight, hemiLight);
