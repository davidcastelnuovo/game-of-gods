/** Harbour and boat materials: pier planks, kaiki and yacht hulls, sailcloth. */
import { RAMPS, BOAT } from '../../palette.js';
import { planks, noiseFill, stripes, bevel } from '../painters.js';
import { shade } from '../color.js';
import { hash2 } from '../noise.js';

const NAIL = 0x3A3530;

export const dock_planks = {
  swatch: 'top',
  top: (s) => planks(s, RAMPS.driftwood, { count: 4, seed: 310, nails: NAIL }),
  side: (s) => planks(s, RAMPS.driftwood, { count: 4, vertical: false, seed: 311, seam: 0.6 }),
};

/** Glossy hull paint: almost flat colour with a soft horizontal sheen. */
const hullPaint = (ramp, seed) => (s) => {
  noiseFill(s, ramp, { cells: 2, seed, grain: 0.015, contrast: 0.3 });
  s.each((x, y) => (y % 8 === 3 ? shade(s.get(x, y), 1.04) : undefined));
};

const rows = (s, f) => Math.round(s.size * f);

export const kaiki_hull = {
  side: (s) => {
    hullPaint(RAMPS.whitewash.slice(0, 2), 320)(s);
    stripes(s, [
      { from: 0, to: rows(s, 0.12), color: BOAT.stripeTop },
      { from: rows(s, 0.18), to: rows(s, 0.22), color: BOAT.stripeMid },
      { from: rows(s, 0.75), to: s.size, color: BOAT.stripeLow },
    ], { seed: 321 });
  },
  top: (s) => planks(s, [BOAT.deck, shade(BOAT.deck, 0.92), shade(BOAT.deck, 1.06)], { count: 4, seed: 322 }),
  bottom: (s) => hullPaint([BOAT.stripeLow, shade(BOAT.stripeLow, 0.9)], 323)(s),
};

export const yacht_hull = {
  side: (s) => {
    hullPaint([0xFAFAF8, 0xF2F2EE], 330)(s);
    stripes(s, [
      { from: rows(s, 0.12), to: rows(s, 0.2), color: RAMPS.yachtNavy[0] },
      { from: rows(s, 0.82), to: s.size, color: RAMPS.yachtNavy[1] },
    ], { seed: 331, grain: 0.02 });
  },
  top: (s) => planks(s, RAMPS.wood, { count: 8, vertical: false, seed: 332, seam: 0.55 }), // teak deck
  bottom: (s) => hullPaint(RAMPS.yachtNavy, 333)(s),
};

/** Canvas with stitched seams every quarter: windmill sails and boat sails. */
export const sailcloth = {
  all: (s) => {
    const seam = s.size / 4;
    noiseFill(s, RAMPS.sailcloth, { cells: 6, seed: 340, grain: 0.04, contrast: 0.5 });
    s.each((x, y) => {
      if (y % seam === 0) return shade(s.get(x, y), 0.86);
      if (y % seam === 1 && x % 3 === 0) return shade(s.get(x, y), 0.8); // stitches
      return (x + y * 3) % 7 === 0 ? shade(s.get(x, y), 0.96 + 0.04 * hash2(x, y, 341)) : undefined; // weave
    });
    bevel(s, { amount: 0.04 });
  },
};
