import * as THREE from 'three';
import { state } from '../core/state.js';
import { renderer } from '../render/renderer.js';
import { scene } from '../render/scene.js';
import { ray } from '../player/targeting.js';
import { playerCostume } from '../player/costume.js';
import { GOG_COSTUME_DEFS } from '../config/select-cards.js';
import { updateCostumeHUD } from '../ui/library-cards.js';
import { createGodBody } from '../player/body.js';
import { createFPBody, createFPHands, updateBodyWeapon, updateFPWeapon } from '../player/first-person.js';

// ── Apply god passive effects on game start ─────────────
export function applyGodPassive() {
  // Reset to defaults first
  ray.far = 6;
  const ambient = scene.children.find(c => c.isAmbientLight);
  if (ambient) ambient.intensity = 0.9;
  // Default: fog pushed far off (invisible horizon)
  scene.fog.near = 9000; scene.fog.far = 10000;
  renderer.domElement.style.filter = '';

  if (!state.selectedGod) { updateGodBadge(); return; }

  // Apollo / Artemis — extended ray
  if (state.selectedGod.rayMult) ray.far = 6 * state.selectedGod.rayMult;

  // Hades — ambient boost only (fog stays invisible; night vision is the default anyway)
  if (state.selectedGod.id === 'hades') {
    if (ambient) ambient.intensity = 2.2;
  }

  updateGodBadge();
  createGodBody(state.selectedGod);  // build / replace 3rd-person body mesh
  createFPHands(state.selectedGod);  // build / replace first-person hand view
  createFPBody(state.selectedGod);   // build / replace first-person body overlay (legs)
  updateBodyWeapon();           // re-attach weapon to newly built body
  updateFPWeapon();             // re-attach weapon to FP hands

  // ── Auto-apply god's matching costume armor ──
  const _godCostumeMap = {
    zeus:'zeus_royal', poseidon:'poseidon_sea', hades:'hades_hell',
    artemis:'artemis_hunter', athena:'athena_guard', hephaestus:'heph_smith',
    hermes:'hermes_msg', ares:'ares_war'
  };
  const _costumeId = _godCostumeMap[state.selectedGod.id];
  if (_costumeId) {
    const _godCostume = GOG_COSTUME_DEFS.find(c => c.id === _costumeId);
    if (_godCostume?.armorId) {
      playerCostume.armor = _godCostume.armorId;
      updateCostumeHUD();
      // Highlight the matching card in the library (if already built)
      document.querySelectorAll('#libGogCostumeGrid .libGogCard').forEach((c, i) => {
        c.classList.toggle('sel', GOG_COSTUME_DEFS[i]?.id === _costumeId);
      });
    }
  }
}

function updateGodBadge() {
  const badge = document.getElementById('godBadge');
  if (!badge) return;
  if (!state.selectedGod) { badge.style.display = 'none'; return; }
  badge.textContent = `${state.selectedGod.emoji} ${state.selectedGod.name}`;
  badge.style.color = state.selectedGod.color;
  badge.style.display = 'block';
}
