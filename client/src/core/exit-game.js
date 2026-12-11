import { state } from './state.js';
import { renderer } from '../render/renderer.js';
import { camera, scene } from '../render/scene.js';
import { teardownSky } from '../render/sky.js';
import { animBlocks, setOcean, world } from '../world/world-store.js';
import { clearChunks } from '../world/chunks/chunk-meshes.js';
import { animInteract, interactWorld } from '../world/interactive-blocks.js';
import { locked } from '../input/pointer-lock.js';
import { ray } from '../player/targeting.js';
import { clearOlympus } from '../olympus/index.js';
import { creatures } from '../creatures/index.js';
import { farTiles } from '../render/culling.js';
import { ghostMeshes } from '../render/world-wrap.js';
import { remotePlayers } from '../net/session.js';
import { saveWorldNow } from '../world/persistence.js';
import { villagers } from '../game-mode/villagers.js';
import { acidProjectiles, gmMonsters } from '../game-mode/monsters.js';
import { confirmDialog } from '../ui/kit/dialog.js';
import { showScreen } from '../ui/kit/screens.js';
import { coverVeil, revealVeil } from '../ui/kit/veil.js';
import { setMode } from '../ui/kit/phase.js';

// ── Exit game back to the title screen ─────────────────
export async function exitGame({ ask = true } = {}) {
  if (ask && !await confirmDialog('לצאת לתפריט הראשי?', { ok: 'יציאה', iconName: 'temple' })) return;
  await coverVeil(state.isOwner ? 'שומרים את העולם…' : 'חוזרים לתפריט…');
  // Save first if owner
  if (state.isOwner) await saveWorldNow().catch(() => {});
  // Disconnect WS
  if (state.gameWs) { try { state.gameWs.close(); } catch {} state.gameWs = null; }
  // Stop auto-save
  if (state.autoSaveTimer)  { clearInterval(state.autoSaveTimer);  state.autoSaveTimer  = null; }
  if (state.dirtySaveTimer) { clearTimeout(state.dirtySaveTimer);  state.dirtySaveTimer = null; }
  // Release pointer lock
  if (locked) { try { document.exitPointerLock(); } catch {} }
  state.gameStarted = false;
  clearChunks();
  world.clear(); animBlocks.clear(); setOcean(null);
  creatures.forEach(c => scene.remove(c.group)); creatures.length = 0;
  clearOlympus();
  remotePlayers.forEach(rp => scene.remove(rp.group)); remotePlayers.clear();
  // Clean up game mode
  villagers.forEach(v => scene.remove(v.group)); villagers.length = 0;
  gmMonsters.length = 0; state.gmState = null; state.currentGameMode = 'canvas';
  acidProjectiles.forEach(a => { scene.remove(a.mesh); scene.remove(a.trail); });
  acidProjectiles.length = 0; state._villageData = null;
  // Reset selection state
  state.selectedGogCostume = null; state.selectedGogCreature = null;
  // Clean up sky
  teardownSky();
  // Reset cooldown
  const _cdEl = document.getElementById('godPowerCooldown');
  if (_cdEl) _cdEl.style.display = 'none';
  state.godPowerCooldownRemaining = 0; state.godPowerCooldownMax = 0;
  // Hide end screens
  ['victoryScreen','gameOverScreen'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  // Reset god/zoom/fog/filter
  state.godZoomActive = false; state.dionysusActive = false;
  camera.fov = 75; camera.updateProjectionMatrix();
  renderer.domElement.style.filter = '';
  ray.far = 6;
  // (fog removed — nothing to reset here)
  state._wasUnderwater = false; state._wasInWater = false;
  document.getElementById('underwaterOverlay').style.display = 'none';
  const ambient = scene.children.find(c => c.isAmbientLight);
  if (ambient) ambient.intensity = 0.9;
  // Clean up local player body + first-person hands and reset camera mode
  if (state.playerBody) { scene.remove(state.playerBody); state.playerBody = null; }
  if (state.fpHands)    { camera.remove(state.fpHands);   state.fpHands    = null; }
  state.lmbDown = false;
  state.camMode = 0;
  state.camDist = 3.5;
  // Clean up far LOD tiles and ghost edge meshes
  farTiles.forEach(m => scene.remove(m));
  farTiles.clear();
  ghostMeshes.forEach(m => scene.remove(m));
  ghostMeshes.length = 0;
  interactWorld.forEach(m => scene.remove(m));
  interactWorld.clear();
  animInteract.clear();
  state.currentWorld = null; state.isOwner = false;
  // Back to the title screen, then lift the veil
  setMode('canvas');
  showScreen('title', { back: true });
  await revealVeil('menu');
}
