import { PIXEL_ICONS } from '../../media/icons/pixel-icons.js';

// ── אייקוני פיקסל → SVG (ריבוע לכל רצף של פיקסלים בשורה) ──
const cache = {};

/** SVG של אייקון מ-media/icons, בצבע הטקסט של ההורה */
export function iconSvg(name) {
  if (cache[name]) return cache[name];
  const rows = PIXEL_ICONS[name];
  if (!rows) return '';
  let rects = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '#') continue;
      let w = 1;
      while (row[x + w] === '#') w++;
      rects += `<rect x="${x}" y="${y}" width="${w}" height="1"/>`;
      x += w - 1;
    }
  });
  return (cache[name] = `<svg viewBox="0 0 12 12" aria-hidden="true">${rects}</svg>`);
}

/** HTML של אייקון, לשימוש בתוך תבניות */
export const icon = (name) => `<i class="ui-icon">${iconSvg(name)}</i>`;

/** ממלא כל <i data-icon="…"> שבתוך root */
export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(el => {
    el.classList.add('ui-icon');
    el.innerHTML = iconSvg(el.dataset.icon);
    el.removeAttribute('data-icon');
  });
}
