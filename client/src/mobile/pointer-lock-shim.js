/* משחקי האלים — Pointer Lock shim למכשירי מגע
 * נטען ב-<head> לפני קוד המשחק. בטלפון/טאבלט אין Pointer Lock (iOS לא תומך בכלל),
 * ולכן מדמים אותו: requestPointerLock "נועל", exitPointerLock "משחרר",
 * ו-document.pointerLockElement מחזיר את האלמנט הנעול. כל הקוד הקיים שבודק
 * `locked` ממשיך לעבוד בלי שינוי.
 * בדיקה בדסקטופ: הוסף ?touch=1 לכתובת.
 */
(function () {
  var q = new URLSearchParams(location.search);
  var forced = q.get('touch');
  var isTouch = forced === '1' ||
    (forced !== '0' && window.matchMedia &&
     matchMedia('(hover: none) and (pointer: coarse)').matches);
  window.GOG_TOUCH = !!isTouch;
  if (!isTouch) return;

  document.documentElement.classList.add('gog-touch');

  var lockedEl = null;
  function fire(type) { document.dispatchEvent(new Event(type)); }

  Object.defineProperty(Document.prototype, 'pointerLockElement', {
    configurable: true,
    get: function () { return lockedEl; }
  });
  Element.prototype.requestPointerLock = function () {
    if (lockedEl !== this) { lockedEl = this; fire('pointerlockchange'); }
    return Promise.resolve();
  };
  Document.prototype.exitPointerLock = function () {
    if (lockedEl) { lockedEl = null; fire('pointerlockchange'); }
  };

  // דפדפנים ניידים שולחים mousedown/mousemove "תאימות" אחרי כל נגיעה.
  // בזמן "נעילה" הם היו שוברים בלוקים או מסובבים מצלמה, אז חוסמים אותם.
  // אירועים סינתטיים מבקרי המגע (isTrusted=false) עוברים כרגיל.
  var lastTouch = 0;
  ['touchstart', 'touchend'].forEach(function (t) {
    document.addEventListener(t, function () { lastTouch = performance.now(); },
      { capture: true, passive: true });
  });
  ['mousedown', 'mouseup', 'mousemove'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      if (e.isTrusted && lockedEl && performance.now() - lastTouch < 1000) {
        e.stopImmediatePropagation();
      }
    }, true);
  });
})();
