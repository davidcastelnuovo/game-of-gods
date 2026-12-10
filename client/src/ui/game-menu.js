import { state } from '../core/state.js';
import { saveWorldNow } from '../world/persistence.js';
import { exitGame } from '../core/exit-game.js';
import { _exitToMenu, _restartGameMode } from './end-screens.js';
import { showInfo } from './info.js';

// ── תפריט במשחק (☰) ומסכי הסיום ──
const $ = (id) => document.getElementById(id);
const menu = $('menuDropdown');
const closeMenu = () => menu.classList.remove('open');

$('menuToggleBtn').addEventListener('click', () => {
  if (document.pointerLockElement) document.exitPointerLock();
  menu.classList.toggle('open');
});
document.addEventListener('pointerdown', e => { if (!menu.contains(e.target)) closeMenu(); });

$('saveBtn').addEventListener('click', () => { closeMenu(); saveWorldNow(); });
$('inviteBtn').addEventListener('click', () => {
  closeMenu();
  if (!state.currentWorld) return;
  const url = `${location.origin}/?invite=${state.currentWorld.inviteCode}`;
  navigator.clipboard.writeText(url).then(() => showInfo(`הקישור הועתק! שתף אותו עם חברים:\n${url}`, 'var(--c-turquoise)', 4000));
});
$('exitGameBtn').addEventListener('click', () => { closeMenu(); exitGame(); });

$('victoryRestartBtn').addEventListener('click', _restartGameMode);
$('victoryExitBtn').addEventListener('click', _exitToMenu);
$('gameOverRestartBtn').addEventListener('click', _restartGameMode);
$('gameOverExitBtn').addEventListener('click', _exitToMenu);
