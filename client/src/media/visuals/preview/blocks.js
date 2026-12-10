/**
 * Block-materials preview: a swatch sheet of every block look, and a small scene
 * (temple, island house, pier with a kaiki) built only from those blocks.
 * Run: cd client && npm run dev → /src/media/visuals/preview/blocks.html
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BLOCK_LOOKS, createBlockMaterials, blockSwatchURL, createSky, createSea, SEA_LEVEL } from '../index.js';

const BASE = Math.floor(SEA_LEVEL); // the plot sits at sea level, hulls in the water

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
camera.position.set(2, BASE + 9, 16);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(7, BASE + 3, -1);
controls.update();

const sun = new THREE.DirectionalLight(0xffffff, 2);
const hemi = new THREE.HemisphereLight(0xbcdcf0, 0x8a6b49, 0.6);
const ambient = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(sun, sun.target, hemi, ambient);
const sky = createSky(scene, { sun, hemi, ambient, phase: 0.14 });
const sea = createSea(scene);

// ── swatch sheet ──
const sheet = document.getElementById('sheet');
for (const id of Object.keys(BLOCK_LOOKS)) {
  const d = document.createElement('div');
  d.style.backgroundImage = `url(${blockSwatchURL(id)})`;
  d.innerHTML = `<span>${id}</span>`;
  sheet.appendChild(d);
}

// ── tiny voxel builder ──
const GEOM = new THREE.BoxGeometry(1, 1, 1);
const put = (id, x, y, z) => {
  const m = new THREE.Mesh(GEOM, createBlockMaterials(id));
  m.position.set(x + 0.5, BASE + y + 0.5, z + 0.5);
  scene.add(m);
};
const fill = (id, x0, y0, z0, x1, y1, z1) => {
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(id, x, y, z);
};

// Ground plot
fill('flagstone', -2, 0, -6, 16, 0, 4);
fill('pebble_mosaic', 9, 0, -1, 11, 0, 1);

// Temple: limestone steps, marble floor, columns, frieze, roof tiles
fill('limestone', -1, 1, -5, 7, 1, -1);
fill('marble_floor', 0, 2, -4, 6, 2, -2);
for (const x of [0, 2, 4, 6]) for (const z of [-4, -2]) {
  fill('marble_column', x, 3, z, x, 5, z);
  put('marble_capital', x, 6, z);
}
fill('marble_frieze', 0, 7, -4, 6, 7, -2);
fill('roof_tiles', 0, 8, -4, 6, 8, -2);
put('bronze', 3, 3, -3);

// Island house: whitewash, ochre neighbour, shutters, door, roof
fill('whitewash', 9, 1, -5, 13, 3, -3);
put('blue_shutter', 10, 2, -3); put('green_shutter', 12, 2, -3); put('blue_door', 11, 1, -3);
fill('plaster_ochre', 14, 1, -5, 16, 2, -3);
put('blue_shutter', 15, 2, -3);
fill('roof_tiles', 14, 3, -5, 16, 3, -3);
put('blue_dome', 11, 4, -4); put('bougainvillea', 13, 1, -2);

// Pier with a kaiki and a yacht
fill('dock_planks', 4, 0, 5, 14, 0, 6);
fill('kaiki_hull', 5, 0, 8, 9, 0, 8);
fill('sailcloth', 7, 1, 8, 7, 3, 8);
fill('yacht_hull', 11, 0, 8, 15, 0, 9);

renderer.setAnimationLoop(() => {
  sky.update(0, camera);
  sea.update(1 / 60, camera, sky);
  renderer.render(scene, camera);
});
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});
