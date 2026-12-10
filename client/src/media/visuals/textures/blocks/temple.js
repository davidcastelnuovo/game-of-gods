/** Classical temple stone: limestone ashlar and carved marble (column, capital, frieze, floor). */
import { RAMPS } from '../../palette.js';
import { noiseFill, courses, speckle, veins, bevel, band } from '../painters.js';
import { shade, mix, fromRamp } from '../color.js';
import { hash2 } from '../noise.js';

/** Polished marble ground shared by every carved piece. */
export const marbleBase = (seed) => (s) => {
  noiseFill(s, RAMPS.marble, { cells: 2, seed, grain: 0.02, contrast: 0.6 });
  veins(s, RAMPS.marbleVein[0], { cells: 2, seed: seed + 1, width: 0.02, strength: 0.55 });
  veins(s, RAMPS.marbleVein[1], { cells: 4, seed: seed + 2, width: 0.012, strength: 0.35 });
};

export const marble = {
  all: (s) => { marbleBase(70)(s); bevel(s, { amount: 0.05 }); },
};

/** Concave flutes between sharp ridges, `count` across the face, between rows [from, to). */
function flutes(s, { count = 8, from = 0, to = s.size } = {}) {
  const w = s.size / count;
  s.each((x, y) => {
    if (y < from || y >= to) return undefined;
    const k = (x % w + 0.5) / w;
    const f = x % w === 0 ? 1.12 : 0.8 + 0.28 * Math.sin(Math.PI * k);
    return shade(s.get(x, y), f);
  });
}

/** Round shaft seen from above: a ring cut into the square block. */
function shaftTop(s) {
  const c = s.size / 2, r = s.size * 0.44;
  s.each((x, y) => {
    const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
    if (Math.abs(d - r) < 0.8) return shade(s.get(x, y), 0.78);
    if (d > r) return shade(s.get(x, y), 0.92);
    return undefined;
  });
}

export const marble_column = {
  side: (s) => { marbleBase(230)(s); flutes(s); },
  top: (s) => { marbleBase(231)(s); shaftTop(s); },
};

/** Ionic volute: a little spiral of rings around (cx, cy). */
function volute(s, cx, cy, r) {
  s.each((x, y) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
    if (d > r) return undefined;
    const turn = (Math.atan2(dy, dx) / (2 * Math.PI) + 0.5) * 2.2;
    const groove = (d + turn) % 2.2 < 0.8;
    return shade(s.get(x, y), groove ? 0.7 : (d < 1.2 ? 0.65 : 1.06));
  });
}

export const marble_capital = {
  side: (s) => {
    const n = s.size, u = n / 32;
    marbleBase(240)(s);
    band(s, 0, Math.round(5 * u), (x, y) => shade(s.get(x, y), y === 0 ? 1.08 : 1));     // abacus slab
    band(s, Math.round(5 * u), Math.round(6 * u), (x, y) => shade(s.get(x, y), 0.75)); // its shadow
    volute(s, 6 * u, 13 * u, 6.5 * u);
    volute(s, n - 6 * u, 13 * u, 6.5 * u);
    // Egg-and-dart moulding between the scrolls.
    band(s, Math.round(17 * u), Math.round(21 * u), (x, y) => shade(s.get(x, y), (x % Math.round(4 * u)) < 2 * u ? 1.05 : 0.8));
    // Astragal bead, then the flutes carry on into the column below.
    band(s, Math.round(22 * u), Math.round(24 * u), (x, y) => shade(s.get(x, y), x % 3 === 1 ? 0.75 : 1.08));
    flutes(s, { from: Math.round(24 * u) });
  },
  top: (s) => { marbleBase(241)(s); bevel(s, { amount: 0.08 }); },
};

/** Greek key (meander) tile, 8×8, 1 = painted. Repeats seamlessly to the right. */
const KEY = [
  '11111110',
  '10000010',
  '10111010',
  '10101010',
  '10100010',
  '10111110',
  '10000000',
  '11111111',
];

export const marble_frieze = {
  side: (s) => {
    const n = s.size, cell = n / 32, top = Math.round(11 * cell), h = 8 * cell;
    marbleBase(250)(s);
    s.each((x, y) => {
      if (y === top - 2 || y === top + h + 1) return fromRamp(RAMPS.meander, hash2(x, y, 251));
      if (y < top || y >= top + h) return undefined;
      const on = KEY[Math.floor((y - top) / cell)][Math.floor(x / cell) % 8] === '1';
      return on ? mix(s.get(x, y), RAMPS.meander[0], 0.85) : undefined;
    });
    bevel(s, { amount: 0.05 });
  },
  top: (s) => { marbleBase(252)(s); bevel(s, { amount: 0.05 }); },
};

export const marble_floor = {
  swatch: 'top',
  top: (s) => {
    const n = s.size, half = n / 2;
    marbleBase(260)(s);
    s.each((x, y) => {
      if (x % half === 0 || y % half === 0) return shade(RAMPS.marbleVein[0], 1.15); // grout
      const dark = (Math.floor(x / half) + Math.floor(y / half)) % 2 === 1;
      return dark ? mix(s.get(x, y), RAMPS.slate[2], 0.35) : undefined;
    });
  },
  side: marble.all,
};

export const limestone = {
  side: (s) => {
    courses(s, RAMPS.limestone, [RAMPS.limestone[2]], { rows: 2, cols: 1, seed: 270 });
    speckle(s, { colors: [RAMPS.limestone[4], RAMPS.limestone[3]], density: 0.06, seed: 271 });
  },
  top: (s) => {
    noiseFill(s, RAMPS.limestone, { cells: 3, seed: 272, grain: 0.06, contrast: 0.7 });
    speckle(s, { colors: [RAMPS.limestone[4]], density: 0.05, seed: 273 });
    bevel(s, { amount: 0.06 });
  },
};
