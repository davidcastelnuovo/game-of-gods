/**
 * A square pixel buffer that painters draw into, then turn into a Three.js texture.
 * Painters never touch canvas APIs directly; they only call get/set/each.
 */
import * as THREE from 'three';
import { rgb, hex } from './color.js';

export function createSurface(size) {
  const data = new Uint8ClampedArray(size * size * 4);
  const idx = (x, y) => (((y + size) % size) * size + ((x + size) % size)) * 4;

  return {
    size,
    data,
    get(x, y) {
      const i = idx(x, y);
      return hex([data[i], data[i + 1], data[i + 2]]);
    },
    alpha(x, y) {
      return data[idx(x, y) + 3] / 255;
    },
    set(x, y, color, a = 1) {
      const i = idx(x, y);
      const [r, g, b] = rgb(color);
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = Math.round(a * 255);
    },
    /** Call fn(x, y) for every pixel; a returned colour is written back. */
    each(fn) {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const c = fn(x, y);
          if (c !== undefined) this.set(x, y, c);
        }
      }
    },
  };
}

/** Turn a surface into a crisp, repeating pixel-art texture. */
export function surfaceToTexture(surface) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = surface.size;
  canvas.getContext('2d').putImageData(new ImageData(surface.data, surface.size), 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

/** Paint with `painter(surface)` and return the texture. */
export function paintTexture(size, painter) {
  const s = createSurface(size);
  painter(s);
  return surfaceToTexture(s);
}
