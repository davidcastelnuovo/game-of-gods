import { state } from '../core/state.js';
import { camera, scene } from '../render/scene.js';
import { setupSky } from '../render/sky.js';
import { EYE, player } from '../player/player.js';
import { _updateCooldownHUD } from '../gods/god-powers.js';
import { showInfo } from '../ui/info.js';
import { updateCostumeHUD, updateStatsHUD } from '../ui/library-cards.js';
import { _clearWorld } from '../world/persistence.js';
import { GM_SEA_SURFACE, genGameWorld } from './world-gen.js';
import { spawnVillager, villagers } from './villagers.js';
import { gmMonsters } from './monsters.js';
import { initGameModeState } from './game-mode.js';
import { applyGodPassive } from '../gods/passives.js';
import { hideScreens } from '../ui/kit/screens.js';
import { coverVeil, revealVeil, setVeilProgress } from '../ui/kit/veil.js';
import { setMode, setOwner } from '../ui/kit/phase.js';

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

  // Scene transition: the veil covers the screen while the village is built
  await coverVeil('בונים את הכפר…');
  hideScreens();
  setMode('game');
  setOwner(false);
  setVeilProgress(0.1);

  // Generate the world
  _clearWorld();
  setVeilProgress(0.3);
  await new Promise(r => setTimeout(r, 50));

  genGameWorld(gmWorldSZ);
  setVeilProgress(0.7);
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
  setupSky({ seaSurface: GM_SEA_SURFACE });

  applyGodPassive();
  setVeilProgress(0.85);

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

  setVeilProgress(1.0);

  // Init game state
  state.gmState = initGameModeState();
  gmMonsters.length = 0;

  // Reset cooldown
  state.godPowerCooldownRemaining = 0; state.godPowerCooldownMax = 0;
  _updateCooldownHUD();

  state.playerHP = 100; state.playerMaxHP = 100;
  state.playerBelievers = 0; state.playerGold = 0; state.playerDivinity = 0;
  updateStatsHUD();

  updateCostumeHUD();

  // Lift the veil onto "tap to play"
  await revealVeil('ready');

  showInfo('הגנה על הכפר! הבס מפלצות כדי לצבור מאמינים וכוח', 'var(--c-gold-hi)', 6000);
}
