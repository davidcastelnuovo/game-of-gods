/** Pixel-art sun disc: a camera-facing sprite drawn on a small canvas. */
import * as THREE from 'three';
import { SUN } from '../palette.js';
import { paintTexture } from '../textures/surface.js';
import { mix } from '../textures/color.js';

function paintSun(s) {
  const c = (s.size - 1) / 2, r = s.size * 0.22;
  s.each((x, y) => {
    const d = Math.hypot(x - c, y - c);
    if (d <= r) s.set(x, y, mix(SUN.core, SUN.rim, d / r), 1);
    else s.set(x, y, SUN.glow, Math.max(0, 1 - (d - r) / (s.size * 0.28)) ** 2 * 0.55);
  });
}

export function createSunSprite() {
  const map = paintTexture(32, paintSun);
  map.minFilter = THREE.NearestFilter;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false }));
  sprite.name = 'visualsSun';
  sprite.scale.setScalar(60);
  sprite.renderOrder = -9;
  return sprite;
}
