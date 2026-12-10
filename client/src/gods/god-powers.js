import * as THREE from 'three';
import { state } from '../core/state.js';

// ── God state ──────────────────────────────────────────
state.selectedGod = null;
state.godZoomActive = false;
state.apolloSkyIdx = 0;
state.dionysusActive = false;

// ── God power cooldown system ──────────────────────────
// Cooldown durations (seconds) per god id
const GOD_COOLDOWNS = {
  zeus: 8, hermes: 3, apollo: 6, athena: 5,
  aphrodite: 10, poseidon: 10, hephaestus: 7,
  ares: 6, artemis: 4, demeter: 8, dionysus: 5, hades: 6
};
state.godPowerCooldownRemaining = 0; // seconds left
state.godPowerCooldownMax = 0; // total cooldown for current god

export function _startGodCooldown() {
  if (!state.selectedGod) return;
  const cd = GOD_COOLDOWNS[state.selectedGod.id] || 5;
  state.godPowerCooldownRemaining = cd;
  state.godPowerCooldownMax       = cd;
  _updateCooldownHUD();
}

export function _tickGodCooldown(dt) {
  if (state.godPowerCooldownRemaining <= 0) return;
  state.godPowerCooldownRemaining = Math.max(0, state.godPowerCooldownRemaining - dt);
  _updateCooldownHUD();
}

export function _updateCooldownHUD() {
  const el   = document.getElementById('godPowerCooldown');
  const ov   = document.getElementById('cdOverlay');
  const txt  = document.getElementById('godPowerCdText');
  const icon = document.getElementById('cdIcon');
  if (!el) return;
  if (!state.selectedGod) { el.style.display = 'none'; return; }
  el.style.display = 'flex';
  if (icon) icon.textContent = state.selectedGod.emoji || 'R';
  if (ov) {
    const pct = state.godPowerCooldownMax > 0 ? state.godPowerCooldownRemaining / state.godPowerCooldownMax : 0;
    ov.style.transform = `scaleY(${pct})`;
  }
  if (txt) {
    txt.textContent = state.godPowerCooldownRemaining > 0
      ? Math.ceil(state.godPowerCooldownRemaining) + 's'
      : '';
  }
}
state._pendingWorldData = null;
state._pendingInviteCode = '';
state.camMode = 0;       // 0=first-person, 1=back, 2=front, 3=bird's-eye
state.camDist = 3.5;     // 3rd-person orbit distance; scroll wheel changes it
state.playerBody = null;    // THREE.Group — local player body (visible in 3rd-person modes)
state.fpHands = null;    // THREE.Group, child of camera — first-person arm view
state.fpBody = null;    // THREE.Group, child of camera — first-person body overlay (legs)
state.lmbDown = false;   // is left mouse button currently held (for mining animation)
state.lastHitCreature = null;    // creature data object under crosshair (for combat)
export const deathParticles = [];
