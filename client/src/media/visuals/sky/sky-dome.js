/**
 * Sky dome: smooth zenith→horizon gradient with a warm halo around the sun.
 * No hard horizon line: below the horizon it shows the far sea (sea/far-sea.js), which the live sea fades into.
 */
import * as THREE from 'three';
import { STYLE } from '../style.js';
import { SEA } from '../palette.js';
import { FAR_SEA_GLSL } from '../sea/far-sea.js';

const vertexShader = `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;   // always on the far plane
}`;

const fragmentShader = `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uDeep;
uniform float uSteps;
varying vec3 vDir;
${FAR_SEA_GLSL}
void main() {
  vec3 col = vDir.y >= 0.0 ? mix(uHorizon, uZenith, pow(vDir.y, 0.55)) : farSea(vDir, uHorizon, uDeep);
  float sun = max(dot(normalize(vDir), uSunDir), 0.0);
  col += uSunColor * (pow(sun, 24.0) * 0.45 + pow(sun, 4.0) * 0.12);
  col = floor(col * uSteps + 0.5) / uSteps;   // gentle banding = pixel-art sky
  gl_FragColor = vec4(col, 1.0);
  #include <encodings_fragment>
}`;

export function createSkyDome() {
  const uniforms = {
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color(SEA.deep) },
    uSteps: { value: 48 },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(STYLE.skyRadius, 32, 16),
    new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, fog: false }),
  );
  mesh.name = 'visualsSkyDome';
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
