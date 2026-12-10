/**
 * Creature gallery (not part of the game): every creature model side by side,
 * buttons to play each of the six shared animations. URL: /src/models/preview/
 * ?anim=walk&t=0.4 freezes all creatures at that time (for screenshots).
 */
import * as THREE from 'three';
import { CREATURE_DEFS } from '../../config/creatures.js';
import { buildCreatureModel } from '../../creatures/body.js';

const params = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fc9e6);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 0.75));
const sun = new THREE.DirectionalLight(0xfff3dd, 0.8);
sun.position.set(-5, 10, 7);
scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ color: 0xd8c690 }));
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const only = params.get('only');
const defs = only ? CREATURE_DEFS.filter((d) => only.split(',').includes(d.id)) : CREATURE_DEFS;
const cols = Math.min(defs.length, 7), gap = only ? 2.6 : 4.2;
const models = defs.map((def, i) => {
  const m = buildCreatureModel(def);
  const r = Math.floor(i / cols), c = i % cols;
  m.object.position.set((c - (cols - 1) / 2) * gap, def.move === 'ground' ? 0 : 0.8, -r * gap);
  m.object.rotation.y = params.get('yaw') ? Number(params.get('yaw')) : -0.6;
  scene.add(m.object);
  return m;
});

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 200);
const rows = Math.ceil(defs.length / cols);
const span = Math.max(cols, rows * 1.4) * gap;
camera.position.set(0, span * 0.3 + 1.2, span * 0.55 + 1.5);
camera.lookAt(0, 0.8, -(rows - 1) * gap / 2);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const bar = document.getElementById('bar');
const play = (name) => {
  models.forEach((m) => m.player.play(name, { restart: true }));
  bar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === name));
};
for (const name of ['idle', 'walk', 'run', 'attack', 'hit', 'die']) {
  const b = document.createElement('button');
  b.textContent = name; b.onclick = () => play(name);
  bar.appendChild(b);
}
play(params.get('anim') || 'idle');

const freeze = params.get('t');
if (freeze !== null) models.forEach((m) => m.player.update(Number(freeze)));
let prev = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  if (freeze === null) models.forEach((m) => m.player.update(dt));
  renderer.render(scene, camera);
});
window.__ready = true;
