/**
 * Open sea between the islands: one large animated plane that follows the camera.
 * Lightly pixelated: colours are quantised into bands and sampled on a 1/8-block grid.
 */
import * as THREE from 'three';
import { SEA } from '../palette.js';
import { STYLE } from '../style.js';
import { SEA_LEVEL, WAVES_GLSL } from './waves.js';
import { FAR_SEA_GLSL } from './far-sea.js';

const vertexShader = `
uniform float uTime;
varying vec3 vWorld;
varying float vWave;
${WAVES_GLSL}
#include <fog_pars_vertex>
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWave = waveOffset(world.xz, uTime);
  world.y += vWave;
  vWorld = world.xyz;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const fragmentShader = `
uniform float uTime;
uniform float uSteps;
uniform float uFadeStart;
uniform float uFadeEnd;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uHorizon;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uShallow;
uniform vec3 uFoam;
uniform vec3 uSparkle;
uniform float uOpacity;
varying vec3 vWorld;
varying float vWave;
${WAVES_GLSL}
${FAR_SEA_GLSL}
#include <fog_pars_fragment>

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 cell = floor(vWorld.xz * 8.0) / 8.0;          // pixel grid: 8 texels per block
  vec2 slope = waveSlope(cell, uTime);
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
  vec3 viewDir = normalize(cameraPosition - vWorld);

  float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 5.0);
  float swell = clamp(0.5 + vWave * 1.2, 0.0, 1.0);
  float ripple = clamp(length(slope) * 2.5, 0.0, 1.0);
  vec3 body = mix(uDeep, uMid, swell * 0.6 + ripple * 0.25 + hash(cell) * 0.05);
  vec3 col = mix(body, uHorizon, fresnel * 0.3);

  float lambert = max(dot(n, uSunDir), 0.0);
  col *= 0.75 + 0.35 * lambert;
  col = floor(col * uSteps + 0.5) / uSteps;          // colour bands

  vec3 h = normalize(uSunDir + viewDir);
  float spec = pow(max(dot(n, h), 0.0), 180.0);
  float twinkle = step(0.6, hash(cell + floor(uTime * 3.0)));
  col += uSparkle * uSunColor * step(0.35, spec) * twinkle;

  float crest = smoothstep(0.17, 0.26, vWave) * step(0.55, hash(cell * 1.7));
  col = mix(col, uFoam, crest);

  float dist = length(vWorld.xz - cameraPosition.xz);
  gl_FragColor = vec4(col, mix(uOpacity, 1.0, max(fresnel, smoothstep(uFadeStart * 0.3, uFadeStart, dist))));
  #include <tonemapping_fragment>
  // Fade into the far sea after tone mapping: the sky dome isn't tone mapped, so they match exactly.
  gl_FragColor.rgb = mix(gl_FragColor.rgb, farSea(-viewDir, uHorizon, uDeep), smoothstep(uFadeStart, uFadeEnd, dist));
  #include <encodings_fragment>
  #include <fog_fragment>
}`;

const color = (hex) => new THREE.Color(hex);

/**
 * Add the sea to `scene`. Call `update(dt, camera, sky)` every frame;
 * `sky` is the object returned by createSky (optional) so the sea reflects its colours.
 */
export function createSea(scene, { level = SEA_LEVEL } = {}) {
  const size = STYLE.seaSize;
  const geo = new THREE.PlaneGeometry(size, size, STYLE.seaSegments, STYLE.seaSegments);
  geo.rotateX(-Math.PI / 2);

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uSteps: { value: STYLE.seaColorSteps },
      uFadeStart: { value: size * 0.3 },
      uFadeEnd: { value: size * 0.48 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
      uSunColor: { value: color(0xFFF4D6) },
      uHorizon: { value: color(0xBCDDF0) },
      uDeep: { value: color(SEA.deep) },
      uMid: { value: color(SEA.mid) },
      uShallow: { value: color(SEA.shallow) },
      uFoam: { value: color(SEA.foam) },
      uSparkle: { value: color(SEA.sparkle) },
      uOpacity: { value: 0.9 },
    },
  ]);

  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, fog: true, transparent: true });
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'visualsSea';
  mesh.position.y = level;
  mesh.renderOrder = -1;
  scene.add(mesh);

  const step = size / STYLE.seaSegments;
  let time = 0;

  return {
    mesh,
    get time() { return time; },
    update(dt, camera, sky) {
      time += dt;
      uniforms.uTime.value = time;
      // Snap to the vertex grid so waves don't "swim" as the camera moves.
      mesh.position.x = Math.round(camera.position.x / step) * step;
      mesh.position.z = Math.round(camera.position.z / step) * step;
      if (sky) {
        uniforms.uSunDir.value.copy(sky.sunDirection);
        uniforms.uSunColor.value.copy(sky.sunColor);
        uniforms.uHorizon.value.copy(sky.horizonColor);
      }
    },
    dispose() {
      scene.remove(mesh);
      geo.dispose();
      material.dispose();
    },
  };
}
