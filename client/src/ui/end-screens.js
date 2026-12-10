import * as THREE from 'three';
import { state } from '../core/state.js';
import { playTone } from '../audio/sound.js';
import { villagers } from '../game-mode/villagers.js';
import { GM_STAGES } from '../game-mode/game-mode.js';
import { enterGameMode } from '../game-mode/enter-game-mode.js';
import { exitGame } from '../core/exit-game.js';

// ── Victory / Game-Over screens ────────────────────────────
function _fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
}

function _buildStatRows(rows) {
  return rows.map(([label, val]) =>
    `<div class="endStatRow"><span>${label}</span><span class="val">${val}</span></div>`
  ).join('');
}

export function _showVictoryScreen() {
  const el = document.getElementById('victoryScreen');
  if (!el) return;
  const elapsed = state.gmState?.startTime ? Date.now() - state.gmState.startTime : 0;
  const stats = document.getElementById('victoryStats');
  if (stats) {
    stats.innerHTML = _buildStatRows([
      ['🏆 שלבים שהושלמו', GM_STAGES.length + '/' + GM_STAGES.length],
      ['👹 מפלצות שהוכנעו', state.gmState?.totalKills ?? 0],
      ['🙏 מאמינים שנצברו', state.gmState?.believers ?? 0],
      ['⚡ כוח שנותר', Math.round(state.gmState?.power ?? 0) + '%'],
      ['⏱️ זמן משחק', _fmtTime(elapsed)],
      ['🏘️ כפריים ששרדו', villagers.filter(v => v.alive).length],
    ]);
  }
  el.style.display = 'flex';
  // Fanfare
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'sine'), i * 180));
}

export function _showGameOverScreen() {
  const el = document.getElementById('gameOverScreen');
  if (!el) return;
  const elapsed = state.gmState?.startTime ? Date.now() - state.gmState.startTime : 0;
  const stats = document.getElementById('gameOverStats');
  if (stats) {
    stats.innerHTML = _buildStatRows([
      ['⚔️ שלב שהגעת אליו', (state.gmState?.stage ?? 0) + 1 + '/' + GM_STAGES.length],
      ['👹 מפלצות שהוכנעו', state.gmState?.totalKills ?? 0],
      ['🙏 מאמינים שנצברו', state.gmState?.believers ?? 0],
      ['⏱️ זמן שרידה', _fmtTime(elapsed)],
    ]);
  }
  el.style.display = 'flex';
}

export function _showStageAnnouncement(stageIdx) {
  const el = document.getElementById('stageAnnounce');
  if (!el) return;
  const stageData = GM_STAGES[stageIdx];
  if (!stageData) return;
  const icons = ['🌊', '⚡', '🔥', '☄️', '💀'];
  const colors = ['#1a6bb5', '#7b2d8b', '#c9184a', '#e76f51', '#03045e'];
  const icon  = document.getElementById('stageAnnounceIcon');
  const title = document.getElementById('stageAnnounceTitle');
  const sub   = document.getElementById('stageAnnounceSub');
  if (icon)  icon.textContent  = icons[stageIdx] || '⚡';
  if (title) {
    title.textContent = `שלב ${stageIdx + 1} — ${stageData.name}`;
    title.style.color = colors[stageIdx] || '#1a6bb5';
  }
  if (sub)   sub.textContent   = `${stageData.waves.length} גלים מתקרבים`;
  el.style.display = 'flex';
  setTimeout(() => { el.style.display = 'none'; }, 3500);
}

export function _restartGameMode() {
  ['victoryScreen','gameOverScreen'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  enterGameMode();
}

export function _exitToMenu() {
  ['victoryScreen','gameOverScreen'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  exitGame();
}
