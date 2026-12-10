/**
 * Bedrock geo.json → Three.js bones with cube meshes.
 * Axis rules follow Blockbench's Bedrock codec so a file looks the same here and in Blockbench:
 * x is mirrored, and bone/cube rotations flip the sign of x and y.
 * Units stay in model pixels (16 = one block); the caller scales the result.
 */
import * as THREE from 'three';
import { pixelBox } from './skin.js';

const DEG = Math.PI / 180;

/** Blockbench Bedrock rotation (degrees) → Three.js Euler values (radians). */
export const toEuler = ([x = 0, y = 0, z = 0] = []) => [-x * DEG, -y * DEG, z * DEG];
/** Blockbench Bedrock position → Three.js position. */
export const toPosition = ([x = 0, y = 0, z = 0] = []) => [-x, y, z];

function cubeMesh(cube, bonePivot, material, faceMaterial) {
  const [ox, oy, oz] = cube.origin;
  const [w, h, d] = cube.size;
  const inflate = cube.inflate || 0;
  const geo = pixelBox(w + inflate * 2, h + inflate * 2, d + inflate * 2, ox * 7 + oy * 3 + oz);
  const mats = faceMaterial ? [material, material, material, material, material, faceMaterial] : material;
  const mesh = new THREE.Mesh(geo, mats);
  // Cube centre, in Three space, relative to its bone's pivot.
  const centre = toPosition([ox + w / 2, oy + h / 2, oz + d / 2]);
  const pivot = toPosition(bonePivot);
  if (cube.rotation) {
    // A rotated cube turns around its own pivot: wrap it in a group placed there.
    const cubePivot = toPosition(cube.pivot || [ox + w / 2, oy + h / 2, oz + d / 2]);
    const holder = new THREE.Group();
    holder.position.set(cubePivot[0] - pivot[0], cubePivot[1] - pivot[1], cubePivot[2] - pivot[2]);
    holder.rotation.set(...toEuler(cube.rotation));
    mesh.position.set(centre[0] - cubePivot[0], centre[1] - cubePivot[1], centre[2] - cubePivot[2]);
    holder.add(mesh);
    return holder;
  }
  mesh.position.set(centre[0] - pivot[0], centre[1] - pivot[1], centre[2] - pivot[2]);
  return mesh;
}

/**
 * @param {object} geo           parsed geo.json
 * @param {(boneName:string, parentName?:string) => {material, faceMaterial?}} materialFor
 * @returns {{ root: THREE.Group, bones: Map<string, THREE.Group> }}
 */
export function buildGeometry(geo, materialFor) {
  const desc = geo['minecraft:geometry'][0];
  const bones = new Map();
  const root = new THREE.Group();
  const pivots = new Map();

  for (const b of desc.bones) {
    const bone = new THREE.Group();
    bone.name = b.name;
    pivots.set(b.name, b.pivot || [0, 0, 0]);
    const { material, faceMaterial } = materialFor(b.name, b.parent);
    (b.cubes || []).forEach((cube, i) => bone.add(cubeMesh(cube, pivots.get(b.name), material, i === 0 ? faceMaterial : null)));
    if (b.rotation) bone.rotation.set(...toEuler(b.rotation));
    bones.set(b.name, bone);
  }
  // Second pass: parents may be listed after their children.
  for (const b of desc.bones) {
    const bone = bones.get(b.name);
    const parent = b.parent && bones.get(b.parent);
    const pivot = toPosition(pivots.get(b.name));
    const base = parent ? toPosition(pivots.get(b.parent)) : [0, 0, 0];
    bone.position.set(pivot[0] - base[0], pivot[1] - base[1], pivot[2] - base[2]);
    (parent || root).add(bone);
  }
  return { root, bones };
}
