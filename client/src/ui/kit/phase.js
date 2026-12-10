// ── מצב המשחק על <html>, וה-CSS מחליט מה מוצג (styles/transitions.css, hud.css) ──
const root = document.documentElement;

/** menu · loading · ready (נטען, מחכה להקשה) · game */
export function setPhase(phase) { root.dataset.phase = phase; }
export const getPhase = () => root.dataset.phase;

/** canvas (חקירה ובנייה) · game (הגנה על הכפר) */
export function setMode(mode) { root.dataset.mode = mode; }

/** כפתורי שמירה והזמנה מוצגים רק לבעל העולם */
export function setOwner(isOwner) { root.classList.toggle('is-owner', !!isOwner); }
