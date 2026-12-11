// ── הודעה קצרה במרכז-למעלה (#info). הצבע מסמן את הפס בצד ההודעה בלבד ──
export function showInfo(msg, color = 'var(--c-gold-hi)', dur = 2000) {
  const el = document.getElementById('info');
  el.textContent = msg;
  el.style.setProperty('--toast-accent', color);
  el.classList.add('is-on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('is-on'), dur);
}
