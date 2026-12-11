import { state } from '../../core/state.js';
import { api } from '../../net/api.js';
import { showScreen } from '../kit/screens.js';
import { continueEntry } from './flow.js';

// ── כניסה / הרשמה (רק בגרסת השרת) ──
const $ = (id) => document.getElementById(id);

async function authenticate(path) {
  $('loginErr').textContent = '';
  try {
    const d = await api('POST', path, { username: $('loginUser').value.trim(), password: $('loginPass').value });
    state.currentUser = { ...d, id: d.userId }; // השרת מחזיר userId, הקוד משתמש ב-id
    continueEntry();
  } catch (e) { $('loginErr').textContent = e.message; }
}

$('loginBtn').addEventListener('click', () => authenticate('/api/auth/login'));
$('registerBtn').addEventListener('click', () => authenticate('/api/auth/register'));
['loginUser', 'loginPass'].forEach(id =>
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('loginBtn').click(); }));

$('logoutBtn').addEventListener('click', async () => {
  try { await api('POST', '/api/auth/logout'); } catch {}
  state.currentUser = null;
  showScreen('title', { back: true });
});
