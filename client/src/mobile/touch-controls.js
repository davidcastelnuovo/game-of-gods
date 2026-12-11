/* משחקי האלים — בקרי מגע
 *
 * שני ג'ויסטיקים בלבד:
 *   שמאל — הליכה (קדימה/אחורה/צדדים). בטיסה: הטיית המבט למעלה/למטה תוך כדי הליכה = עלייה/ירידה.
 *   בטיסה בלבד מופיעים ▲▼ ליד הג'ויסטיק הימני: החזקה = עלייה/ירידה ישרה (אנכית).
 *   ימין — סיבוב המבט. הקשה עליו = קפיצה, הקשה כפולה = טיסה/נחיתה (סמל ⤒ / 🕊️ על הידית).
 * ובלי כפתורים: הקשה על המסך = שבירה/תקיפה, לחיצה ארוכה = בנייה (טבעת מתמלאת תחת האצבע), גרירה על המסך = מבט.
 * בלוקים ופריטים נבחרים מתפריט 📚.
 *
 * הבקרים לא נוגעים בלוגיקת המשחק: הם שולחים אירועי מקלדת/עכבר שהמשחק כבר מכיר
 * ומזיזים את player.yaw / player.pitch דרך הגשר G (window.GOG ב-main.js).
 */
import '../styles/touch.css';
import { showInfo } from '../ui/info.js';

const LOOK_DRAG = 0.0055;   // רדיאנים לפיקסל בגרירה על המסך
const LOOK_STICK = 2.6;     // רדיאנים לשנייה בהטיה מלאה של ג'ויסטיק המבט
const DEAD = 0.18;          // אזור מת של הג'ויסטיקים
const TAP_MS = 300, LONG_MS = 450, MOVE_TOL = 10;
const HOLD_TOL = 18;        // אצבע רועדת קצת בלחיצה ארוכה: עד כאן זו עדיין בנייה ולא גרירה
const DOUBLE_MS = 400;      // שתי הקשות על ג'ויסטיק המבט בתוך זמן זה = טיסה
const HINT_KEY = 'gog.touchHint.v2';
const FLY_PITCH = 0.35;     // הטיית מבט שמעליה טיסה עולה/יורדת

const KEYS = { Space: ' ', ShiftLeft: 'Shift', KeyF: 'f', KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd' };
// נשלח ל-document (ומבעבע ל-window), כדי שיגיע גם למאזינים על document וגם על window
const key = (type, code) => document.dispatchEvent(new KeyboardEvent(type, { code, key: KEYS[code] || code, bubbles: true }));
const mouse = (type, button) => document.dispatchEvent(new MouseEvent(type, { button, bubbles: true }));
const click = (button) => { mouse('mousedown', button); setTimeout(() => mouse('mouseup', button), 90); };

/** ג'ויסטיק: מחזיר את המצב הנוכחי {x,y} בטווח -1..1, ו-onTap להקשה קצרה */
function createStick(root, onTap) {
  const knob = root.querySelector('.tcKnob');
  const s = { x: 0, y: 0, id: null, t0: 0, sx: 0, sy: 0, moved: false };
  const move = (t) => {
    const r = root.getBoundingClientRect(), R = r.width / 2;
    let dx = (t.clientX - r.left - R) / R, dy = (t.clientY - r.top - R) / R;
    const d = Math.hypot(dx, dy);
    if (d > 1) { dx /= d; dy /= d; }
    if (Math.hypot(t.clientX - s.sx, t.clientY - s.sy) > MOVE_TOL) s.moved = true;
    knob.style.transform = `translate(${dx * R}px,${dy * R}px)`;
    s.x = d > DEAD ? dx : 0; s.y = d > DEAD ? dy : 0;
  };
  const find = (e) => [...e.changedTouches].find(t => t.identifier === s.id);
  root.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.changedTouches[0];
    Object.assign(s, { id: t.identifier, t0: performance.now(), sx: t.clientX, sy: t.clientY, moved: false });
    move(t);
  }, { passive: false });
  root.addEventListener('touchmove', e => { e.preventDefault(); const t = find(e); if (t) move(t); }, { passive: false });
  const end = (e) => {
    if (!find(e)) return;
    if (!s.moved && performance.now() - s.t0 < TAP_MS && onTap) onTap();
    Object.assign(s, { x: 0, y: 0, id: null });
    knob.style.transform = '';
  };
  root.addEventListener('touchend', end);
  root.addEventListener('touchcancel', end);
  s.reset = () => { Object.assign(s, { x: 0, y: 0, id: null }); knob.style.transform = ''; };
  return s;
}

