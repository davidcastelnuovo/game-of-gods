/* משחקי האלים — בקרי מגע
 *
 * שני ג'ויסטיקים בלבד:
 *   שמאל — הליכה (קדימה/אחורה/צדדים). בטיסה: הטיית המבט למעלה/למטה תוך כדי הליכה = עלייה/ירידה.
 *   ימין — סיבוב המבט. הקשה עליו = קפיצה, הקשה כפולה = טיסה.
 * ובלי כפתורים: הקשה על המסך = שבירה/תקיפה, לחיצה ארוכה = הנחת בלוק, גרירה על המסך = מבט.
 * בלוקים ופריטים נבחרים מתפריט 📚.
 *
 * הבקרים לא נוגעים בלוגיקת המשחק: הם שולחים אירועי מקלדת/עכבר שהמשחק כבר מכיר
 * ומזיזים את player.yaw / player.pitch דרך הגשר G (window.GOG ב-main.js).
 */
import '../styles/touch.css';

const LOOK_DRAG = 0.0055;   // רדיאנים לפיקסל בגרירה על המסך
const LOOK_STICK = 2.6;     // רדיאנים לשנייה בהטיה מלאה של ג'ויסטיק המבט
const DEAD = 0.18;          // אזור מת של הג'ויסטיקים
const TAP_MS = 250, LONG_MS = 450, MOVE_TOL = 10;
const FLY_PITCH = 0.35;     // הטיית מבט שמעליה טיסה עולה/יורדת

const KEYS = { Space: ' ', ShiftLeft: 'Shift', KeyF: 'f', KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd' };
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: KEYS[code] || code, bubbles: true }));
const mouse = (type, button) => document.dispatchEvent(new MouseEvent(type, { button, bubbles: true }));
const click = (button) => { mouse('mousedown', button); setTimeout(() => mouse('mouseup', button), 90); };

/** ג'ויסטיק: מחזיר את המצב הנוכחי {x,y} בטווח -1..1, ו-onTap להקשה קצרה */
function createStick(root, onTap) {
  const knob = root.querySelector('.tcKnob');
  const s = { x: 0, y: 0, id: null, t0: 0, moved: false };
  const move = (t) => {
    const r = root.getBoundingClientRect(), R = r.width / 2;
    let dx = (t.clientX - r.left - R) / R, dy = (t.clientY - r.top - R) / R;
    const d = Math.hypot(dx, dy);
    if (d > 1) { dx /= d; dy /= d; }
    if (d > DEAD) s.moved = true;
    knob.style.transform = `translate(${dx * R}px,${dy * R}px)`;
    s.x = d > DEAD ? dx : 0; s.y = d > DEAD ? dy : 0;
  };
  const find = (e) => [...e.changedTouches].find(t => t.identifier === s.id);
  root.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.changedTouches[0];
    Object.assign(s, { id: t.identifier, t0: performance.now(), moved: false });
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
    '<div class="tcJoy" id="tcLook"><div class="tcKnob"></div></div>';
  document.body.appendChild(root);

  const overlayMsg = document.getElementById('overlayMsg');
  if (overlayMsg) overlayMsg.textContent = 'הקש כדי להתחיל לשחק 👆';

  const tapJump = () => { key('keydown', 'Space'); setTimeout(() => key('keyup', 'Space'), 120); };
  const moveStick = createStick(document.getElementById('tcMove'));
  const lookStick = createStick(document.getElementById('tcLook'), tapJump);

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
      p.yaw -= lookStick.x * LOOK_STICK * dt;
      p.pitch = Math.max(-1.5, Math.min(1.5, p.pitch - lookStick.y * LOOK_STICK * dt));
      const climbing = p.flying && held.KeyW;
      hold('ShiftLeft', climbing && p.pitch < -FLY_PITCH);
      if (climbing && p.pitch > FLY_PITCH) G.K.Space = true;
      else if (p.flying && lookStick.id === null) G.K.Space = false;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function releaseAll() {
    moveStick.reset(); lookStick.reset();
    for (const c in held) held[c] = false;
    for (const k in G.K) G.K[k] = false;
    G.releaseMouse();
  }
  document.addEventListener('pointerlockchange', () => {
    root.classList.toggle('on', isLocked());
    if (!isLocked()) releaseAll();
  });

  // ── מחוות על המסך: גרירה = מבט, הקשה = שבירה/תקיפה, לחיצה ארוכה = הנחה ──
  const place = () => {
    if (G.placingItem) { key('keydown', 'KeyF'); key('keyup', 'KeyF'); }
    else click(2);
  };
  const touches = {};
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (!isLocked()) { canvas.requestPointerLock(); return; }
    for (const t of e.changedTouches) {
      const s = { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t0: performance.now(), moved: false, long: false };
      s.timer = setTimeout(() => {
        if (!s.moved) { s.long = true; place(); if (navigator.vibrate) navigator.vibrate(20); }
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
      if (!s.moved && Math.hypot(t.clientX - s.sx, t.clientY - s.sy) > MOVE_TOL) { s.moved = true; clearTimeout(s.timer); }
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
