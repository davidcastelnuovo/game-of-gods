import { state } from '../../core/state.js';
import { GOD_DEFS } from '../../config/gods.js';
import { GOG_DISPLAY } from '../../config/select-cards.js';
import { GOG_IMAGES } from '../../media/image-sets.js';
import { equipGodWeapon, godWeapon } from '../../player/god-weapon.js';
import { showScreen } from '../kit/screens.js';
import { createCard, selectCard } from '../kit/card.js';
import { launch } from './flow.js';

// ── בחירת אל: קרוסלה שמחליקים באצבע (או חיצים/מקלדת), האל במרכז נבחר ──
const LAST_GOD_KEY = 'gog.lastGod';
const $ = (id) => document.getElementById(id);
const carousel = $('godCarousel');
let cards = [];

function build() {
  if (cards.length) return;
  cards = GOG_DISPLAY.filter(gd => GOD_DEFS.some(g => g.id === gd.id)).map(gd => {
    const card = createCard({ img: GOG_IMAGES[gd.id], name: gd.nameHeb, emoji: gd.emoji, bg: gd.bg });
    card.dataset.godId = gd.id;
    card.addEventListener('click', () => (card.classList.contains('sel') ? confirm() : focusCard(card)));
    carousel.appendChild(card);
    return card;
  });
}

function pick(card) {
  if (!card || card.classList.contains('sel')) return;
  selectCard(card);
  const god = GOD_DEFS.find(g => g.id === card.dataset.godId);
  const display = GOG_DISPLAY.find(g => g.id === god.id);
  const weapon = godWeapon(god.id);
  state.selectedGod = god;
  $('godName').textContent = `${display.emoji} ${display.nameHeb}`;
  $('godDesc').textContent = `${god.domain} · ${god.power}`;
  $('godWeapon').textContent = weapon ? `${weapon.emoji} ${weapon.nameHeb}` : '';
  $('godConfirmBtn').querySelector('span').textContent = `שחק בתור ${display.nameHeb}`;
}

function focusCard(card, smooth = true) {
  pick(card);
  card.scrollIntoView({ inline: 'center', block: 'nearest', behavior: smooth ? 'smooth' : 'instant' });
}

// הכרטיס הקרוב למרכז נבחר כשהגלילה נעצרת
let scrollTimer = 0;
carousel.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const mid = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
    const dist = (c) => { const r = c.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); };
    pick(cards.reduce((a, b) => (dist(b) < dist(a) ? b : a)));
  }, 90);
}, { passive: true });

const step = (d) => { const i = cards.findIndex(c => c.classList.contains('sel')); focusCard(cards[Math.max(0, Math.min(cards.length - 1, i + d))]); };
// בעברית "הבא" הוא שמאלה
$('godCarousel').closest('.ui-screen').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') step(1);
  if (e.key === 'ArrowRight') step(-1);
  if (e.key === 'Enter' && e.target === document.body) confirm();
});
document.querySelector('[data-action="god-next"]').addEventListener('click', () => step(1));
document.querySelector('[data-action="god-prev"]').addEventListener('click', () => step(-1));
$('godConfirmBtn').addEventListener('click', confirm);

function confirm() {
  if (!state.selectedGod) return;
  localStorage.setItem(LAST_GOD_KEY, state.selectedGod.id);
  equipGodWeapon(state.selectedGod.id);
  launch();
}

export function showGodSelect() {
  build();
  showScreen('gods');
  const last = cards.find(c => c.dataset.godId === localStorage.getItem(LAST_GOD_KEY)) || cards[0];
  cards.forEach(c => c.classList.remove('sel'));
  state.selectedGod = null;
  requestAnimationFrame(() => focusCard(last, false));
}
