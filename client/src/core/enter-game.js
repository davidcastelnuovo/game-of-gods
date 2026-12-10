import * as THREE from 'three';
import { state } from './state.js';
import { camera, scene } from '../render/scene.js';
import { gameClouds, setupSky } from '../render/sky.js';
import { world } from '../world/world-store.js';
import { EYE, player } from '../player/player.js';
import { spawnCreature } from '../creatures/creatures.js';
import { updateCostumeHUD, updateStatsHUD } from '../ui/library-cards.js';
import { updateOnlinePlayersHUD } from '../ui/online-players.js';
import { connectWS } from '../net/websocket.js';
import { loadWorldBlocks, startAutoSave } from '../world/persistence.js';
import { applyGodPassive } from '../gods/passives.js';

// ── Enter game ─────────────────────────────────────────
export async function enterGame(worldData, inviteCode) {
  state.currentWorld = worldData;
  state.isOwner = (state.currentUser.id === worldData.ownerId);
  state.worldSZ = worldData.size;

  // Hide all selection screens
  ['loginScreen','worldSelectScreen','createWorldScreen',
   'godSelectScreen','weaponSelectScreen','modeSelectScreen'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });

  // Load terrain (async for large worlds — shows progress bar)
  await loadWorldBlocks(worldData.blocks);

  // Spawn player on the highest land column closest to the map center.
  // For Cyclades worlds the center is often ocean, so we spiral out until
  // we find a non-water top block above sea level.
  const mid = Math.floor(state.worldSZ / 2);
  const SEA_LEVEL = 6;
  function topBlockAt(sx, sz) {
    for (let y = 40; y >= 1; y--) {
      const info = world.get(`${sx}|${y}|${sz}`);
      if (info && info.id !== 'water') return y;
    }
    return -1;
  }
  let spawnX = mid, spawnZ = mid, spawnY = -1;
  outer:
  for (let radius = 0; radius < state.worldSZ / 2; radius++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius && radius > 0) continue;
        const sx = mid + dx, sz = mid + dz;
        if (sx < 0 || sz < 0 || sx >= state.worldSZ || sz >= state.worldSZ) continue;
        const ty = topBlockAt(sx, sz);
        if (ty > SEA_LEVEL) {
          spawnX = sx; spawnZ = sz; spawnY = ty + 1;
          break outer;
        }
      }
    }
  }
  if (spawnY < 0) spawnY = SEA_LEVEL + 2; // fallback — spawn above sea
  player.pos.set(spawnX + 0.5, spawnY, spawnZ + 0.5);

  // Camera
  camera.position.set(player.pos.x, player.pos.y + EYE, player.pos.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  // Setup sky dome / sun / clouds (reset if re-entering game)
  if (state.skyDome) { scene.remove(state.skyDome); state.skyDome = null; }
  if (state.sunSphere) { scene.remove(state.sunSphere); state.sunSphere = null; }
  if (state.moonSphere) { scene.remove(state.moonSphere); state.moonSphere = null; }
  gameClouds.forEach(c => scene.remove(c));
  gameClouds.length = 0;
  setupSky();

  // Apply selected god passive effects
  applyGodPassive();

  // Show in-game HUD
  if (state.isOwner) {
    document.getElementById('saveBtn').style.display   = 'block';
    document.getElementById('inviteBtn').style.display = 'block';
    startAutoSave();
  }
  document.getElementById('exitGameBtn').style.display = 'block';
  document.getElementById('onlinePlayers').style.display = 'block';
  document.getElementById('menuToggleBtn').style.display = 'block';
  document.getElementById('statsBar').style.display = 'flex';
  document.getElementById('gameModeHUD').style.display = 'none';
  updateOnlinePlayersHUD();

  // Reset game stats
  state.playerHP = 100; state.playerMaxHP = 100;
  state.playerBelievers = 0; state.playerGold = 0; state.playerDivinity = 0;
  updateStatsHUD();

  // Update HUD title (with costume emojis if equipped)
  document.getElementById('hud').textContent = `⚡ ${worldData.name}`;
  updateCostumeHUD();

  // Connect WebSocket
  connectWS(worldData.id, inviteCode || '');

  // Spawn companion creature if selected in creature select
  if (state.selectedGogCreature) {
    setTimeout(() => {
      try { spawnCreature(state.selectedGogCreature.creatureId); } catch(e) {}
    }, 800);
  }

  // Show game overlay (click to lock pointer)
  document.getElementById('overlay').style.display = 'flex';
}
