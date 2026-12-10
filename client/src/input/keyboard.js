import { state } from '../core/state.js';
import { scene } from '../render/scene.js';
import { BD, PALETTE } from '../config/blocks.js';
import { player } from '../player/player.js';
import { locked } from './pointer-lock.js';
import { playTone } from '../audio/sound.js';
import { _startGodCooldown } from '../gods/god-powers.js';
import { clearLibPlacing } from '../ui/library.js';
import { showInfo } from '../ui/info.js';
import { _godRPowerVsMonsters } from '../gods/powers-vs-monsters.js';
import { placeSelectedBlock } from '../player/building.js';

// ── INPUT ─────────────────────────────────────────────
export const K = {};

export function selectBlock(id) {
  state.selBlock = id;
  clearLibPlacing(); // בחירת בלוק מבטלת בחירה מהספרייה
  document.querySelectorAll('.tb').forEach(b => b.classList.toggle('sel', b.dataset.block === id));
  showInfo('▣ ' + BD[id].e + ' ' + BD[id].n, '#FFD700', 1500);
}

/** מעבר בין טיסה להליכה — משותף למקלדת (רווח כפול) ולמגע (הקשה כפולה) */
export function toggleFly() {
  player.flying = !player.flying;
  player.vel.set(0, 0, 0);
  player.onGround = false;
  showInfo(player.flying ? '🕊️ מצב טיסה פעיל' : '🦶 מצב הליכה פעיל', player.flying ? '#00E5FF' : '#FFD700', 2000);
  playTone(player.flying ? 660 : 330, .2, 'sine');
}

window.addEventListener('keydown', e => {
  K[e.code] = true;
  if (e.code === 'Space') e.preventDefault();

  // Double-tap Space → toggle fly mode
  // e.repeat=true means key is held down (repeated) — ignore those to avoid accidental toggling
  if (e.code === 'Space' && !e.repeat) {
    const now = performance.now();
    if (now - state.lastSpaceTime < 300) toggleFly();
    state.lastSpaceTime = now;
  }

  // Number keys 1–9, 0 → select block slot
  const num = parseInt(e.key);
  if (!isNaN(num)) {
    const idx = num === 0 ? 9 : num - 1;
    if (PALETTE[idx]) selectBlock(PALETTE[idx]);
  }
  // Q / E → cycle left / right
  if (e.code === 'KeyQ') {
    const i = PALETTE.indexOf(state.selBlock);
    selectBlock(PALETTE[(i - 1 + PALETTE.length) % PALETTE.length]);
  }
  if (e.code === 'KeyE') {
    const i = PALETTE.indexOf(state.selBlock);
    selectBlock(PALETTE[(i + 1) % PALETTE.length]);
  }
  // R → God special power (with cooldown)
  if (e.code === 'KeyR' && locked && !e.repeat && state.selectedGod?.keyR) {
    if (state.godPowerCooldownRemaining > 0) {
      showInfo(`⏳ הכוח בטעינה... ${Math.ceil(state.godPowerCooldownRemaining)}s`, state.selectedGod.color || '#FFD700', 1000);
    } else {
      // In game mode: use combat power vs monsters; in canvas mode: use build power
      if (state.currentGameMode === 'game') {
        _godRPowerVsMonsters();
      } else {
        state.selectedGod.keyR();
      }
      _startGodCooldown();
    }
  }

  // V → cycle camera mode (first-person → back → front → bird's-eye → …)
  if (e.code === 'KeyV' && locked && !e.repeat) {
    state.camMode = (state.camMode + 1) % 4;
    const modeNames = ['👁️ מבט ראשון', '🎮 מגב', '🤩 מקדימה', '🦅 מלמעלה'];
    showInfo(modeNames[state.camMode], '#FFD700', 1500);
  }

  // G → cycle render distance (12 → 20 → 30 → 40 → back to 12)
  if (e.code === 'KeyG' && locked && !e.repeat) {
    const dists = [12, 20, 30, 40];
    const next = dists[(dists.indexOf(state.RENDER_DIST) + 1) % dists.length];
    state.RENDER_DIST = next;
    state.FAR_DIST    = state.RENDER_DIST * 4;
    // Fog kept invisible — horizon is clean regardless of render distance
    scene.fog.near = 9000;
    scene.fog.far  = 10000;
    state.cullTick = 0; // force immediate re-cull (LOD system removed)
    showInfo(`🌄 מרחק תצוגה: ${state.RENDER_DIST}`, '#87CEEB', 2000);
  }

  // F → place block (same as right click; with a library item selected, library-cards places it)
  if (e.code === 'KeyF' && locked && !state.placingItem) placeSelectedBlock();
});
window.addEventListener('keyup', e => { K[e.code] = false; });