export function initTouchControls(G) {
  if (!window.GOG_TOUCH) return;
  const canvas = G.renderer.domElement;
  const isLocked = () => document.pointerLockElement === canvas;

  // ביצועים: רזולוציה מעט נמוכה יותר במובייל
  try {
    G.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    G.renderer.setSize(window.innerWidth, window.innerHeight);
  } catch (e) { /* ignore */ }

  const root = document.createElement('div');
  root.id = 'tc';
  root.innerHTML =
    '<div class="tcJoy" id="tcMove"><div class="tcKnob"></div></div>' +
    '<div class="tcJoy" id="tcLook"><div class="tcKnob">⤒</div></div>' +
    '<div id="tcFly"><div class="tcFlyBtn" data-dir="up">▲</div><div class="tcFlyBtn" data-dir="down">▼</div></div>';
  document.body.appendChild(root);

  const overlayMsg = document.getElementById('overlayMsg');
  if (overlayMsg) overlayMsg.textContent = 'הקש כדי להתחיל לשחק 👆';

  // הקשה על ג'ויסטיק המבט = קפיצה, הקשה כפולה = טיסה/נחיתה
  let lastTap = 0;
  const onLookTap = () => {
    const now = performance.now();
    if (now - lastTap < DOUBLE_MS) {
      lastTap = 0;
      G.toggleFly();
      if (G.player.flying) showInfo('🕊️ טיסה: החזק ▲ או ▼ לעלייה וירידה ישרה, או הבט לכיוון וזוז קדימה. הקשה כפולה לנחיתה', '#00E5FF', 5000);
      return;
    }
    lastTap = now;
    key('keydown', 'Space'); setTimeout(() => key('keyup', 'Space'), 120);
  };
  const moveStick = createStick(document.getElementById('tcMove'));
  const lookStickEl = document.getElementById('tcLook');
  const lookStick = createStick(lookStickEl, onLookTap);
  const lookKnob = lookStickEl.querySelector('.tcKnob');

  // ── ▲▼ בטיסה: עלייה/ירידה אנכית כל עוד מחזיקים ──
  const flyHeld = { up: false, down: false };
  root.querySelectorAll('.tcFlyBtn').forEach(btn => {
    const set = (on) => (e) => { e.preventDefault(); flyHeld[btn.dataset.dir] = on; btn.classList.toggle('held', on); };
    btn.addEventListener('touchstart', set(true), { passive: false });
    btn.addEventListener('touchend', set(false));
    btn.addEventListener('touchcancel', set(false));
  });

  // ── מצב מקשים נגזר מהג'ויסטיקים, בכל פריים ──
  const held = {};
  const hold = (code, on) => {
    if (!!held[code] === on) return;
    held[code] = on;
    key(on ? 'keydown' : 'keyup', code);
  };
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const p = G.player;
    if (isLocked() && p) {
      hold('KeyW', moveStick.y < -0.38);
      hold('KeyS', moveStick.y > 0.38);
      hold('KeyA', moveStick.x < -0.38);
      hold('KeyD', moveStick.x > 0.38);
      // המבט זז רק אחרי שהאצבע זזה, כדי שהקשה (קפיצה) לא תסובב את המצלמה
      const lx = lookStick.moved ? lookStick.x : 0, ly = lookStick.moved ? lookStick.y : 0;
      p.yaw -= lx * LOOK_STICK * dt;
      p.pitch = Math.max(-1.5, Math.min(1.5, p.pitch - ly * LOOK_STICK * dt));
      const climbing = p.flying && held.KeyW;
      const up   = p.flying && (flyHeld.up   || (climbing && p.pitch >  FLY_PITCH));
      const down = p.flying && (flyHeld.down || (climbing && p.pitch < -FLY_PITCH));
      hold('ShiftLeft', down);
      // רווח נכתב ישירות ל-K (לא כאירוע), כדי שלא ייחשב כהקשה כפולה שמכבה טיסה
      if (up) G.K.Space = true;
      else if (p.flying && lookStick.id === null) G.K.Space = false;
      root.classList.toggle('flying', !!p.flying);
      const icon = p.flying ? '🕊️' : '⤒';
      if (lookKnob.textContent !== icon) lookKnob.textContent = icon;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function releaseAll() {
    moveStick.reset(); lookStick.reset();
    for (const c in held) held[c] = false;
    flyHeld.up = flyHeld.down = false;
    for (const k in G.K) G.K[k] = false;
    G.releaseMouse();
  }
  document.addEventListener('pointerlockchange', () => {
    root.classList.toggle('on', isLocked());
    if (!isLocked()) return releaseAll();
    // רמז חד-פעמי: איך קופצים ועפים
    if (!localStorage.getItem(HINT_KEY)) {
      localStorage.setItem(HINT_KEY, '1');
      setTimeout(() => showInfo('👆 הקשה על המסך = שבירה · לחיצה ארוכה = בנייה · בלוקים בתפריט 📚', '#FFD700', 6000), 800);
      setTimeout(() => showInfo('⤒ הקשה על הג׳ויסטיק הימני = קפיצה · הקשה כפולה = טיסה', '#FFD700', 5000), 7000);
    }
  });

  // ── מחוות על המסך: גרירה = מבט, הקשה = שבירה/תקיפה, לחיצה ארוכה = הנחה ──
  const place = () => {
    if (G.placingItem) { key('keydown', 'KeyF'); key('keyup', 'KeyF'); }
    else click(2);
  };
  // טבעת שמתמלאת תחת האצבע: מלמדת שהחזקה = בנייה
  const holdRing = (x, y) => {
    const r = document.createElement('div');
    r.className = 'tcHold';
    r.style.left = x + 'px'; r.style.top = y + 'px';
    r.style.animationDuration = LONG_MS + 'ms';
    root.appendChild(r);
    return r;
  };
  const touches = {};
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (!isLocked()) { canvas.requestPointerLock(); return; }
    for (const t of e.changedTouches) {
      const s = { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t0: performance.now(), moved: false, long: false };
      s.ring = holdRing(t.clientX, t.clientY);
      s.timer = setTimeout(() => {
        if (s.moved) return;
        s.long = true; place(); if (navigator.vibrate) navigator.vibrate(20);
        s.ring.classList.add('done'); setTimeout(() => s.ring.remove(), 250);
      }, LONG_MS);
      touches[t.identifier] = s;
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    const p = G.player;
    if (!isLocked() || !p) return;
    for (const t of e.changedTouches) {
      const s = touches[t.identifier];
      if (!s) continue;
      const dx = t.clientX - s.x, dy = t.clientY - s.y;
      s.x = t.clientX; s.y = t.clientY;
      if (!s.moved && Math.hypot(t.clientX - s.sx, t.clientY - s.sy) > HOLD_TOL) { s.moved = true; clearTimeout(s.timer); s.ring.remove(); }
      if (s.moved) {
        p.yaw -= dx * LOOK_DRAG;
        p.pitch = Math.max(-1.5, Math.min(1.5, p.pitch - dy * LOOK_DRAG));
      }
    }
  }, { passive: false });
  const touchEnd = (e) => {
    for (const t of e.changedTouches) {
      const s = touches[t.identifier];
      if (!s) continue;
      clearTimeout(s.timer);
      if (!s.long) s.ring.remove();
      if (!s.moved && !s.long && performance.now() - s.t0 < TAP_MS && isLocked()) click(0);
      delete touches[t.identifier];
    }
  };
  canvas.addEventListener('touchend', touchEnd);
  canvas.addEventListener('touchcancel', touchEnd);

  // ── מסך מלא + נעילה לרוחב בהקשה הראשונה (כשנתמך) ──
  document.addEventListener('touchend', function once() {
    document.removeEventListener('touchend', once);
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req && !window.matchMedia('(display-mode: standalone)').matches) {
      try { const r = req.call(el); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ }
    }
    try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* ignore */ }
  }, { passive: true });
}
