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

  const lavaIM = imeshByID['lava'];
  if (lavaIM && Array.isArray(lavaIM.material)) {
    const t = tick * 0.03;
    const g = Math.floor(50 + Math.sin(t) * 40);
    lavaIM.material[2].color.setRGB(1, g / 255, 0);
  }
}
