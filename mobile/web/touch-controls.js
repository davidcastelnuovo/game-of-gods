/* משחקי האלים — בקרי מגע (ג'ויסטיק, מבט בגרירה, כפתורי פעולה)
 * נטען בסוף <body>, אחרי קוד המשחק. פעיל רק כש-window.GOG_TOUCH (ראה pointer-lock-shim.js).
 * הבקרים לא נוגעים בלוגיקת המשחק: הם שולחים אירועי מקלדת/עכבר סינתטיים
 * (W/A/S/D, Space, Shift, R, V, F, לחיצה שמאלית/ימנית) שהמשחק כבר יודע לטפל בהם,
 * ומזיזים את player.yaw / player.pitch בגרירה.
 */
(function () {
  if (!window.GOG_TOUCH) return;

  var G = window.GOG;
  if (!G) { console.warn('[touch] window.GOG bridge missing'); return; }
  var canvas = G.renderer.domElement;
  var LOOK_SENS = 0.0055;
  var TAP_MS = 220, LONG_MS = 450, MOVE_TOL = 10;

  // ── ביצועים: רזולוציה מעט נמוכה יותר במובייל ──
  try {
    G.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    G.renderer.setSize(window.innerWidth, window.innerHeight);
  } catch (e) {}

  // ── אירועים סינתטיים ──
  var KEYMAP = { Space: ' ', ShiftLeft: 'Shift', KeyR: 'r', KeyV: 'v', KeyF: 'f',
                 KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyQ: 'q', KeyE: 'e' };
  function key(type, code) {
    window.dispatchEvent(new KeyboardEvent(type, { code: code, key: KEYMAP[code] || code, bubbles: true }));
  }
  function mouse(type, button) {
    document.dispatchEvent(new MouseEvent(type, { button: button, bubbles: true }));
  }
  function click(button) { mouse('mousedown', button); setTimeout(function () { mouse('mouseup', button); }, 90); }
  function isLocked() { return document.pointerLockElement === canvas; }
  function place() {
    if (G.placingItem) { key('keydown', 'KeyF'); key('keyup', 'KeyF'); }
    else click(2);
  }

  // ── DOM ──
  var css = document.createElement('style');
  css.textContent = [
    'html.gog-touch, html.gog-touch body { -webkit-user-select:none; user-select:none; overscroll-behavior:none; -webkit-touch-callout:none; }',
    'html.gog-touch canvas { touch-action:none; }',
    'html.gog-touch input, html.gog-touch textarea { -webkit-user-select:text; user-select:text; }',
    /* מסכי כניסה/בחירת עולם: גלילה בטוחה במסך נמוך (לרוחב) בלי לחתוך את הראש */
    'html.gog-touch .gamePanel { justify-content:flex-start; -webkit-overflow-scrolling:touch; touch-action:pan-y; }',
    'html.gog-touch .gamePanel > .rbCard { margin:auto; }',
    '@media (max-height:520px) { html.gog-touch .rbCard { padding:14px 22px 12px; } html.gog-touch .gogTorch { display:none; } }',
    '#tc { position:fixed; inset:0; pointer-events:none; z-index:15; display:none; }',
    '#tc.on { display:block; }',
    '#tcJoy { position:absolute; left:calc(22px + env(safe-area-inset-left)); bottom:90px; width:130px; height:130px;',
    '  border-radius:50%; background:rgba(0,0,0,.28); border:2px solid rgba(255,215,0,.45); pointer-events:auto; touch-action:none; }',
    '#tcKnob { position:absolute; left:50%; top:50%; width:58px; height:58px; margin:-29px 0 0 -29px; border-radius:50%;',
    '  background:rgba(255,215,0,.55); box-shadow:0 0 12px rgba(255,215,0,.6); }',
    '.tcB { position:absolute; width:62px; height:62px; border-radius:50%; pointer-events:auto; touch-action:none;',
    '  background:rgba(0,0,0,.42); border:2px solid rgba(255,255,255,.45); color:#fff; font-size:26px;',
    '  display:flex; align-items:center; justify-content:center; -webkit-tap-highlight-color:transparent; }',
    '.tcB.down { background:rgba(255,215,0,.5); border-color:#FFD700; }',
    '.tcB.sm { width:46px; height:46px; font-size:20px; }',
    '#tcPause { top:calc(10px + env(safe-area-inset-top)); left:calc(150px + env(safe-area-inset-left)); }',
    'html.gog-touch .tb { width:40px; height:40px; font-size:15px; border-width:2px; }',
    'html.gog-touch .tb span { display:none; }',
    'html.gog-touch #toolbar { gap:3px; padding:4px; bottom:calc(4px + env(safe-area-inset-bottom)); }',
    'html.gog-touch #overlay small { display:none; }',
    /* סרגל הבלוקים: גלילה אופקית במקום לחרוג מהמסך */
    'html.gog-touch #toolbar { max-width:calc(100vw - 330px); min-width:200px; overflow-x:auto; touch-action:pan-x; scrollbar-width:none; }',
    'html.gog-touch #toolbar::-webkit-scrollbar { display:none; }',
    'html.gog-touch .tb { flex:0 0 auto; }',
    /* מיני-מפה קטנה למעלה מימין, כדי לפנות מקום לכפתורים */
    'html.gog-touch #miniMap { top:calc(62px + env(safe-area-inset-top)); bottom:auto; right:calc(14px + env(safe-area-inset-right)); width:84px; height:84px; }',
    'html.gog-touch #miniMap canvas { width:100%; height:100%; }'
  ].join('\n');
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.id = 'tc';
  root.innerHTML =
    '<div id="tcJoy"><div id="tcKnob"></div></div>' +
    btn('tcJump',  '⬆️', 'right:24px; bottom:96px;') +
    btn('tcBreak', '⛏️', 'right:96px; bottom:150px;') +
    btn('tcPlace', '🧱', 'right:24px; bottom:170px;') +
    btn('tcDown',  '⬇️', 'right:96px; bottom:78px;', 'sm') +
    btn('tcPower', '⚡', 'right:168px; bottom:110px;', 'sm') +
    btn('tcCam',   '👁️', 'right:104px; bottom:222px;', 'sm') +
    btn('tcPause', '⏸️', '', 'sm');
  document.body.appendChild(root);
  function btn(id, label, style, cls) {
    return '<div id="' + id + '" class="tcB ' + (cls || '') + '" style="' + style + '">' + label + '</div>';
  }

  var overlayMsg = document.getElementById('overlayMsg');
  if (overlayMsg) overlayMsg.textContent = 'הקש כדי להתחיל לשחק 👆';

  // הבקרים מוצגים רק בזמן משחק ("נעול")
  function sync() {
    root.classList.toggle('on', isLocked());
    if (!isLocked()) releaseAll();
  }
  document.addEventListener('pointerlockchange', sync);

  // ── ג'ויסטיק → W/A/S/D ──
  var joy = document.getElementById('tcJoy'), knob = document.getElementById('tcKnob');
  var joyId = null, held = {};
  function setDir(code, on) {
    if (!!held[code] === on) return;
    held[code] = on;
    key(on ? 'keydown' : 'keyup', code);
  }
  function joyMove(t) {
    var r = joy.getBoundingClientRect();
    var R = r.width / 2;
    var dx = t.clientX - (r.left + R), dy = t.clientY - (r.top + R);
    var d = Math.hypot(dx, dy), m = Math.min(d, R);
    var nx = d ? dx / d : 0, ny = d ? dy / d : 0;
    knob.style.transform = 'translate(' + nx * m + 'px,' + ny * m + 'px)';
    var on = m / R > 0.28;
    setDir('KeyW', on && ny < -0.38);
    setDir('KeyS', on && ny >  0.38);
    setDir('KeyA', on && nx < -0.38);
    setDir('KeyD', on && nx >  0.38);
  }
  function joyEnd() {
    joyId = null;
    knob.style.transform = '';
    ['KeyW', 'KeyA', 'KeyS', 'KeyD'].forEach(function (c) { setDir(c, false); });
  }
  joy.addEventListener('touchstart', function (e) {
    e.preventDefault();
    var t = e.changedTouches[0]; joyId = t.identifier; joyMove(t);
  }, { passive: false });
  joy.addEventListener('touchmove', function (e) {
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++)
      if (e.changedTouches[i].identifier === joyId) joyMove(e.changedTouches[i]);
  }, { passive: false });
  ['touchend', 'touchcancel'].forEach(function (t) {
    joy.addEventListener(t, function (e) {
      for (var i = 0; i < e.changedTouches.length; i++)
        if (e.changedTouches[i].identifier === joyId) joyEnd();
    });
  });

  // ── כפתורים ──
  function bindHold(id, onDown, onUp) {
    var el = document.getElementById(id);
    el.addEventListener('touchstart', function (e) { e.preventDefault(); el.classList.add('down'); onDown(); }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (t) {
      el.addEventListener(t, function (e) { e.preventDefault(); el.classList.remove('down'); if (onUp) onUp(); }, { passive: false });
    });
  }
  bindHold('tcJump',  function () { key('keydown', 'Space'); },     function () { key('keyup', 'Space'); });
  bindHold('tcDown',  function () { key('keydown', 'ShiftLeft'); }, function () { key('keyup', 'ShiftLeft'); });
  bindHold('tcBreak', function () { mouse('mousedown', 0); },        function () { mouse('mouseup', 0); });
  bindHold('tcPlace', place);
  bindHold('tcPower', function () { key('keydown', 'KeyR'); key('keyup', 'KeyR'); });
  bindHold('tcCam',   function () { key('keydown', 'KeyV'); key('keyup', 'KeyV'); });
  bindHold('tcPause', function () { document.exitPointerLock(); });

  function releaseAll() {
    joyEnd();
    for (var k in G.K) G.K[k] = false;
    G.releaseMouse();
    document.querySelectorAll('.tcB.down').forEach(function (el) { el.classList.remove('down'); });
  }

  // ── גרירה על הקנבס = מבט; הקשה = שבירה/תקיפה; לחיצה ארוכה = הנחת בלוק ──
  var look = {};
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    if (!isLocked()) { canvas.requestPointerLock(); return; }
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      var s = { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t0: performance.now(), moved: false, long: false };
      s.timer = setTimeout(function (s) { return function () {
        if (!s.moved) { s.long = true; place(); if (navigator.vibrate) navigator.vibrate(20); }
      }; }(s), LONG_MS);
      look[t.identifier] = s;
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', function (e) {
    e.preventDefault();
    var player = G.player;
    if (!isLocked() || !player) return;
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i], s = look[t.identifier];
      if (!s) continue;
      var dx = t.clientX - s.x, dy = t.clientY - s.y;
      s.x = t.clientX; s.y = t.clientY;
      if (!s.moved && Math.hypot(t.clientX - s.sx, t.clientY - s.sy) > MOVE_TOL) { s.moved = true; clearTimeout(s.timer); }
      if (s.moved) {
        player.yaw -= dx * LOOK_SENS;
        player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - dy * LOOK_SENS));
      }
    }
  }, { passive: false });
  function lookEnd(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i], s = look[t.identifier];
      if (!s) continue;
      clearTimeout(s.timer);
      if (!s.moved && !s.long && performance.now() - s.t0 < TAP_MS && isLocked()) click(0);
      delete look[t.identifier];
    }
  }
  canvas.addEventListener('touchend', lookEnd);
  canvas.addEventListener('touchcancel', lookEnd);

  // ── מסך מלא + נעילה לרוחב בהקשה הראשונה (כשנתמך) ──
  var triedFs = false;
  document.addEventListener('touchend', function () {
    if (triedFs) return; triedFs = true;
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req && !window.matchMedia('(display-mode: standalone)').matches && !window.Capacitor) {
      try { var p = req.call(el); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    try { screen.orientation.lock('landscape').catch(function () {}); } catch (e) {}
  }, { passive: true });

  sync();
})();
