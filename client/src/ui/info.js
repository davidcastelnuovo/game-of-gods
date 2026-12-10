// ── שורת ההודעות במרכז-למעלה (#info) ──
const INFO_DEFAULT = ''; // שורת ההודעות ריקה כשאין מה להגיד

export function showInfo(msg, color = '#FFD700', dur = 2000) {
  const el = document.getElementById('info');
  el.textContent = msg;
  el.style.color = color;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.textContent = INFO_DEFAULT; el.style.color = ''; }, dur);
}
