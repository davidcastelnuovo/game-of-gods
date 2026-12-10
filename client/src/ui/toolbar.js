import * as THREE from 'three';
import { state } from '../core/state.js';
import { BD, PALETTE } from '../config/blocks.js';
import { selectBlock } from '../input/keyboard.js';

// (scroll is handled by the unified wheel listener above)

// ── TOOLBAR ───────────────────────────────────────────
state.selBlock = 'grass';
const tbEl = document.getElementById('toolbar');
PALETTE.forEach(id => {
  const d = BD[id];
  const btn = document.createElement('div');
  btn.className = 'tb' + (id === state.selBlock ? ' sel' : '');
  btn.innerHTML = `${d.e}<span>${d.n}</span>`;
  btn.style.background = '#' + d.s.toString(16).padStart(6,'0');
  btn.addEventListener('click', () => selectBlock(id));
  tbEl.appendChild(btn);
});
