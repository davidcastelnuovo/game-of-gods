import { api } from '../../net/api.js';
import { escapeHtml, timeAgo } from '../../core/utils.js';
import { showScreen } from '../kit/screens.js';
import { confirmDialog } from '../kit/dialog.js';
import { icon } from '../kit/icons.js';
import { chooseWorld } from './flow.js';

// ── העולמות שלי: רשימה, עולם חדש, הצטרפות בקוד ──
const $ = (id) => document.getElementById(id);
const setError = (msg) => { $('worldSelectErr').textContent = msg; };

export async function showWorlds({ back = false } = {}) {
  showScreen('worlds', { back });
  setError('');
  let worlds = [];
  try { worlds = await api('GET', '/api/worlds'); } catch {}
  const list = $('worldList');
  list.innerHTML = worlds.length ? '' : '<div class="ui-empty">עדיין אין עולמות. תן שם ולחץ "צור".</div>';
  worlds.forEach(w => list.appendChild(worldItem(w)));
}

function worldItem(w) {
  const item = document.createElement('div');
  item.className = 'ui-list-item';
  item.innerHTML = `
    <span class="ui-list-item__icon">${icon('island')}</span>
    <div class="ui-list-item__main">
      <div class="ui-list-item__title">${escapeHtml(w.name)}</div>
      <div class="ui-list-item__meta">${w.size}×${w.size} · ${timeAgo(w.updatedAt)}</div>
    </div>
    <button class="ui-btn ui-btn--ghost ui-btn--icon" aria-label="מחק עולם">${icon('trash')}</button>`;
  item.querySelector('button').addEventListener('click', async e => {
    e.stopPropagation();
    if (!await confirmDialog(`למחוק את "${w.name}"?`, { ok: 'מחק', danger: true })) return;
    try { await api('DELETE', `/api/worlds/${w.id}`); showWorlds(); } catch (err) { setError(err.message); }
  });
  item.addEventListener('click', () => openWorld(() => api('GET', `/api/worlds/${w.id}`)));
  return item;
}

async function openWorld(load, inviteCode = '') {
  setError('טוען עולם…');
  try { const world = await load(); setError(''); chooseWorld(world, inviteCode); }
  catch (err) { setError(err.message); }
}

// כל עולם חדש הוא ארכיפלג קיקלדי
$('createWorldConfirm').addEventListener('click', () => {
  const name = $('newWorldName').value.trim();
  if (!name) return setError('תן שם לעולם');
  $('newWorldName').value = '';
  openWorld(() => api('POST', '/api/worlds', { name, type: 'cyclades' }));
});
$('newWorldName').addEventListener('keydown', e => { if (e.key === 'Enter') $('createWorldConfirm').click(); });

$('joinInviteBtn').addEventListener('click', () => {
  const code = $('inviteCodeInput').value.trim();
  if (!code) return;
  openWorld(async () => {
    const { worldId } = await api('GET', `/api/worlds/invite/${encodeURIComponent(code)}`);
    return api('GET', `/api/worlds/${worldId}?invite=${encodeURIComponent(code)}`);
  }, code);
});
