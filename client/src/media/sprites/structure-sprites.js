import { state } from '../../core/state.js';

// ── Pixel-art SVG sprites for structure cards ─────────────────
const STRUCT_SPRITES = {
  house: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="8" y="20" width="24" height="16" fill="#8B6914"/>
<rect x="9" y="21" width="22" height="14" fill="#C4963A"/>
<polygon points="4,22 20,6 36,22" fill="#8B2500"/>
<polygon points="6,22 20,8 34,22" fill="#B03020"/>
<polygon points="20,8 20,22 34,22" fill="#9A2818" opacity="0.4"/>
<rect x="16" y="28" width="8" height="8" fill="#5C3A10"/>
<rect x="17" y="29" width="6" height="6" fill="#6B4513"/>
<rect x="22" y="31" width="1.5" height="1.5" rx="0.5" fill="#FFD700"/>
<rect x="11" y="24" width="5" height="5" fill="#4A7FBA"/>
<rect x="12" y="25" width="3" height="3" fill="#6CB4EE"/>
<line x1="13.5" y1="25" x2="13.5" y2="28" stroke="#4A7FBA" stroke-width="0.5"/>
<line x1="12" y1="26.5" x2="15" y2="26.5" stroke="#4A7FBA" stroke-width="0.5"/>
<rect x="24" y="24" width="5" height="5" fill="#4A7FBA"/>
<rect x="25" y="25" width="3" height="3" fill="#6CB4EE"/>
<line x1="26.5" y1="25" x2="26.5" y2="28" stroke="#4A7FBA" stroke-width="0.5"/>
<line x1="25" y1="26.5" x2="28" y2="26.5" stroke="#4A7FBA" stroke-width="0.5"/>
<rect x="18" y="5" width="4" height="8" fill="#8B2500"/>
<rect x="19" y="2" width="2" height="4" fill="#888"/>
<rect x="0" y="36" width="40" height="4" fill="#3A7D32"/>
</svg>`,
  castle: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="6" y="16" width="28" height="20" fill="#6B6B6B"/>
<rect x="7" y="17" width="26" height="18" fill="#909090"/>
<rect x="2" y="10" width="8" height="26" fill="#6B6B6B"/>
<rect x="3" y="11" width="6" height="24" fill="#808080"/>
<rect x="30" y="10" width="8" height="26" fill="#6B6B6B"/>
<rect x="31" y="11" width="6" height="24" fill="#808080"/>
<rect x="1" y="6" width="2" height="5" fill="#6B6B6B"/>
<rect x="5" y="6" width="2" height="5" fill="#6B6B6B"/>
<rect x="9" y="6" width="2" height="5" fill="#6B6B6B"/>
<rect x="29" y="6" width="2" height="5" fill="#6B6B6B"/>
<rect x="33" y="6" width="2" height="5" fill="#6B6B6B"/>
<rect x="37" y="6" width="2" height="5" fill="#6B6B6B"/>
<rect x="14" y="12" width="2" height="5" fill="#707070"/>
<rect x="18" y="12" width="2" height="5" fill="#707070"/>
<rect x="22" y="12" width="2" height="5" fill="#707070"/>
<rect x="15" y="28" width="10" height="8" fill="#4A3520"/>
<path d="M15,28 Q20,22 25,28" fill="#5C4030"/>
<rect x="4" y="22" width="4" height="4" fill="#4A7FBA"/>
<rect x="32" y="22" width="4" height="4" fill="#4A7FBA"/>
<rect x="14" y="20" width="4" height="4" fill="#4A7FBA"/>
<rect x="22" y="20" width="4" height="4" fill="#4A7FBA"/>
<polygon points="6,10 6,2 4,2 4,4 3,4 3,2 2,2 2,10" fill="#B03030"/>
<polygon points="34,10 34,2 32,2 32,4 31,4 31,2 30,2 30,10" fill="#B03030"/>
<rect x="0" y="36" width="40" height="4" fill="#3A7D32"/>
</svg>`,
  palace: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="4" y="18" width="32" height="18" fill="#B8860B"/>
<rect x="5" y="19" width="30" height="16" fill="#DAA520"/>
<rect x="10" y="12" width="20" height="8" fill="#B8860B"/>
<rect x="11" y="13" width="18" height="6" fill="#DAA520"/>
<rect x="16" y="6" width="8" height="8" fill="#B8860B"/>
<rect x="17" y="7" width="6" height="6" fill="#DAA520"/>
<polygon points="16,6 20,1 24,6" fill="#FF4444"/>
<polygon points="10,12 14,8 18,12" fill="#FF4444" opacity="0.7"/>
<polygon points="22,12 26,8 30,12" fill="#FF4444" opacity="0.7"/>
<rect x="2" y="14" width="4" height="22" fill="#B8860B"/>
<rect x="34" y="14" width="4" height="22" fill="#B8860B"/>
<polygon points="2,14 4,9 6,14" fill="#FF4444"/>
<polygon points="34,14 36,9 38,14" fill="#FF4444"/>
<rect x="16" y="28" width="8" height="8" fill="#8B0000"/>
<path d="M16,28 Q20,24 24,28" fill="#A00000"/>
<rect x="6" y="22" width="4" height="5" fill="#4A7FBA"/>
<rect x="14" y="22" width="3" height="4" fill="#4A7FBA"/>
<rect x="23" y="22" width="3" height="4" fill="#4A7FBA"/>
<rect x="30" y="22" width="4" height="5" fill="#4A7FBA"/>
<circle cx="20" cy="4" r="1.5" fill="#FFD700"/>
<rect x="0" y="36" width="40" height="4" fill="#3A7D32"/>
</svg>`,
  mountain: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="36" width="40" height="4" fill="#3A7D32"/>
<polygon points="20,4 2,36 38,36" fill="#6B5B4F"/>
<polygon points="20,4 10,36 30,36" fill="#7D6B5D"/>
<polygon points="20,4 14,20 26,20" fill="#8B7D6E"/>
<polygon points="20,4 15,14 25,14" fill="#FFF" opacity="0.9"/>
<polygon points="20,4 16,12 24,12" fill="#EEF4FF"/>
<polygon points="15,14 13,16 18,15" fill="#FFF" opacity="0.5"/>
<polygon points="25,14 27,16 22,15" fill="#FFF" opacity="0.5"/>
<polygon points="5,36 15,20 25,36" fill="#5C4F43" opacity="0.3"/>
</svg>`,
  hill: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="30" width="40" height="10" fill="#3A7D32"/>
<ellipse cx="20" cy="30" rx="18" ry="14" fill="#4A8C3F"/>
<ellipse cx="20" cy="30" rx="16" ry="12" fill="#5AA84D"/>
<ellipse cx="20" cy="30" rx="12" ry="8" fill="#6BBF5E"/>
<path d="M10,22 Q12,18 14,22" stroke="#3A7D32" stroke-width="1" fill="#4A8C3F"/>
<path d="M24,20 Q26,16 28,20" stroke="#3A7D32" stroke-width="1" fill="#4A8C3F"/>
<circle cx="12" cy="24" r="1" fill="#FFD700"/>
<circle cx="26" cy="22" r="1" fill="#FF6B6B"/>
<circle cx="18" cy="20" r="0.8" fill="#FF9ECA"/>
<circle cx="22" cy="23" r="0.8" fill="#FFD700"/>
<path d="M0,32 Q10,28 20,32 Q30,36 40,32 L40,40 L0,40 Z" fill="#3A7D32"/>
</svg>`,
  lake: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="0" width="40" height="40" fill="#3A7D32"/>
<ellipse cx="20" cy="22" rx="17" ry="12" fill="#1A5276"/>
<ellipse cx="20" cy="22" rx="15" ry="10" fill="#2471A3"/>
<ellipse cx="20" cy="22" rx="12" ry="8" fill="#2E86C1"/>
<path d="M10,20 Q14,18 18,20" stroke="#5DADE2" stroke-width="0.8" fill="none"/>
<path d="M22,22 Q26,20 30,22" stroke="#5DADE2" stroke-width="0.8" fill="none"/>
<path d="M14,24 Q18,22 22,24" stroke="#5DADE2" stroke-width="0.8" fill="none"/>
<polygon points="6,12 8,4 10,12" fill="#2D572C"/>
<polygon points="5,12 8,6 11,12" fill="#3A7D32"/>
<polygon points="30,10 32,2 34,10" fill="#2D572C"/>
<polygon points="29,10 32,4 35,10" fill="#3A7D32"/>
<rect x="7" y="12" width="2" height="8" fill="#5C3A10"/>
<rect x="31" y="10" width="2" height="10" fill="#5C3A10"/>
</svg>`,
  pool: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="0" width="40" height="40" fill="#3A7D32"/>
<rect x="4" y="12" width="32" height="22" rx="4" fill="#808080"/>
<rect x="6" y="14" width="28" height="18" rx="3" fill="#2471A3"/>
<rect x="7" y="15" width="26" height="16" rx="2" fill="#2E86C1"/>
<path d="M10,22 Q14,20 18,22 Q22,24 26,22 Q30,20 33,22" stroke="#5DADE2" stroke-width="1" fill="none"/>
<path d="M10,26 Q14,24 18,26 Q22,28 26,26 Q30,24 33,26" stroke="#5DADE2" stroke-width="1" fill="none"/>
<rect x="4" y="12" width="3" height="22" fill="#A0A0A0"/>
<rect x="33" y="12" width="3" height="22" fill="#A0A0A0"/>
<rect x="4" y="10" width="32" height="3" rx="1" fill="#A0A0A0"/>
</svg>`,
  igloo: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="30" width="40" height="10" fill="#E8E8E8"/>
<path d="M4,32 Q4,10 20,10 Q36,10 36,32 Z" fill="#D0D8E0"/>
<path d="M6,32 Q6,12 20,12 Q34,12 34,32 Z" fill="#E8EFF5"/>
<path d="M6,20 Q20,18 34,20" stroke="#C0C8D0" stroke-width="0.8" fill="none"/>
<path d="M5,26 Q20,24 35,26" stroke="#C0C8D0" stroke-width="0.8" fill="none"/>
<path d="M8,14 Q20,12 32,14" stroke="#C0C8D0" stroke-width="0.8" fill="none"/>
<line x1="12" y1="12" x2="12" y2="32" stroke="#C0C8D0" stroke-width="0.5"/>
<line x1="20" y1="10" x2="20" y2="32" stroke="#C0C8D0" stroke-width="0.5"/>
<line x1="28" y1="12" x2="28" y2="32" stroke="#C0C8D0" stroke-width="0.5"/>
<path d="M14,32 Q14,24 20,24 Q26,24 26,32 Z" fill="#4A7090"/>
<path d="M15,32 Q15,25 20,25 Q25,25 25,32 Z" fill="#1A4A6A"/>
<circle cx="8" cy="6" r="1" fill="#E8EFF5" opacity="0.6"/>
<circle cx="32" cy="8" r="0.8" fill="#E8EFF5" opacity="0.6"/>
</svg>`,
  pyramid: `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<linearGradient id="sky-pyr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1A5276"/><stop offset="100%" stop-color="#F4D03F" stop-opacity="0.3"/></linearGradient>
<rect x="0" y="0" width="40" height="36" fill="url(#sky-pyr)"/>
<rect x="0" y="34" width="40" height="6" fill="#C4963A"/>
<polygon points="20,4 2,36 38,36" fill="#B8860B"/>
<polygon points="20,4 20,36 38,36" fill="#9A7209" opacity="0.7"/>
<line x1="20" y1="4" x2="2" y2="36" stroke="#DAA520" stroke-width="0.5"/>
<line x1="20" y1="4" x2="38" y2="36" stroke="#8B6914" stroke-width="0.5"/>
<path d="M8,28 L14,28 L20,4 L26,28 L32,28" stroke="#C4963A" stroke-width="0.3" fill="none"/>
<path d="M5,32 L11,32 L20,4 L29,32 L35,32" stroke="#C4963A" stroke-width="0.3" fill="none"/>
<circle cx="32" cy="8" r="3" fill="#FFD700"/>
<circle cx="32" cy="8" r="2.5" fill="#FFF700"/>
</svg>`,
};

