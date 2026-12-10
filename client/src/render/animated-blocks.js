import * as THREE from 'three';
import { animBlocks } from '../world/world-store.js';
import { imeshByID } from '../world/instanced-blocks.js';

// ── ANIMATED WATER/LAVA ───────────────────────────────
// With InstancedMesh, all water blocks share one material (and all lava
// blocks share one material), so we animate the material directly instead
// of iterating every block. Per-block position variation is sacrificed but
// the rippling effect remains and it's far cheaper.
let tick = 0;
export function animateBlocks() {
  tick++;
  // Aegean water: dual-layer UV scroll for organic wave effect
  ['water','sea_shallow','sea_deep'].forEach(wid => {
    const wIM = imeshByID[wid];
    if (wIM && Array.isArray(wIM.material)) {
      const wMap = wIM.material[2].map;
      if (wMap) {
        wMap.offset.x = (tick * 0.0010) % 1;
        wMap.offset.y = (tick * 0.0005) % 1;
      }
      // Second layer shimmer via side faces
      const sMap = wIM.material[0]?.map;
      if (sMap) {
        sMap.offset.x = (tick * -0.0006) % 1;
        sMap.offset.y = (tick *  0.0003) % 1;
      }
    }
  });
  if (tick % 20 !== 0) return; // color tint + lava update every 20 frames
  if (animBlocks.size === 0) return;

  // Aegean turquoise shimmer — oscillates between turquoise and deep blue
  const waterIM = imeshByID['water'];
  if (waterIM && Array.isArray(waterIM.material)) {
    const t = tick * 0.025;
    // Turquoise base: 0x00B4D8, shimmer toward 0x0096C7
    const r = 0x00, g = Math.floor(0xB4 + Math.sin(t) * 0x0E), b = Math.floor(0xD8 - Math.sin(t*0.7) * 0x10);
    waterIM.material[2].color.setRGB(r/255, g/255, b/255);
  }
  const shallowIM = imeshByID['sea_shallow'];
  if (shallowIM && Array.isArray(shallowIM.material)) {
    const t = tick * 0.02;
    const g = Math.floor(0xCA + Math.sin(t) * 0x0A), b = Math.floor(0xE4 - Math.sin(t*0.8) * 0x0C);
    shallowIM.material[2].color.setRGB(0x48/255, g/255, b/255);
  }
  const lavaIM = imeshByID['lava'];
  if (lavaIM && Array.isArray(lavaIM.material)) {
    const t = tick * 0.03;
    const g = Math.floor(50 + Math.sin(t) * 40);
    lavaIM.material[2].color.setRGB(1, g / 255, 0);
  }
}
