/**
 * Day cycle: turns a time of day into sun position and sky/light colours,
 * all read from SKY_KEYS in the palette.
 */
import * as THREE from 'three';
import { SKY_KEYS } from '../palette.js';
import { sampleKeyColor, sampleKeyNumber } from '../textures/color.js';

/**
 * @param {number} phase 0..1 — 0 = sunrise, 0.25 = noon, 0.5 = sunset, 0.75 = midnight
 * @param {THREE.Vector3} [out] reused sun direction vector
 */
export function dayState(phase, out = new THREE.Vector3()) {
  const a = phase * Math.PI * 2;
  out.set(Math.cos(a) * 0.8, Math.sin(a), 0.35).normalize();
  const h = out.y;
  return {
    sunDirection: out,
    sunHeight: h,
    zenith: sampleKeyColor(SKY_KEYS, h, 'zenith'),
    horizon: sampleKeyColor(SKY_KEYS, h, 'horizon'),
    sun: sampleKeyColor(SKY_KEYS, h, 'sun'),
    light: sampleKeyNumber(SKY_KEYS, h, 'light'),
    ambient: sampleKeyNumber(SKY_KEYS, h, 'ambient'),
  };
}
