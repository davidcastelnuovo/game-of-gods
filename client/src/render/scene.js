import * as THREE from 'three';
import { state } from '../core/state.js';

// ── SCENE ─────────────────────────────────────────────
export const scene  = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
state.RENDER_DIST = 20;  // near detail distance (F key to cycle: 12/20/30/40)
state.FAR_DIST = state.RENDER_DIST * 4; // far LOD distance — extended for dramatic views
// Fog kept but pushed far off by default → clean horizon.
// Still available for underwater tint / apollo / hades / poseidon god effects.
scene.fog = new THREE.Fog(0x87CEEB, 9000, 10000);

export const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.05, 400);
scene.add(camera);
