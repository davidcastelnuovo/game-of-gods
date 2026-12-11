import { setPhase } from './phase.js';
import { tokenMs } from './motion.js';

// ── מסכי תפריט: אחד פעיל בכל רגע, מעבר אחיד (styles/transitions.css) ──
const screens = () => document.querySelectorAll('.ui-screen[data-screen]');
let current = null;

/** מציג מסך לפי data-screen. back=true מחליק בכיוון ההפוך */
export function showScreen(name, { back = false } = {}) {
  document.documentElement.dataset.nav = back ? 'back' : 'forward';
  setPhase('menu');
  screens().forEach(el => {
    const on = el.dataset.screen === name;
    if (!on && el.classList.contains('is-active')) leave(el);
    el.classList.toggle('is-active', on);
    el.inert = !on;
  });
  current = name;
  const first = document.querySelector(`.ui-screen[data-screen="${name}"] [autofocus]`);
  if (first && !window.GOG_TOUCH) setTimeout(() => first.focus(), tokenMs('--dur-screen'));
}

/** מסתיר את כל מסכי התפריט (כשנכנסים לעולם) */
export function hideScreens() {
  screens().forEach(el => { if (el.classList.contains('is-active')) leave(el); el.classList.remove('is-active'); el.inert = true; });
  current = null;
}

export const currentScreen = () => current;

function leave(el) {
  el.classList.add('is-leaving');
  setTimeout(() => el.classList.remove('is-leaving'), tokenMs('--dur-screen'));
}
