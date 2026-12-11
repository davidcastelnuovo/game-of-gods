import { IS_ARTIFACT } from '../config/target.js';
import { state } from '../core/state.js';
import { WEAPON_DEFS, playerCostume } from '../player/costume.js';
import { showInfo } from './info.js';
import { showGodSelect, showWeaponSelect } from './select-screens.js';
import { _inviteFromURL } from '../net/session.js';
import { api } from '../net/api.js';
import { saveWorldNow } from '../world/persistence.js';
import { showModeSelect } from '../game-mode/world-gen.js';
import { _exitToMenu, _restartGameMode } from './end-screens.js';
import { enterGameMode } from '../game-mode/enter-game-mode.js';
import { enterGame } from '../core/enter-game.js';
import { exitGame } from '../core/exit-game.js';
import { showWorldSelect } from './world-select.js';

// ── Auth init ──────────────────────────────────────────
export function initAuth() {
  // ── Login / Register buttons ──
  document.getElementById('loginBtn').addEventListener('click', async () => {
    document.getElementById('loginErr').textContent = '';
    try {
      const d = await api('POST', '/api/auth/login', {
        username: document.getElementById('loginUser').value.trim(),
        password: document.getElementById('loginPass').value,
      });
      state.currentUser = { ...d, id: d.userId }; // normalize: server returns userId, code uses .id
      afterLogin();
    } catch (e) { document.getElementById('loginErr').textContent = e.message; }
  });

  document.getElementById('registerBtn').addEventListener('click', async () => {
    document.getElementById('loginErr').textContent = '';
    try {
      const d = await api('POST', '/api/auth/register', {
        username: document.getElementById('loginUser').value.trim(),
        password: document.getElementById('loginPass').value,
      });
      state.currentUser = { ...d, id: d.userId }; // normalize: server returns userId, code uses .id
      afterLogin();
    } catch (e) { document.getElementById('loginErr').textContent = e.message; }
  });

  // Allow Enter key
  ['loginUser','loginPass'].forEach(id => {
    document.getElementById(id).addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('loginBtn').click();
    });
  });

  // ── Logout ──
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    try { await api('POST', '/api/auth/logout'); } catch {}
    state.currentUser = null;
    document.getElementById('worldSelectScreen').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
  });

  // ── New world button ──
  document.getElementById('newWorldBtn').addEventListener('click', () => {
    document.getElementById('worldSelectScreen').style.display = 'none';
    document.getElementById('createWorldScreen').style.display = 'flex';
    document.getElementById('newWorldName').focus();
  });

  // ── Create world confirm ──
  // Every new world is now a fixed-size Cyclades island archipelago.
  document.getElementById('createWorldConfirm').addEventListener('click', async () => {
    const name = document.getElementById('newWorldName').value.trim();
    if (!name) { document.getElementById('createWorldErr').textContent = 'הזן שם לעולם'; return; }
    document.getElementById('createWorldErr').textContent = '⏳ יוצר עולם…';
    document.getElementById('createWorldConfirm').disabled = true;
    try {
      const worldData = await api('POST', '/api/worlds', { name, type: 'cyclades' });
      document.getElementById('createWorldConfirm').disabled = false;
      showGodSelect(worldData, '');
    } catch (e) {
      document.getElementById('createWorldErr').textContent = e.message;
      document.getElementById('createWorldConfirm').disabled = false;
    }
  });

  // ── Create world cancel ──
  document.getElementById('createWorldCancel').addEventListener('click', showWorldSelect);

  // ── Join by invite code ──
  document.getElementById('joinInviteBtn').addEventListener('click', async () => {
    const code = document.getElementById('inviteCodeInput').value.trim();
    if (!code) return;
    document.getElementById('worldSelectErr').textContent = 'מחפש עולם…';
    try {
      const { worldId } = await api('GET', `/api/worlds/invite/${encodeURIComponent(code)}`);
      const worldData   = await api('GET', `/api/worlds/${worldId}?invite=${encodeURIComponent(code)}`);
      showGodSelect(worldData, code);
    } catch (e) {
      document.getElementById('worldSelectErr').textContent = e.message;
    }
  });

  // ── God select screen buttons ──
  document.getElementById('godConfirmBtn').addEventListener('click', () => {
    if (!state.selectedGod || !state._pendingWorldData) return;
    showWeaponSelect();
  });
  document.getElementById('godBackBtn').addEventListener('click', () => {
    document.getElementById('godSelectScreen').style.display = 'none';
    showWorldSelect();
  });
  // ── Weapon select screen buttons ──
  document.getElementById('weaponConfirmBtn').addEventListener('click', () => {
    if (!state._pendingWorldData) return;
    // Apply selected weapon to playerCostume
    if (state.selectedGogWeapon) {
      const _gogWeaponMap = {
        bolt:'staff', trident:'trident', axedual:'axe', huntbow:'bow',
        aegis:'sword', hammer:'axe', caduceus:'staff', gladius:'sword'
      };
      const mappedId = _gogWeaponMap[state.selectedGogWeapon.id];
      const match = WEAPON_DEFS.find(w => w.id === mappedId)
                 || WEAPON_DEFS.find(w => w.id === state.selectedGogWeapon.id)
                 || WEAPON_DEFS.find(w => state.selectedGogWeapon.emoji.includes(w.e))
                 || WEAPON_DEFS[0];
      if (match) playerCostume.weapon = match.id;
      playerCostume._gogWeaponDamage = state.selectedGogWeapon.damage;
    }
    showModeSelect();
  });
  document.getElementById('weaponBackBtn').addEventListener('click', () => {
    document.getElementById('weaponSelectScreen').style.display = 'none';
    showGodSelect(state._pendingWorldData, state._pendingInviteCode);
  });

  // ── Mode select screen buttons ──
  document.getElementById('modeBackBtn').addEventListener('click', () => {
    document.getElementById('modeSelectScreen').style.display = 'none';
    showWeaponSelect();
  });
  document.getElementById('modeCanvas').addEventListener('click', () => {
    state.currentGameMode = 'canvas';
    document.getElementById('modeSelectScreen').style.display = 'none';
    enterGame(state._pendingWorldData, state._pendingInviteCode);
  });
  document.getElementById('modeGame').addEventListener('click', () => {
    state.currentGameMode = 'game';
    document.getElementById('modeSelectScreen').style.display = 'none';
    enterGameMode();
  });

  // ── Exit game button ──
  document.getElementById('exitGameBtn').addEventListener('click', exitGame);

  // ── Save / Invite buttons in-game ──
  document.getElementById('saveBtn').addEventListener('click', saveWorldNow);
  document.getElementById('inviteBtn').addEventListener('click', () => {
    if (!state.currentWorld) return;
    const url = `${location.origin}/?invite=${state.currentWorld.inviteCode}`;
    navigator.clipboard.writeText(url).then(() => {
      showInfo(`🔗 הקישור הועתק! שתף אותו עם חברים:\n${url}`, '#00E5FF', 4000);
    });
  });

  // ── Victory / Game-Over screen buttons ──
  document.getElementById('victoryRestartBtn').addEventListener('click', _restartGameMode);
  document.getElementById('victoryExitBtn').addEventListener('click', _exitToMenu);
  document.getElementById('gameOverRestartBtn').addEventListener('click', _restartGameMode);
  document.getElementById('gameOverExitBtn').addEventListener('click', _exitToMenu);

  // ── Show initial screen ──
  // גרסת ארטיפקט: אין חשבונות — נכנסים ישר לבחירת עולם
  if (IS_ARTIFACT) {
    state.currentUser = { token: 'local', userId: 'local', id: 'local', username: 'שחקן' };
    afterLogin();
    return;
  }
  document.getElementById('loginScreen').style.display = 'flex';
}

async function afterLogin() {
  // If arrived via invite link, skip world select and join directly
  if (_inviteFromURL) {
    try {
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('loginErr').textContent = 'מצטרף לעולם…';
      const { worldId } = await api('GET', `/api/worlds/invite/${encodeURIComponent(_inviteFromURL)}`);
      const worldData   = await api('GET', `/api/worlds/${worldId}?invite=${encodeURIComponent(_inviteFromURL)}`);
      showGodSelect(worldData, _inviteFromURL);
      return;
    } catch (e) {
      document.getElementById('loginScreen').style.display = 'flex';
      document.getElementById('loginErr').textContent = 'קוד הזמנה לא תקין — ' + e.message;
      return;
    }
  }
  showWorldSelect();
}
