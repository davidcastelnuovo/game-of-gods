/**
 * Light screen pixelation: render at a lower resolution and upscale with crisp pixels.
 * Costs nothing extra (it actually renders fewer pixels) and needs no post-processing pass.
 */
import { STYLE } from '../style.js';

/** scale 1 = off, 2 = subtle, 3 = chunky. Defaults to STYLE.screenPixelScale. */
export function setScreenPixelation(renderer, scale = STYLE.screenPixelScale) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr / Math.max(1, scale));
  renderer.domElement.style.imageRendering = scale > 1 ? 'pixelated' : '';
}
