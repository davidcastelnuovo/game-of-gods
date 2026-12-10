import { state } from '../core/state.js';
import { renderer } from '../render/renderer.js';
import { player } from '../player/player.js';
import { getPhase, setPhase } from '../ui/kit/phase.js';

// ── POINTER LOCK ──────────────────────────────────────
export let locked = false;
state.gameStarted = false;
export const overlay = document.getElementById('overlay');

function lock() { renderer.domElement.requestPointerLock(); }
// "הקש כדי לשחק" מוצג רק בשלב ready (styles/entry.css)
overlay.addEventListener('click', () => { if (getPhase() === 'ready') lock(); });
renderer.domElement.addEventListener('click', () => { if (!locked && getPhase() === 'game') lock(); });

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === renderer.domElement;
  if (locked) {
    state.gameStarted = true;
    setPhase('game');
  }
  // כשהמשחק כבר התחיל ו-Esc נלחץ — משחרר עכבר בלבד, לא מחזיר את מסך הפתיחה
});

document.addEventListener('mousemove', e => {
  if (!locked) return;
  player.yaw  -= e.movementX * 0.002;
  player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - e.movementY * 0.002));
});
