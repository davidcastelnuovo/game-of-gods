import { state } from './state.js';
import { camera, scene } from '../render/scene.js';
import { setupSky } from '../render/sky.js';
import { setOcean, world } from '../world/world-store.js';
import { SEA_LEVEL, SEA_SURFACE, isSeaWorld, SKY_FLOOR } from '../../../shared/config/world.mjs';
import { ARCHIPELAGO } from '../../../shared/config/islands.mjs';
import { archipelagoSpawn } from '../../../shared/world/archipelago.mjs';
import { EYE, player } from '../player/player.js';
import { spawnCreature } from '../creatures/index.js';
import { updateCostumeHUD, updateStatsHUD } from '../ui/library-cards.js';
import { updateOnlinePlayersHUD } from '../ui/online-players.js';
import { connectWS } from '../net/websocket.js';
import { loadWorldBlocks, startAutoSave } from '../world/persistence.js';
import { applyGodPassive } from '../gods/passives.js';
import { populateOlympus } from '../olympus/index.js';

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

  // Spawn: sea worlds start at the archipelago's spawn point (Parikia quay),
  // other worlds on the land column closest to the map center.
  setOcean(worldData.type);
  const start = isSeaWorld(worldData.type)
    ? archipelagoSpawn(ARCHIPELAGO)
    : { x: Math.floor(state.worldSZ / 2), z: Math.floor(state.worldSZ / 2), minY: SEA_LEVEL + 1 };
  const { x: spawnX, y: spawnY, z: spawnZ } = findLandNear(start);
  player.pos.set(spawnX + 0.5, spawnY, spawnZ + 0.5);
  if (start.yaw !== undefined) { player.yaw = start.yaw; player.pitch = 0; }

  // Camera
  camera.position.set(player.pos.x, player.pos.y + EYE, player.pos.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  // Setup sky dome / sun / clouds (reset if re-entering game)
  setupSky({ seaSurface: isSeaWorld(worldData.type) ? SEA_SURFACE : null });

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
  document.getElementById('believersBar').style.display = 'flex';
  updateOnlinePlayersHUD();

  // Reset game stats
  state.playerHP = 100; state.playerMaxHP = 100;
  state.playerBelievers = 0; state.playerGold = 0; state.playerDivinity = 0;
  updateStatsHUD();

  // Update HUD title (with costume emojis if equipped)
  updateCostumeHUD();

  // Connect WebSocket
  connectWS(worldData.id, inviteCode || '');

  // The gods and creatures of Olympus (sea worlds float it above Paros)
  if (isSeaWorld(worldData.type)) populateOlympus();

  // Spawn companion creature if selected in creature select
  if (state.selectedGogCreature) {
    setTimeout(() => {
      try { spawnCreature(state.selectedGogCreature.creatureId); } catch(e) {}
    }, 800);
  }

  // Show game overlay (click to lock pointer)
  document.getElementById('overlay').style.display = 'flex';
}

// Highest solid (non-water) ground block of a column, or -1 (sky islands don't count).
function topBlockAt(x, z) {
  for (let y = SKY_FLOOR - 1; y >= 1; y--) {
    const info = world.get(`${x}|${y}|${z}`);
    if (info && info.id !== 'water') return y;
  }
  return -1;
}

// Spiral out from start until a column's top is at least start.minY.
function findLandNear({ x: cx, z: cz, minY }) {
  for (let radius = 0; radius < state.worldSZ / 2; radius++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
        const x = cx + dx, z = cz + dz;
        if (x < 0 || z < 0 || x >= state.worldSZ || z >= state.worldSZ) continue;
        const top = topBlockAt(x, z);
        if (top >= minY) return { x, y: top + 1, z };
      }
    }
  }
  return { x: cx, y: SEA_LEVEL + 2, z: cz }; // no land at all: spawn above the sea
}
