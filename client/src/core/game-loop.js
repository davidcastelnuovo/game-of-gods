import { state } from './state.js';
import { renderer } from '../render/renderer.js';
import { camera, scene } from '../render/scene.js';
import { updateSky } from '../render/sky.js';
import { animateInteractBlocks } from '../world/interactive-blocks.js';
import { player, playerHeadInWater, playerInWater, updatePlayer } from '../player/player.js';
import { locked } from '../input/pointer-lock.js';
import { updateRayCast } from '../player/targeting.js';
import { updateArrows, updateDeathParticles } from '../combat/arrows.js';
import { updateCreatures } from '../creatures/index.js';
import { updateNpcs } from '../npcs/index.js';
import { _tickGodCooldown } from '../gods/god-powers.js';
import { cullDistantBlocks, updateFarLOD } from '../render/culling.js';
import { updateWaterFlow } from '../world/water-flow.js';
import { animateBlocks } from '../render/animated-blocks.js';
import { flushChunks } from '../world/chunks/chunk-meshes.js';
import { updateGhostEdges } from '../render/world-wrap.js';
import { _enterUnderwater, _exitUnderwater, spawnWaterSplash } from '../effects/splash.js';
import { updateRemotePlayers } from '../net/remote-players.js';
import { updateGameMode } from '../game-mode/game-mode.js';
import { _updateMiniMap } from '../ui/minimap.js';

// ── GAME LOOP ─────────────────────────────────────────
let prev = 0;
export function animate(t) {
  requestAnimationFrame(animate);
  const dt = Math.min((t - prev) / 1000, .05);
  prev = t;
  flushChunks(); // rebuild chunks changed since last frame (also while paused)
  if (locked) {
    updateSky(dt);
    updatePlayer(dt);
    updateRayCast();
    animateBlocks();
    animateInteractBlocks();
    cullDistantBlocks();
    updateFarLOD(player.pos.x, player.pos.z);
    updateGhostEdges(player.pos.x, player.pos.z);
    updateCreatures(dt);
    updateNpcs(dt);
    updateDeathParticles(dt);
    updateArrows(dt);
    updateWaterFlow();
    updateRemotePlayers();
    if (state.currentGameMode === 'game') updateGameMode(dt);
    // Tick god power cooldown
    _tickGodCooldown(dt);
    // Update minimap (game mode only)
    if (state.currentGameMode === 'game') _updateMiniMap();
    // Dionysus rainbow effect
    if (state.selectedGod?.id === 'dionysus' && state.dionysusActive) {
      renderer.domElement.style.filter = `hue-rotate(${(t/50)%360}deg) saturate(1.8)`;
    }
    // אפקט מתחת למים
    const _headUW = playerHeadInWater();
    if (_headUW !== state._wasUnderwater) {
      state._wasUnderwater = _headUW;
      if (_headUW) _enterUnderwater(); else _exitUnderwater();
    }
    // ── Splash trigger: player's feet/waist transition from dry → wet ──
    const _nowInWater = playerInWater();
    if (_nowInWater && !state._wasInWater) {
      // Impact intensity from the downward velocity (capped)
      const impact = Math.min(1.5, 0.6 + Math.max(0, -player.vel.y) * 0.25);
      spawnWaterSplash(player.pos.x, player.pos.y + 0.05, player.pos.z, impact);
    }
    state._wasInWater = _nowInWater;
  }
  renderer.render(scene, camera);
}
