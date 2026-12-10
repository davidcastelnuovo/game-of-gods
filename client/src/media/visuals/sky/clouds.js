/** Pixel cumulus clouds drifting on the wind, kept on a ring around the camera. */
import * as THREE from 'three';
import { CLOUD } from '../palette.js';
import { paintTexture } from '../textures/surface.js';
import { fbm } from '../textures/noise.js';
import { mix } from '../textures/color.js';

function paintCloud(seed) {
  return (s) => {
    const w = s.size, c = (w - 1) / 2;
    s.each((x, y) => {
      const dx = (x - c) / c, dy = (y - c) / (c * 0.55);
      const shape = 1 - Math.hypot(dx, dy) + (fbm(x, y, w, { cells: 4, seed }) - 0.5) * 0.9;
      if (shape <= 0.05 || y > c * 1.35) { s.set(x, y, CLOUD.light, 0); return; }
      const lit = 1 - y / w;   // brighter on top, shaded underneath
      s.set(x, y, mix(CLOUD.shadow, mix(CLOUD.mid, CLOUD.light, lit), Math.min(1, lit * 1.6)), 1);
    });
  };
}

export function createClouds({ count = 14, radius = 220, height = [70, 110], wind = 2 } = {}) {
  const group = new THREE.Group();
  group.name = 'visualsClouds';
  const textures = [0, 1, 2].map((i) => {
    const t = paintTexture(48, paintCloud(200 + i));
    t.minFilter = THREE.NearestFilter;
    return t;
  });
  for (let i = 0; i < count; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures[i % 3], transparent: true, depthWrite: false, fog: false }));
    const a = (i / count) * Math.PI * 2 + i;
    sprite.position.set(Math.cos(a) * radius * (0.4 + 0.6 * ((i * 37) % 10) / 10), height[0] + ((i * 53) % 100) / 100 * (height[1] - height[0]), Math.sin(a) * radius);
    sprite.scale.set(70 + (i % 4) * 18, 35 + (i % 3) * 9, 1);
    sprite.renderOrder = -8;
    group.add(sprite);
  }
  return {
    group,
    update(dt, tint) {
      for (const c of group.children) {
        c.position.x += wind * dt;
        if (c.position.x > radius) c.position.x -= radius * 2;
        if (tint) c.material.color.copy(tint);
      }
    },
  };
}
