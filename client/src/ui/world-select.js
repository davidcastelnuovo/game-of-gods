import * as THREE from 'three';
import { showGodSelect } from './select-screens.js';
import { api } from '../net/api.js';
import { escapeHtml, timeAgo } from '../core/utils.js';

// ── World select screen ────────────────────────────────
export async function showWorldSelect() {
  document.getElementById('loginScreen').style.display        = 'none';
  document.getElementById('createWorldScreen').style.display  = 'none';
  document.getElementById('worldSelectScreen').style.display  = 'flex';
  document.getElementById('worldSelectErr').textContent       = '';

  let worlds = [];
  try { worlds = await api('GET', '/api/worlds'); } catch {}

  const list = document.getElementById('worldList');
  list.innerHTML = '';

  if (worlds.length === 0) {
    list.innerHTML = '<div class="emptyState"><span class="emptyIcon">🌱</span>עדיין אין עולמות<br>לחץ "צור עולם חדש" כדי להתחיל!</div>';
  }

  worlds.forEach(w => {
    const card = document.createElement('div');
    card.className = 'worldCard';
    const typeIcon = { adventure: '🏔️', flat: '🟩', block: '🎲' }[w.type] || '🌍';
    card.innerHTML = `
      <span class="wIcon">${typeIcon}</span>
      <div class="wInfo">
        <div class="wName">${escapeHtml(w.name)}</div>
        <div class="wMeta">${w.size}×${w.size} · ${w.blockCount.toLocaleString()} בלוקים · ${timeAgo(w.updatedAt)}</div>
      </div>
      <button class="wDel" title="מחק עולם">🗑️</button>
    `;
    card.querySelector('.wDel').addEventListener('click', async e => {
      e.stopPropagation();
      if (!confirm(`למחוק את "${w.name}"?`)) return;
      try { await api('DELETE', `/api/worlds/${w.id}`); showWorldSelect(); } catch (err) {
        document.getElementById('worldSelectErr').textContent = err.message;
      }
    });
    card.addEventListener('click', async () => {
      try {
        document.getElementById('worldSelectErr').textContent = 'טוען עולם…';
        const worldData = await api('GET', `/api/worlds/${w.id}`);
        document.getElementById('worldSelectErr').textContent = '';
        showGodSelect(worldData, '');
      } catch (err) {
        document.getElementById('worldSelectErr').textContent = err.message;
      }
    });
    list.appendChild(card);
  });
}
