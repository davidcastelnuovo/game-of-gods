import * as THREE from 'three';
import { state } from '../core/state.js';
import { renderer } from '../render/renderer.js';
import { player } from '../player/player.js';

// ── POINTER LOCK ──────────────────────────────────────
export let locked = false;
state.gameStarted = false;
export const overlay = document.getElementById('overlay');

function lock() { renderer.domElement.requestPointerLock(); }
overlay.addEventListener('click', () => {
  // Don't lock pointer while world is loading (progress bar visible)
  if (document.getElementById('loadBar')?.style.display !== 'none') return;
  lock();
});
renderer.domElement.addEventListener('click', () => { if (!locked) lock(); });

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === renderer.domElement;
  if (locked) {
    state.gameStarted = true;
    overlay.style.display = 'none';
  } else if (!state.gameStarted) {
    overlay.style.display = 'flex';
  }
  // כשהמשחק כבר התחיל ו-Esc נלחץ — משחרר עכבר בלבד, לא מחזיר את מסך הפתיחה
});

document.addEventListener('mousemove', e => {
  if (!locked) return;
  player.yaw  -= e.movementX * 0.002;
  player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - e.movementY * 0.002));
});
