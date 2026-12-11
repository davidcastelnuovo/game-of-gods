import { state } from '../core/state.js';
import { renderer } from '../render/renderer.js';
import { locked } from '../input/pointer-lock.js';
import { showInfo } from './info.js';
import { STRUCT_DEFS } from '../media/sprites/structure-sprites.js';

// ── LIBRARY UI ────────────────────────────────────────

// How to place a selected item: F on a keyboard, a long press on touch screens
const PLACE_ACTION = window.GOG_TOUCH ? 'לחיצה ארוכה להנחה' : 'לחץ F להנחה';
document.querySelector('#tab-structs .lSection').textContent = '⚒ לחץ על מבנה ← ' + PLACE_ACTION;

// Unified library item selection — place at look target
export function selectLibItem(type, id, emoji, name, btnEl) {
  state.placingItem = { type, id };
  document.querySelectorAll('.libItem').forEach(b => b.classList.remove('placing'));
  if (btnEl) btnEl.classList.add('placing');
  showInfo(`🎯 ${emoji} ${name} — ${PLACE_ACTION}`, '#00E5FF', 60000);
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
