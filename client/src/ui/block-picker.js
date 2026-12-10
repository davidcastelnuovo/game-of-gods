import { state } from '../core/state.js';
import { BD, PALETTE } from '../config/blocks.js';
import { selectBlock } from '../input/keyboard.js';

// ── בחירת בלוקים — לשונית "בלוקים" בתפריט 📚 ──
state.selBlock = 'grass';
const grid = document.getElementById('blockGrid');
PALETTE.forEach(id => {
  const d = BD[id];
  const btn = document.createElement('div');
  btn.className = 'tb' + (id === state.selBlock ? ' sel' : '');
  btn.dataset.block = id;
  btn.innerHTML = `${d.e}<span>${d.n}</span>`;
  btn.style.background = '#' + d.s.toString(16).padStart(6, '0');
  btn.addEventListener('click', () => {
    selectBlock(id);
    document.getElementById('libPanel').classList.remove('open');
  });
  grid.appendChild(btn);
});
