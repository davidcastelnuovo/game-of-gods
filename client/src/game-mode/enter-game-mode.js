import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera, scene } from '../render/scene.js';
import { gameClouds, setupSky } from '../render/sky.js';
import { EYE, player } from '../player/player.js';
import { _updateCooldownHUD } from '../gods/god-powers.js';
import { showInfo } from '../ui/library.js';
import { updateCostumeHUD, updateStatsHUD } from '../ui/library-cards.js';
import { _clearWorld } from '../world/persistence.js';
import { genGameWorld } from './world-gen.js';
import { spawnVillager, villagers } from './villagers.js';
import { gmMonsters } from './monsters.js';
import { initGameModeState, updateGameModeHUD } from './game-mode.js';
import { applyGodPassive } from '../gods/passives.js';

// ── Enter Game Mode ──────────────────────────────────────────
export async function enterGameMode() {
  // Create a virtual world data for game mode
  const gmWorldSZ = 64;
  const fakeWorldData = {
    id: 'game_mode_' + Date.now(),
    name: '⚔️ מוד המשחק — ' + (state.selectedGod?.name || 'אל'),
    size: gmWorldSZ,
    ownerId: state.currentUser?.id || 'local',
    inviteCode: '',
    blocks: [] // will generate
  };
  state.currentWorld = fakeWorldData;
  state.isOwner = false;
  state.worldSZ = gmWorldSZ;

  // Hide all screens
  ['loginScreen','worldSelectScreen','createWorldScreen',
   'godSelectScreen','weaponSelectScreen','modeSelectScreen'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });

  // Show loading
  document.getElementById('overlay').style.display = 'flex';
  document.getElementById('overlayMsg').textContent = 'יוצר עולם משחק...';
  const loadBar = document.getElementById('loadBar');
  const loadBarFill = document.getElementById('loadBarFill');
  loadBar.style.display = 'block';
  loadBarFill.style.width = '10%';

  await new Promise(r => setTimeout(r, 100));

  // Generate the world
  _clearWorld();
  loadBarFill.style.width = '30%';
  await new Promise(r => setTimeout(r, 50));

  genGameWorld(gmWorldSZ);
  loadBarFill.style.width = '70%';
  await new Promise(r => setTimeout(r, 50));

  // Spawn player at village center
  const mid = Math.floor(gmWorldSZ / 2);
  player.pos.set(mid + 0.5, 10, mid + 0.5);

  // Camera
  camera.position.set(player.pos.x, player.pos.y + EYE, player.pos.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  // Sky
  if (state.skyDome) { scene.remove(state.skyDome); state.skyDome = null; }
  if (state.sunSphere) { scene.remove(state.sunSphere); state.sunSphere = null; }
  if (state.moonSphere) { scene.remove(state.moonSphere); state.moonSphere = null; }
  gameClouds.forEach(c => scene.remove(c));
  gameClouds.length = 0;
  setupSky();

  applyGodPassive();
  loadBarFill.style.width = '85%';

  // Spawn villagers
  villagers.forEach(v => scene.remove(v.group));
  villagers.length = 0;
  for (let i = 0; i < 12; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 3 + Math.random() * 8;
    const vx = Math.floor(mid + Math.cos(angle) * r);
    const vz = Math.floor(mid + Math.sin(angle) * r);
    spawnVillager(vx, 8, vz);
  }

  loadBarFill.style.width = '100%';

  // Init game state
  state.gmState = initGameModeState();
  gmMonsters.length = 0;

  // Show game mode HUD, hide canvas-specific buttons
  document.getElementById('gameModeHUD').style.display = 'flex';
  document.getElementById('statsBar').style.display = 'flex';
  document.getElementById('exitGameBtn').style.display = 'block';
  document.getElementById('menuToggleBtn').style.display = 'block';
  document.getElementById('saveBtn').style.display = 'none';
  document.getElementById('inviteBtn').style.display = 'none';
  // Show minimap
  const mmEl = document.getElementById('miniMap');
  if (mmEl) mmEl.style.display = 'block';
  // Reset cooldown
  state.godPowerCooldownRemaining = 0; state.godPowerCooldownMax = 0;
  _updateCooldownHUD();

  state.playerHP = 100; state.playerMaxHP = 100;
  state.playerBelievers = 0; state.playerGold = 0; state.playerDivinity = 0;
  updateStatsHUD();
  updateGameModeHUD();

  document.getElementById('hud').textContent = `⚔️ ${fakeWorldData.name}`;
  updateCostumeHUD();

  // Show overlay to start
  loadBar.style.display = 'none';
  document.getElementById('overlayMsg').textContent = 'לחץ בכל מקום כדי להתחיל לשחק';
  document.getElementById('overlay').style.display = 'flex';

  showInfo('⚔️ מוד המשחק! הגן על הכפר ממפלצות. הרוג אויבים כדי לצבור מאמינים וכוח!', '#ffd700', 8000);
}
