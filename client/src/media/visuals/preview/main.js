/**
 * Visuals preview: islands, sea, sky and a kaiki sailing between them.
 * Run: cd client && npm run dev → /src/media/visuals/preview/
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createSky, createSea, createBoat, createWake, animateBoat, animateCharacter,
  setScreenPixelation, STYLE,
} from '../index.js';
import { createDemoIslands } from './demo-island.js';
import { createDemoFigure } from './demo-figure.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);
setScreenPixelation(renderer);

const scene = new THREE.Scene();
scene.background = new THREE.Color();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 400);
camera.position.set(-26, 22, 40);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(18, 6, 8);
controls.enableDamping = true;

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 250 });
const hemi = new THREE.HemisphereLight(0xbcdcf0, 0x8a6b49, 0.6);
const ambient = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(sun, sun.target, hemi, ambient);

const sky = createSky(scene, { sun, hemi, ambient, phase: 0.12 });
const sea = createSea(scene);
const islands = createDemoIslands();
scene.add(islands);

const boat = createBoat();
const sailor = createDemoFigure();
sailor.position.copy(boat.userData.seat);
sailor.rotation.y = -Math.PI / 2;
boat.add(sailor);
scene.add(boat);
const wake = createWake(scene);

const walker = createDemoFigure({ tunic: 0x1E5FA6, belt: 0xF2EEE4 });
scene.add(walker);

// ── HUD: time of day, pixel scale, camera follow ─────────
const hud = document.getElementById('hud');
const button = (label, onClick) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = () => onClick(b);
  hud.appendChild(b);
  return b;
};
const times = { 'זריחה': 0.005, 'צהריים': 0.22, 'שקיעה': 0.49, 'לילה': 0.7 };
Object.entries(times).forEach(([label, p]) => button(label, () => sky.setPhase(p)));
let pixel = STYLE.screenPixelScale;
button('פיקסלים: ' + pixel, (b) => { pixel = (pixel % 3) + 1; setScreenPixelation(renderer, pixel); b.textContent = 'פיקסלים: ' + pixel; });
let follow = false;
button('מצלמה על הסירה', (b) => { follow = !follow; b.classList.toggle('on', follow); });

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ── Loop ────────────────────────────────────────────────
const clock = new THREE.Clock();
const route = (t) => {
  // Figure-eight between the two islands.
  const a = t * 0.06;
  return new THREE.Vector3(31 + Math.sin(a) * 38, 0, 9 + Math.sin(a * 2) * 16);
};
let elapsed = 0;
const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
const groundAt = (x, z) => {
  ray.set(from.set(x, 40, z), down);
  const hit = ray.intersectObject(islands, true)[0];
  return hit ? hit.point.y : 0;
};

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  const p = route(elapsed), ahead = route(elapsed + 0.5);
  boat.position.x = p.x;
  boat.position.z = p.z;
  boat.rotation.y = Math.atan2(-(ahead.z - p.z), ahead.x - p.x);
  const speed = p.distanceTo(ahead) / 0.5;
  animateBoat(boat, sea.time, dt, { speed, wind: 0.7 });
  animateCharacter(sailor, 'row', elapsed, dt);
  wake.update(boat, speed, sea.time, dt);

  const w = elapsed * 0.25;
  walker.position.set(-2 + Math.cos(w) * 5, 0, 4 + Math.sin(w) * 5);
  walker.position.y = groundAt(walker.position.x, walker.position.z);
  walker.rotation.y = -w;
  animateCharacter(walker, 'walk', elapsed, dt);

  if (follow) controls.target.lerp(boat.position, 0.1);
  controls.update();
  sky.update(dt, camera);
  sea.update(dt, camera, sky);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

window.__visuals = { sky, sea, boat, camera, controls };
