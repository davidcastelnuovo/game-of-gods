import { state } from '../core/state.js';
import { hasBlock, isWaterAt, setBlock } from '../world/instanced-blocks.js';
import { INTERACTIVE_TYPES, setInteractBlock } from '../world/interactive-blocks.js';
import { PH, PW, player } from './player.js';
import { lastHit } from './targeting.js';
import { playTone } from '../audio/sound.js';
import { showInfo } from '../ui/info.js';
import { queueWaterSpread } from '../world/water-flow.js';
import { wsSendBlock } from '../net/websocket.js';
import { triggerDirtySave } from '../world/persistence.js';

// ── BUILDING ──────────────────────────────────────────
// One place for "put the selected block against the face in the crosshair".
// Used by right click, the F key and a long press on touch screens.

/** Places state.selBlock next to the targeted face. Returns true if a block was placed. */
export function placeSelectedBlock() {
  if (!lastHit) return false;
  const hitRoot = lastHit.object.userData.isDoorPanel ? lastHit.object.parent : lastHit.object;
  const { x, y, z } = hitRoot.userData;
  const n = lastHit.face.normal;
  const nx = x + Math.round(n.x), ny = y + Math.round(n.y), nz = z + Math.round(n.z);

  // Never inside the player
  const pp = player.pos;
  const inX = nx + 1 > pp.x - PW && nx < pp.x + PW;
  const inY = ny + 1 > pp.y      && ny < pp.y + PH;
  const inZ = nz + 1 > pp.z - PW && nz < pp.z + PW;
  if (inX && inY && inZ) {
    showInfo('🧱 אי אפשר לבנות בתוך עצמך: הבט קצת קדימה', '#FFD700', 1800);
    return false;
  }

  // Doors and windows
  if (INTERACTIVE_TYPES.has(state.selBlock)) {
    // Facing mostly along X → thin door on X, otherwise on Z
    const orientX = Math.abs(Math.sin(player.yaw)) > Math.abs(Math.cos(player.yaw));
    setInteractBlock(nx, ny, nz, state.selBlock, { orientX });
    playTone(480, .08, 'sine');
    triggerDirtySave();
    return true;
  }

  // A solid block sinks through water to the bottom
  let placeY = ny;
  if (state.selBlock !== 'water') {
    while (placeY > 1 && isWaterAt(nx, placeY, nz) && !hasBlock(nx, placeY - 1, nz)) placeY--;
  }
  setBlock(nx, placeY, nz, state.selBlock);
  if (state.selBlock === 'water') queueWaterSpread(nx, placeY, nz, 0);   // placed water starts flowing
  playTone(480, .08, 'sine');
  wsSendBlock(nx, placeY, nz, state.selBlock);
  triggerDirtySave();
  return true;
}
