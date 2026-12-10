import * as THREE from 'three';
import { BD, mat } from '../../config/blocks.js';

// ── Minecraft-style leaves texture ─────────────────────────
// Generates a 16×16 pixelated leaf pattern with transparent gaps
let _leavesMat = null;
function getLeavesMat() {
  if (_leavesMat) return _leavesMat;
  const sz = 16;
  const c = document.createElement('canvas');
  c.width = c.height = sz;
  const ctx = c.getContext('2d');
  // Minecraft oak-leaf color palette (darkest to lightest green)
  const palette = ['#1b5e20','#2e7d32','#388e3c','#43a047','#4caf50','#66bb6a','#81c784'];
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      // Deterministic pseudo-noise to decide if this pixel is a gap
      const h1 = Math.sin(x * 7.319 + y * 13.741) * 43758.5453;
      const noise = h1 - Math.floor(h1);
      if (noise < 0.14) continue; // transparent gap (~14% of pixels)
      // Pick a shade from the palette using a different hash
      const h2 = Math.sin(x * 3.147 + y * 5.713) * 43758.5453;
      const shade = h2 - Math.floor(h2);
      ctx.fillStyle = palette[Math.floor(shade * palette.length)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter; // pixelated, not blurred
  tex.minFilter = THREE.NearestFilter;
  _leavesMat = new THREE.MeshLambertMaterial({
    map:         tex,
    transparent: true,
    alphaTest:   0.05,   // punch-through alpha for gaps
    side:        THREE.DoubleSide, // visible from inside a tree too
  });
  return _leavesMat;
}

// ── PIXEL ART BLOCK TEXTURES ─────────────────────────────────
// Deterministic pseudo-noise in [0,1) — same value for same (x,y,seed)
function pnoise(x, y, seed) {
  const h = Math.sin(x * 7.319 + y * 13.741 + (seed || 0) * 3.1415) * 43758.5453;
  return h - Math.floor(h);
}

// Build a 16×16 MeshLambertMaterial from a draw callback
function makePixelMat(drawFn, opts) {
  const sz = 16;
  const c  = document.createElement('canvas');
  c.width  = c.height = sz;
  drawFn(c.getContext('2d'), sz);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter  = THREE.NearestFilter;
  return new THREE.MeshLambertMaterial({ map: tex, ...(opts || {}) });
}

// Cache: block id → [m+x, m-x, m+y, m-y, m+z, m-z]
const _PMC = {};

export function getPixelMats(id) {
  if (_PMC[id]) return _PMC[id];
  let m6;

  if (id === 'leaves') {
    const lm = getLeavesMat();
    m6 = [lm, lm, lm, lm, lm, lm];

  } else if (id === 'grass') {
    const top = makePixelMat((ctx, sz) => {
      const pal = ['#2d7a1e','#3a9428','#4caf50','#56c936','#5cb82a','#43a047','#388e3c','#2e8b22','#4a9e35','#3d8b29'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pal[Math.floor(pnoise(x, y, 1) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    const side = makePixelMat((ctx, sz) => {
      const gPal = ['#2d7a1e','#3a9428','#4caf50','#56c936','#388e3c'];
      const dPal = ['#9c7a3c','#8B6914','#7a5c2e','#a68240'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const n = pnoise(x, y, 2);
        ctx.fillStyle = y <= 2
          ? gPal[Math.floor(n * gPal.length)]
          : dPal[Math.floor(n * dPal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    const bot = makePixelMat((ctx, sz) => {
      const pal = ['#7a5828','#8B6914','#9c7a3c','#7a5c2e','#a68240','#6b4f20','#8a6030'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pal[Math.floor(pnoise(x, y, 3) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [side, side, top, bot, side, side];

  } else if (id === 'dirt') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#9c7a3c','#8B6914','#7a5c2e','#a68240','#b08d5c'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pal[Math.floor(pnoise(x, y, 4) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'stone') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#9E9E9E','#858585','#777777','#6B6B6B','#AAAAAA'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const crack = pnoise(x, y, 50);
        ctx.fillStyle = crack > 0.88 ? '#444444' : pal[Math.floor(pnoise(x, y, 5) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'wood') {
    const top = makePixelMat((ctx, sz) => {
      // Log cross-section: concentric rings
      const pal = ['#6B3F1C','#7a4a22','#8B5E3C','#9c6a45','#b07030'];
      const cx = sz / 2, cy = sz / 2;
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const r = Math.sqrt((x - cx + 0.5) ** 2 + (y - cy + 0.5) ** 2);
        const dark = (r % 3) < 0.8;
        const n = pnoise(x, y, 6);
        ctx.fillStyle = pal[dark ? 0 : Math.min(Math.floor(n * 3) + 2, pal.length - 1)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    const side = makePixelMat((ctx, sz) => {
      // Vertical grain lines
      const pal = ['#6B3F1C','#7a4a22','#8B5E3C','#9c6028','#b07030'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const stripe = pnoise(x, 0, 8);
        const n = pnoise(x, y, 7);
        ctx.fillStyle = pal[Math.min(Math.floor(stripe * 3) + (n > 0.7 ? 2 : 0), pal.length - 1)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [side, side, top, top, side, side];

  } else if (id === 'sand') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#FFD54F','#F9C825','#E6B800','#FFE082','#FFC107'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pal[Math.floor(pnoise(x, y, 9) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'water') {
    // Liquid water — low opacity, no depth write (avoids stacking artifacts
    // between adjacent water blocks and lets terrain behind show through clearly).
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#0d5fa0','#1565C0','#1a78d8','#1E88E5','#2196F3','#42A5F5','#64B5F6','#0d47a1'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const wave = Math.sin(x * 1.1 + y * 0.5) * 0.5 + 0.5;
        const n    = pnoise(x, y, 10);
        const idx  = Math.min(Math.floor((n * 0.35 + wave * 0.65) * pal.length), pal.length - 1);
        ctx.fillStyle = pal[idx];
        ctx.fillRect(x, y, 1, 1);
        // White wave glint scattered for a sparkle look
        if (n > 0.82) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x, y, 1, 1); }
      }
    }, {
      transparent: true,
      opacity:     0.55,
      depthWrite:  false,
      side:        THREE.DoubleSide,
    });
    // Tag the texture so we can animate UV scroll in animateBlocks()
    m.map.wrapS = THREE.RepeatWrapping;
    m.map.wrapT = THREE.RepeatWrapping;
    m.userData = { waterScroll: true };
    m6 = [m, m, m, m, m, m];

  } else if (id === 'gold') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#FFD700','#FFA000','#FF8F00','#FFCA28','#FFE57F'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pnoise(x, y, 52) > 0.91
          ? '#FFFFFF'
          : pal[Math.floor(pnoise(x, y, 11) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'diamond') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#00E5FF','#00BCD4','#0097A7','#4DD0E1','#B2EBF2'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pnoise(x, y, 53) > 0.88
          ? '#FFFFFF'
          : pal[Math.floor(pnoise(x, y, 12) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'lava') {
    // Shared material so animateBlocks() can tint the top face
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#FF5722','#BF360C','#E64A19','#FF7043','#FFAB91'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pnoise(x, y, 54) < 0.12
          ? '#3E0000'
          : pal[Math.floor(pnoise(x, y, 13) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }, { emissive: new THREE.Color(0x280000) });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'snow') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#ECEFF1','#CFD8DC','#B0BEC5','#FFFFFF','#E0E0E0'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        ctx.fillStyle = pal[Math.floor(pnoise(x, y, 14) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'brick') {
    const m = makePixelMat((ctx, sz) => {
      const bH = 4, bW = 8;
      const pal = ['#EF5350','#C62828','#D32F2F','#E53935'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const row = Math.floor(y / bH);
        const bx  = (x + (row % 2) * (bW / 2)) % bW;
        ctx.fillStyle = (y % bH === 0 || bx === 0)
          ? '#7a5c5c'  // mortar
          : pal[Math.floor(pnoise(x, y, 15) * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'glass') {
    const m = makePixelMat((ctx, sz) => {
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const edge  = x === 0 || x === sz - 1 || y === 0 || y === sz - 1;
        const inner = x === 1 || x === sz - 2 || y === 1 || y === sz - 2;
        if      (edge)  ctx.fillStyle = 'rgba(129,212,250,0.92)';
        else if (inner) ctx.fillStyle = 'rgba(179,229,252,0.55)';
        else            ctx.fillStyle = 'rgba(200,240,255,0.12)';
        ctx.fillRect(x, y, 1, 1);
      }
    }, { transparent: true, alphaTest: 0.01, side: THREE.DoubleSide });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'cloud') {
    const m = makePixelMat((ctx, sz) => {
      const pal = ['#FFFFFF','#F5F5F5','#EEEEEE','#E8E8E8','#FFFFFF'];
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const n = pnoise(x, y, 17);
        if (n < 0.07) continue; // tiny transparent gaps for puffiness
        ctx.fillStyle = pal[Math.floor(n * pal.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }, { transparent: true, alphaTest: 0.05 });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'rainbow') {
    const m = makePixelMat((ctx, sz) => {
      const colors = ['#FF2020','#FF8800','#FFE000','#22CC00','#2255FF','#9900CC'];
      const stripeH = sz / colors.length;
      for (let y = 0; y < sz; y++) {
        ctx.fillStyle = colors[Math.min(Math.floor(y / stripeH), colors.length - 1)];
        ctx.fillRect(0, y, sz, 1);
      }
    });
    m6 = [m, m, m, m, m, m];

  } else if (id === 'TNT') {
    const top = makePixelMat((ctx, sz) => {
      ctx.fillStyle = '#f44336';
      ctx.fillRect(0, 0, sz, sz);
      // Brown circle label in center
      ctx.fillStyle = '#5D4037';
      for (let y = 4; y < 12; y++) for (let x = 4; x < 12; x++) {
        if ((x - 8) ** 2 + (y - 8) ** 2 < 16) ctx.fillRect(x, y, 1, 1);
      }
    });
    const side = makePixelMat((ctx, sz) => {
      for (let y = 0; y < sz; y++) {
        ctx.fillStyle = Math.floor(y / 3) % 2 === 0 ? '#f44336' : '#F5F5F5';
        ctx.fillRect(0, y, sz, 1);
      }
    });
    m6 = [side, side, top, top, side, side];

  } else if (id === 'door_wood') {
    // דלת עץ 2×3: canvas 16×24 (יחס 2:3) מייצג שתי אגפים זה לצד זה
    // הציר ב-X=0 (שמאל) → ידית ב-X=14 (ימין, רחוק מהציר)
    const mkDW = () => {
      const c=document.createElement('canvas'); c.width=16; c.height=24;
      const x=c.getContext('2d');
      // רקע עץ
      x.fillStyle='#A0722D'; x.fillRect(0,0,16,24);
      // גרגרי עץ (פסים אנכיים עדינים)
      x.fillStyle='#8B6320';
      for (let i=2;i<16;i+=4) x.fillRect(i,0,1,24);
      x.fillStyle='#5C3A10';
      // מסגרת חיצונית
      x.fillRect(0,0,2,24); x.fillRect(14,0,2,24);
      x.fillRect(0,0,16,1); x.fillRect(0,23,16,1);
      // מפריד אמצעי אנכי (בין שתי האגפים)
      x.fillRect(7,0,2,24);
      // אוגן אופקי — שלישים בגובה 24px
      x.fillRect(0,8,16,1); x.fillRect(0,15,16,1);
      // ידית: שתי ידיות, אחת לכל אגף
      x.fillStyle='#FFD700';
      x.fillRect(12,11,2,4);  // ידית אגף ימני
      x.fillRect(4,11,2,4);   // ידית אגף שמאלי
      const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({map:t});
    };
    const mkDE = () => {
      const c=document.createElement('canvas'); c.width=1; c.height=4;
      const x=c.getContext('2d');
      x.fillStyle='#5C3A10'; x.fillRect(0,0,1,4);
      const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({map:t});
    };
    // BoxGeometry [+x,-x,+y,-y,+z,-z]: פנים גדולות ב-±X ו-±Z; קצוות ב-±Y
    const f=mkDW(), e=mkDE();
    m6=[f,f,e,e,f,f];

  } else if (id === 'door_iron') {
    // דלת ברזל 2×3: canvas 16×24 (יחס 2:3) — שני פאנלים מתכת עם ברגים ומנעול
    const mkIF = () => {
      const c=document.createElement('canvas'); c.width=16; c.height=24;
      const x=c.getContext('2d');
      x.fillStyle='#90A4AE'; x.fillRect(0,0,16,24);
      x.fillStyle='#546E7A';
      // מסגרת
      x.fillRect(0,0,2,24); x.fillRect(14,0,2,24);
      x.fillRect(0,0,16,1); x.fillRect(0,23,16,1);
      // מפריד מרכזי
      x.fillRect(7,0,2,24);
      // אוגנים אופקיים — שלישים בגובה 24px
      x.fillRect(0,8,16,1); x.fillRect(0,15,16,1);
      x.fillStyle='#37474F'; // ברגים
      [[2,2],[5,2],[10,2],[13,2],[2,20],[5,20],[10,20],[13,20]].forEach(([px,py])=>x.fillRect(px,py,2,2));
      x.fillStyle='#FFD700'; // מנעול אגף ימני
      x.fillRect(12,11,2,4);
      x.fillStyle='#37474F'; x.fillRect(12,12,1,2); // חור מפתח
      const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({map:t});
    };
    const mkIE = () => {
      const c=document.createElement('canvas'); c.width=1; c.height=4;
      const x=c.getContext('2d');
      x.fillStyle='#546E7A'; x.fillRect(0,0,1,4);
      const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({map:t});
    };
    const f=mkIF(), e=mkIE();
    m6=[f,f,e,e,f,f];

  } else if (id === 'window_glass') {
    // מסגרת עץ + זכוכית שקופה + מחלק צלב
    const mkWF = () => {
      const c=document.createElement('canvas'); c.width=c.height=16;
      const x=c.getContext('2d');
      x.clearRect(0,0,16,16);
      x.fillStyle='rgba(179,229,252,0.55)'; x.fillRect(2,2,12,12);  // זכוכית
      x.fillStyle='#5C3A10';                                          // מסגרת עץ
      x.fillRect(0,0,16,2); x.fillRect(0,14,16,2);
      x.fillRect(0,0,2,16); x.fillRect(14,0,2,16);
      x.fillRect(7,0,2,16); x.fillRect(0,7,16,2);                   // מחלק
      const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({map:t, transparent:true, opacity:0.85, side:THREE.DoubleSide});
    };
    const mkWE = () => {
      const c=document.createElement('canvas'); c.width=2; c.height=16;
      const x=c.getContext('2d');
      x.fillStyle='#5C3A10'; x.fillRect(0,0,2,16);
      const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({map:t});
    };
    // WIN_GEOM = BoxGeometry(1,1,0.1): faces גדולות ב-±Z (4,5), צדדים ±X (0,1), גג/תחתית ±Y (2,3)
    const f=mkWF(), e=mkWE();
    m6=[e,e,e,e,f,f];

  } else {
    // Fallback to original solid-colour system for unknown ids
    const d = BD[id];
    if (!d) return Array(6).fill(mat(0x888888, {}));
    const o = d.op ? { transparent: true, opacity: d.op } : {};
    if (d.em) o.emissive = new THREE.Color(d.em);
    return [mat(d.s,o), mat(d.s,o), mat(d.t,o), mat(d.b,o), mat(d.s,o), mat(d.s,o)];
  }

  _PMC[id] = m6;
  return m6;
}

export function mats(id) {
  return getPixelMats(id);
}
