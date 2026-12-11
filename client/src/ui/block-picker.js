import { state } from '../core/state.js';
import { BD, BLOCK_GROUPS } from '../config/blocks.js';
import { blockSwatchURL } from '../media/visuals/index.js';
import { selectBlock } from '../input/keyboard.js';

// ── בחירת בלוקים — לשונית "בלוקים" בתפריט 📚, מחולקת לקבוצות ──
state.selBlock = 'grass';
const grid = document.getElementById('blockGrid');

/** Show the block's real texture; blocks without a painted look keep their colour. */
function paintSwatch(btn, id) {
  const url = blockSwatchURL(id);
  if (url) btn.style.backgroundImage = `url(${url})`;
  else btn.style.background = '#' + BD[id].s.toString(16).padStart(6, '0');
}

function blockButton(id) {
  const btn = document.createElement('div');
  btn.className = 'tb' + (id === state.selBlock ? ' sel' : '');
  btn.dataset.block = id;
  btn.title = BD[id].n;
  btn.innerHTML = `<span>${BD[id].n}</span>`;
  paintSwatch(btn, id);
  btn.addEventListener('click', () => {
    selectBlock(id);
    document.getElementById('libPanel').classList.remove('open');
  });
  return btn;
}

for (const group of BLOCK_GROUPS) {
  const title = document.createElement('div');
  title.className = 'libGroupTitle';
  title.textContent = group.n;
  grid.appendChild(title);
  group.ids.forEach(id => grid.appendChild(blockButton(id)));
}