// ── Greek temple sprite generator per god ──
function _templeSprite(mainColor, accentColor, roofColor, symbolEmoji) {
  return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="36" width="40" height="4" fill="#3A7D32"/>
<rect x="2" y="32" width="36" height="5" fill="${mainColor}"/>
<rect x="3" y="33" width="34" height="3" fill="${accentColor}"/>
<rect x="4" y="28" width="32" height="5" fill="${mainColor}"/>
<rect x="6" y="12" width="3" height="17" fill="${mainColor}"/>
<rect x="12" y="12" width="3" height="17" fill="${mainColor}"/>
<rect x="25" y="12" width="3" height="17" fill="${mainColor}"/>
<rect x="31" y="12" width="3" height="17" fill="${mainColor}"/>
<rect x="18" y="20" width="4" height="9" fill="#4A3520"/>
<path d="M18,20 Q20,17 22,20" fill="#5C4030"/>
<rect x="3" y="9" width="34" height="4" fill="${mainColor}"/>
<rect x="4" y="10" width="32" height="2" fill="${accentColor}"/>
<polygon points="20,1 1,10 39,10" fill="${roofColor}"/>
<polygon points="20,1 20,10 39,10" fill="${roofColor}" opacity="0.7"/>
<rect x="3" y="9" width="34" height="1.5" fill="${accentColor}"/>
<text x="20" y="8" text-anchor="middle" font-size="5" fill="${accentColor}">${symbolEmoji}</text>
</svg>`;
}

const TEMPLE_SPRITES = {
  temple_zeus:       _templeSprite('#E8E0D0','#FFD700','#C4963A','⚡'),
  temple_hermes:     _templeSprite('#D8E8F0','#00B0FF','#6090B0','🪽'),
  temple_apollo:     _templeSprite('#FFF5E0','#FF8F00','#D4A030','☀️'),
  temple_athena:     _templeSprite('#E8D8F0','#8E24AA','#9060A0','🦉'),
  temple_aphrodite:  _templeSprite('#FFE8F0','#E91E8C','#C06090','🌹'),
  temple_poseidon:   _templeSprite('#D8F0F0','#0097A7','#408890','🔱'),
  temple_hephaestus: _templeSprite('#F0E0D0','#BF360C','#A05030','🔨'),
  temple_ares:       _templeSprite('#F0D0D0','#B71C1C','#903030','⚔️'),
  temple_artemis:    _templeSprite('#D8F0D8','#2E7D32','#508050','🏹'),
  temple_demeter:    _templeSprite('#E8F0D8','#558B2F','#608030','🌾'),
  temple_dionysus:   _templeSprite('#E8D0F0','#7B1FA2','#805098','🍇'),
  temple_hades:      _templeSprite('#D0D4D8','#37474F','#506068','💀'),
};

export const STRUCT_DEFS = [
  {id:'house',    n:'בית',    e:'<div class="structSprite">'+STRUCT_SPRITES.house+'</div>',    emoji:'🏠'},
  {id:'castle',   n:'טירה',   e:'<div class="structSprite">'+STRUCT_SPRITES.castle+'</div>',   emoji:'🏰'},
  {id:'palace',   n:'ארמון',  e:'<div class="structSprite">'+STRUCT_SPRITES.palace+'</div>',   emoji:'🏯'},
  {id:'mountain', n:'הר',     e:'<div class="structSprite">'+STRUCT_SPRITES.mountain+'</div>', emoji:'⛰️'},
  {id:'hill',     n:'גבעה',   e:'<div class="structSprite">'+STRUCT_SPRITES.hill+'</div>',     emoji:'🌄'},
  {id:'lake',     n:'אגם',    e:'<div class="structSprite">'+STRUCT_SPRITES.lake+'</div>',     emoji:'🏞️'},
  {id:'pool',     n:'בריכה',  e:'<div class="structSprite">'+STRUCT_SPRITES.pool+'</div>',     emoji:'🏊'},
  {id:'igloo',    n:'איגלו',  e:'<div class="structSprite">'+STRUCT_SPRITES.igloo+'</div>',    emoji:'🧊'},
  {id:'pyramid',  n:'פירמידה',e:'<div class="structSprite">'+STRUCT_SPRITES.pyramid+'</div>',  emoji:'🔺'},
  // ── מבנים יווניים (shared/config/blueprints) ──
  {id:'house_shutters',   n:'בית יווני',      e:'<div class="structSprite structEmoji">🏠</div>', emoji:'🏠'},
  {id:'house_two_storey', n:'בית עם מרפסת',   e:'<div class="structSprite structEmoji">🏘️</div>', emoji:'🏘️'},
  {id:'house_courtyard',  n:'בית עם חצר',     e:'<div class="structSprite structEmoji">🏡</div>', emoji:'🏡'},
  {id:'church_dome',      n:'כנסייה כחולה',   e:'<div class="structSprite structEmoji">⛪</div>', emoji:'⛪'},
  {id:'chapel',           n:'קפלה',           e:'<div class="structSprite structEmoji">🕍</div>', emoji:'🕍'},
  {id:'windmill',         n:'טחנת רוח',       e:'<div class="structSprite structEmoji">🌬️</div>', emoji:'🌬️'},
  {id:'temple',           n:'מקדש יווני',     e:'<div class="structSprite structEmoji">🏛️</div>', emoji:'🏛️'},
  {id:'kaiki',            n:'קאיקי',          e:'<div class="structSprite structEmoji">🛶</div>', emoji:'🛶'},
  {id:'yacht_sail',       n:'יאכטת מפרש',     e:'<div class="structSprite structEmoji">⛵</div>', emoji:'⛵'},
  {id:'yacht_motor',      n:'יאכטה מנועית',   e:'<div class="structSprite structEmoji">🛥️</div>', emoji:'🛥️'},
  // ── מקדשים יווניים ──
  {id:'temple_zeus',      n:'מקדש זאוס',     e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_zeus+'</div>',      emoji:'⚡'},
  {id:'temple_hermes',    n:'מקדש הרמס',     e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_hermes+'</div>',    emoji:'🪽'},
  {id:'temple_apollo',    n:'מקדש אפולו',    e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_apollo+'</div>',    emoji:'☀️'},
  {id:'temple_athena',    n:'מקדש אתנה',     e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_athena+'</div>',    emoji:'🦉'},
  {id:'temple_aphrodite', n:'מקדש אפרודיטה', e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_aphrodite+'</div>', emoji:'🌹'},
  {id:'temple_poseidon',  n:'מקדש פוסידון',  e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_poseidon+'</div>',  emoji:'🔱'},
  {id:'temple_hephaestus',n:'מקדש הפסטוס',   e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_hephaestus+'</div>',emoji:'🔨'},
  {id:'temple_ares',      n:'מקדש ארס',      e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_ares+'</div>',      emoji:'⚔️'},
  {id:'temple_artemis',   n:'מקדש ארטמיס',   e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_artemis+'</div>',   emoji:'🏹'},
  {id:'temple_demeter',   n:'מקדש דמטר',     e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_demeter+'</div>', emoji:'🌾'},
  {id:'temple_dionysus',  n:'מקדש דיוניסוס', e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_dionysus+'</div>',  emoji:'🍇'},
  {id:'temple_hades',     n:'מקדש האדס',     e:'<div class="structSprite">'+TEMPLE_SPRITES.temple_hades+'</div>',     emoji:'💀'},
];

state.placingItem = null;
