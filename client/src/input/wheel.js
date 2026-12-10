import * as THREE from 'three';
import { state } from '../core/state.js';
import { PALETTE } from '../config/blocks.js';
import { player } from '../player/player.js';
import { selectBlock } from './keyboard.js';
import { locked } from './pointer-lock.js';

// ── Unified scroll wheel handler ──────────────────────────
// Plain scroll        (3rd-person only) → tilt camera pitch up/down
// Scroll + Shift      (3rd-person only) → zoom in / out
// Scroll + Alt/Option (any mode)        → cycle selected block
window.addEventListener('wheel', e => {
  if (!locked) return;
  e.preventDefault();
  const dir = e.deltaY > 0 ? 1 : -1;
  if (e.altKey) {
    // Alt + scroll → change selected block
    const i = PALETTE.indexOf(state.selBlock);
    selectBlock(PALETTE[(i + dir + PALETTE.length) % PALETTE.length]);
  } else if (e.shiftKey && state.camMode !== 0) {
    // Shift + scroll → zoom distance (3rd-person)
    state.camDist = Math.max(1.5, Math.min(14, state.camDist + e.deltaY * 0.008));
  } else if (!e.shiftKey && !e.altKey && state.camMode !== 0) {
    // Plain scroll → orbit pitch (tilt camera up/down around player)
    player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch + e.deltaY * 0.003));
  }
}, { passive: false });
