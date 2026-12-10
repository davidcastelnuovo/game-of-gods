// ── כרטיס תמונה אחד: בחירת אל, תלבושות ויצורים בספרייה (.ui-card ב-components.css) ──
export function createCard({ img, name, emoji = '', bg = '', title = '' }) {
  const card = document.createElement('div');
  card.className = 'ui-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'option');
  if (title) card.title = title;
  if (bg) card.style.setProperty('--card-bg', bg);
  card.setAttribute('aria-label', name);
  // התמונות ב-media/images כבר כוללות את השם, אז פס השם מוצג רק בכרטיס בלי תמונה
  card.innerHTML = img
    ? `<img class="ui-card__img" src="${img}" alt="" draggable="false">`
    : `<div class="ui-card__emoji">${emoji}</div><div class="ui-card__name">${name}</div>`;
  return card;
}

/** בוחר כרטיס אחד בתוך קבוצה */
export function selectCard(card) {
  card.parentElement.querySelectorAll('.ui-card.sel').forEach(c => c.classList.remove('sel'));
  card.classList.add('sel');
}
