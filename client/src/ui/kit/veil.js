import { tokenMs, wait } from './motion.js';
import { setPhase } from './phase.js';

// ── וילון סצנה: מכסה את המסך בזמן טעינה, כניסה ויציאה מעולם ──
const veil = () => document.getElementById('veil');

/** מכסה את המסך ומחכה שהכיסוי יסתיים */
export async function coverVeil(msg = '') {
  const el = veil();
  setVeilProgress(0, msg);
  setPhase('loading');
  if (el.classList.contains('is-on')) return;
  el.classList.add('is-on');
  await wait(tokenMs('--dur-veil'));
}

/** p בין 0 ל-1. null מסתיר את פס ההתקדמות */
export function setVeilProgress(p, msg) {
  const el = veil();
  const bar = el.querySelector('.ui-bar');
  bar.hidden = p == null;
  if (p != null) bar.style.setProperty('--p', Math.max(0, Math.min(1, p)));
  if (msg !== undefined) el.querySelector('.ui-veil__msg').textContent = msg;
}

/** מרים את הווילון. phase = השלב שמתגלה מתחתיו */
export async function revealVeil(phase) {
  if (phase) setPhase(phase);
  veil().classList.remove('is-on');
  await wait(tokenMs('--dur-veil'));
}

export const isVeilOn = () => veil().classList.contains('is-on');
