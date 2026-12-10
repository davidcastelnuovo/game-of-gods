import * as THREE from 'three';
import { state } from '../core/state.js';
import { GOD_DEFS } from '../config/gods.js';
import { GOG_SPRITES } from '../media/sprites/god-sprites.js';
import { GOG_IMAGES, WEAPON_IMAGES } from '../media/image-sets.js';
import { GOG_DISPLAY, GOG_WEAPON_DEFS } from '../config/select-cards.js';

// ── Build god selection grid ──────────────────────────────
function buildGogGrid() {
  const grid = document.getElementById('gogGrid');
  if (!grid || grid.children.length > 0) return;
  GOG_DISPLAY.forEach(gd => {
    const godDef = GOD_DEFS.find(g => g.id === gd.id);
    if (!godDef) return;
    const card = document.createElement('div');
    card.className = 'gogCard';
    card.dataset.godId = gd.id;
    const img64 = GOG_IMAGES[gd.id];
    const sprite = GOG_SPRITES[gd.id];
    if (img64) {
      card.innerHTML = `
        <img src="${img64}" style="position:absolute;inset:0 0 36px 0;width:100%;height:calc(100% - 36px);object-fit:cover;object-position:center top;display:block;">
        <div class="gogCardName">${gd.nameHeb}</div>`;
    } else if (sprite) {
      card.innerHTML = `<div class="gogCardSprite">${sprite}</div>
         <div class="gogCardName">${gd.nameHeb}</div>`;
    } else {
      card.innerHTML = `<div class="gogCardBg" style="background:${gd.bg}"></div>
         <div class="gogCardDeco"><span>${gd.deco[0]}</span><span>${gd.deco[1]}</span></div>
         <div class="gogCardChar">${gd.emoji}</div>
         <div class="gogCardName">${gd.nameHeb}</div>`;
    }
    card.addEventListener('click', () => {
      document.querySelectorAll('#gogGrid .gogCard').forEach(c => c.classList.remove('sel'));
      card.classList.add('sel');
      state.selectedGod = godDef;
      document.getElementById('godDesc').innerHTML =
        `<span style="color:#ffd700">${gd.emoji} ${gd.nameHeb}</span> — ${godDef.domain}`;
      const cb = document.getElementById('godConfirmBtn');
      cb.disabled = false;
      cb.textContent = `המשך כ-${gd.nameHeb} ⚡`;
      // Brief sparkle flash on card
      card.style.filter = 'brightness(1.6)';
      setTimeout(() => { card.style.filter = ''; }, 180);
    });
    grid.appendChild(card);
  });
}
buildGogGrid();









function buildWeaponSelectGrid() {
  const grid = document.getElementById('weaponSelectGrid');
  if (!grid || grid.children.length > 0) return;
  GOG_WEAPON_DEFS.forEach(wd => {
    const card = document.createElement('div');
    card.className = 'gogCard';
    card.dataset.weaponId = wd.id;
    const wImg = WEAPON_IMAGES[wd.id];
    card.innerHTML = wImg
      ? `<img src="${wImg}" style="position:absolute;inset:0 0 36px 0;width:100%;height:calc(100% - 36px);object-fit:cover;object-position:center center;display:block;">
         <div class="gogCardName">${wd.nameHeb}</div>`
      : `<div class="gogCardBg" style="background:${wd.bg}"></div>
         <div class="gogCardDeco"><span>${wd.deco[0]}</span><span>${wd.deco[1]}</span></div>
         <div class="gogCardChar">${wd.emoji}</div>
         <div class="gogCardName">${wd.nameHeb}</div>`;
    card.addEventListener('click', () => {
      document.querySelectorAll('#weaponSelectGrid .gogCard').forEach(c => c.classList.remove('sel'));
      card.classList.add('sel');
      state.selectedGogWeapon = wd;
      document.getElementById('weaponSelectDesc').innerHTML =
        `<span style="color:#ffd700">${wd.emoji} ${wd.nameHeb}</span> — ${wd.desc}`;
      const cb = document.getElementById('weaponConfirmBtn');
      cb.disabled = false;
      cb.textContent = `כנס למשחק ⚔️`;
      card.style.filter = 'brightness(1.6)';
      setTimeout(() => { card.style.filter = ''; }, 180);
    });
    grid.appendChild(card);
  });
}

// ── God select screen ──────────────────────────────────
export function showGodSelect(worldData, inviteCode) {
  state._pendingWorldData  = worldData;
  state._pendingInviteCode = inviteCode || '';
  state.selectedGod = null;
  state.selectedGogWeapon = null;
  // Reset god grid selection
  document.querySelectorAll('#gogGrid .gogCard').forEach(c => c.classList.remove('sel'));
  document.getElementById('godDesc').textContent = 'לחץ על אל לבחירה';
  const cb = document.getElementById('godConfirmBtn');
  cb.disabled = true; cb.textContent = 'המשך ⚡';
  // Hide other screens
  ['loginScreen','worldSelectScreen','createWorldScreen','weaponSelectScreen','modeSelectScreen'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  // Build grid if needed then show
  buildGogGrid();
  document.getElementById('godSelectScreen').style.display = 'flex';
}

export function showWeaponSelect() {
  document.getElementById('godSelectScreen').style.display = 'none';
  document.querySelectorAll('#weaponSelectGrid .gogCard').forEach(c => c.classList.remove('sel'));
  document.getElementById('weaponSelectDesc').textContent = 'בחר נשק לקרב';
  const cb = document.getElementById('weaponConfirmBtn');
  cb.disabled = true; cb.textContent = 'המשך ⚔️';
  buildWeaponSelectGrid();
  document.getElementById('weaponSelectScreen').style.display = 'flex';
}
