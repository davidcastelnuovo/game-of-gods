import { icon } from './icons.js';
import { escapeHtml } from '../../core/utils.js';

// ── חלון אישור אחד לכל המשחק, במקום confirm() של הדפדפן ──
let dlg = null;

function ensureDialog() {
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.className = 'ui-dialog';
  document.body.appendChild(dlg);
  return dlg;
}

/** מחזיר Promise<boolean>. danger=true צובע את כפתור האישור באדום */
export function confirmDialog(text, { ok = 'אישור', cancel = 'ביטול', danger = false, iconName = null } = {}) {
  const d = ensureDialog();
  d.innerHTML = `
    <form method="dialog" class="ui-panel">
      ${iconName ? `<div class="ui-title">${icon(iconName)}</div>` : ''}
      <p class="ui-title ui-title--md">${escapeHtml(text)}</p>
      <div class="ui-row">
        <button value="cancel" class="ui-btn ui-btn--secondary">${cancel}</button>
        <button value="ok" class="ui-btn ${danger ? 'ui-btn--danger' : 'ui-btn--primary'}" autofocus>${ok}</button>
      </div>
    </form>`;
  if (document.pointerLockElement) document.exitPointerLock();
  return new Promise(resolve => {
    d.onclose = () => resolve(d.returnValue === 'ok');
    d.returnValue = '';
    d.showModal();
  });
}
