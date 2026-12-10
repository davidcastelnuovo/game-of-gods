import { animBlocks } from '../world/world-store.js';
import { mats } from '../media/textures/block-textures.js';

// ── ANIMATED WATER/LAVA ───────────────────────────────
// All water blocks share one material set (and all lava blocks one), so we
// animate the materials directly instead of iterating every block.
let tick = 0;
export function animateBlocks() {
  tick++;
  // Aegean water: dual-layer UV scroll for organic wave effect
  ['water','sea_shallow','sea_deep'].forEach(wid => {
    const wm = mats(wid);
    if (Array.isArray(wm)) {
      const wMap = wm[2].map;
      if (wMap) {
        wMap.offset.x = (tick * 0.0010) % 1;
        wMap.offset.y = (tick * 0.0005) % 1;
      }
      // Second layer shimmer via side faces
      const sMap = wm[0]?.map;
      if (sMap) {
        sMap.offset.x = (tick * -0.0006) % 1;
        sMap.offset.y = (tick *  0.0003) % 1;
      }
    }
  });
  if (tick % 20 !== 0) return; // color tint + lava update every 20 frames
  if (animBlocks.size === 0) return;

  const lava = mats('lava');
  if (Array.isArray(lava)) {
    const t = tick * 0.03;
    const g = Math.floor(50 + Math.sin(t) * 40);
    lava[2].color.setRGB(1, g / 255, 0);
  }
}
