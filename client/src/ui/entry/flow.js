import { IS_ARTIFACT } from '../../config/target.js';
import { state } from '../../core/state.js';
import { api } from '../../net/api.js';
import { _inviteFromURL } from '../../net/session.js';
import { enterGame } from '../../core/enter-game.js';
import { enterGameMode } from '../../game-mode/enter-game-mode.js';
import { showScreen } from '../kit/screens.js';
import { coverVeil, revealVeil } from '../kit/veil.js';
import { showInfo } from '../info.js';
import { showGodSelect } from './god-select.js';
import { showWorlds } from './worlds.js';

// ════════════════════════════════════════════════════════════════
// מסלול הכניסה: שחק ← בחר אל ← נכנסים.
// "העולמות שלי" ו"הגנה על הכפר" הם יציאות משניות מאותו מסך פתיחה.
// intent = מה קורה אחרי בחירת האל.
// ════════════════════════════════════════════════════════════════
const LAST_WORLD_KEY = 'gog.lastWorld';
const NEW_WORLD_NAME = 'העולם שלי';
let intent = { kind: 'play' };

const ACTIONS = {
  play:   () => begin({ kind: 'play' }),
  worlds: () => begin({ kind: 'worlds' }),
  defend: () => begin({ kind: 'defend' }),
  back:   goBack,
};

export function startEntry() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (btn && ACTIONS[btn.dataset.action]) ACTIONS[btn.dataset.action]();
  });
  // גרסת ארטיפקט: אין חשבונות, שחקן מקומי
  if (IS_ARTIFACT) state.currentUser = { token: 'local', userId: 'local', id: 'local', username: 'שחקן' };
  if (_inviteFromURL) return begin({ kind: 'invite', inviteCode: _inviteFromURL });
  showScreen('title');
}

/** מתחיל כוונה; בגרסת השרת עובר קודם דרך מסך הכניסה */
function begin(next) {
  intent = next;
  if (!state.currentUser) return showScreen('login');
  continueEntry();
}

/** ממשיך את הכוונה הנוכחית (גם אחרי כניסה לחשבון) */
export function continueEntry() {
  if (intent.kind === 'worlds') return showWorlds();
  showGodSelect();
}

/** נבחר עולם מהרשימה או מקוד הזמנה */
export function chooseWorld(world, inviteCode = '') {
  intent = { kind: 'world', world, inviteCode };
  showGodSelect();
}

/** אחרי בחירת האל: נכנסים */
export async function launch() {
  if (intent.kind === 'defend') return enterGameMode();
  await coverVeil('מפליגים אל האי…');
  try {
    const { world, inviteCode = '' } = await resolveWorld(intent);
    if (intent.kind !== 'invite') localStorage.setItem(LAST_WORLD_KEY, world.id);
    await enterGame(world, inviteCode);
  } catch (e) {
    showScreen('title', { back: true });
    await revealVeil('menu');
    showInfo('לא הצלחנו לטעון את העולם: ' + e.message, 'var(--c-danger)', 4000);
  }
}

function goBack() {
  const from = document.querySelector('.ui-screen.is-active')?.dataset.screen;
  const to = from === 'gods' && intent.kind === 'world' ? 'worlds' : 'title';
  if (to === 'worlds') return showWorlds({ back: true });
  showScreen(to, { back: true });
}

// "שחק": העולם האחרון ששיחקו בו, אחרת העדכני ביותר, אחרת עולם חדש
async function resolveWorld(it) {
  if (it.kind === 'world') return it;
  if (it.kind === 'invite') {
    const { worldId } = await api('GET', `/api/worlds/invite/${encodeURIComponent(it.inviteCode)}`);
    return { world: await api('GET', `/api/worlds/${worldId}?invite=${encodeURIComponent(it.inviteCode)}`), inviteCode: it.inviteCode };
  }
  const list = await api('GET', '/api/worlds').catch(() => []);
  const lastId = localStorage.getItem(LAST_WORLD_KEY);
  const pick = list.find(w => w.id === lastId)
    || [...list].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
  if (pick) return { world: await api('GET', `/api/worlds/${pick.id}`) };
  return { world: await api('POST', '/api/worlds', { name: NEW_WORLD_NAME, type: 'cyclades' }) };
}
