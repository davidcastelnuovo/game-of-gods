import * as THREE from 'three';
import { state } from '../core/state.js';
import { renderer } from '../render/renderer.js';
import { locked } from '../input/pointer-lock.js';
import { STRUCT_DEFS } from '../media/sprites/structure-sprites.js';

// ── LIBRARY UI ────────────────────────────────────────
export function showInfo(msg, color='#FFD700', dur=2000) {
  const el = document.getElementById('info');
  el.textContent = msg; el.style.color = color;
  clearTimeout(el._t);
  el._t = setTimeout(()=>{el.textContent='בחר בלוק מהסרגל למטה';el.style.color='';}, dur);
}

// Unified library item selection — press F to place at look target
export function selectLibItem(type, id, emoji, name, btnEl) {
  state.placingItem = { type, id };
  document.querySelectorAll('.libItem').forEach(b => b.classList.remove('placing'));
  if (btnEl) btnEl.classList.add('placing');
  showInfo(`🎯 ${emoji} ${name} — לחץ F להנחה`, '#00E5FF', 60000);
  document.getElementById('libPanel').classList.remove('open');
  if (!locked) renderer.domElement.requestPointerLock();
}
export function clearLibPlacing() {
  state.placingItem = null;
  document.querySelectorAll('.libItem').forEach(b => b.classList.remove('placing'));
}

// Build structure grid
STRUCT_DEFS.forEach(s => {
  const btn = document.createElement('div');
  btn.className='libItem'; btn.id='sBtn_'+s.id;
  btn.innerHTML=`${s.e}<span>${s.n}</span>`;
  btn.addEventListener('click', ()=>{
    selectLibItem('structure', s.id, s.emoji || s.e, s.n, btn);
  });
  document.getElementById('structGrid').appendChild(btn);
});

// Build interact grid (doors + windows)
const INTERACT_DEFS = [
  { id:'door_wood',    n:'דלת עץ',   e:'🚪' },
  { id:'door_iron',   n:'דלת ברזל', e:'🔩' },
  { id:'window_glass',n:'חלון',     e:'🪟' },
];
INTERACT_DEFS.forEach(it => {
  const btn = document.createElement('div');
  btn.className = 'libItem';
  btn.innerHTML = `${it.e}<span>${it.n}</span>`;
  btn.addEventListener('click', () => {
    selectLibItem('interact', it.id, it.e, it.n, btn);
  });
  document.getElementById('interactGrid').appendChild(btn);
});
