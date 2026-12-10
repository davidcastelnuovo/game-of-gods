/** Lime plaster walls: Cycladic whitewash and the warm ochre of old mansions. */
import { RAMPS } from '../../palette.js';
import { noiseFill, blotches, veins, grimeBottom, bevel } from '../painters.js';

const plaster = (ramp, seed) => (s) => {
  noiseFill(s, ramp.slice(0, 3), { cells: 3, seed, grain: 0.015, contrast: 0.5 });
  blotches(s, { color: ramp[4], strength: 0.1, seed: seed + 1, threshold: 0.62 });
  veins(s, ramp[4], { seed: seed + 2, width: 0.008, strength: 0.3 });
};

const plasterWall = (ramp, seed) => ({
  top: (s) => { plaster(ramp, seed)(s); bevel(s, { amount: 0.04 }); },
  side: (s) => {
    plaster(ramp, seed + 10)(s);
    grimeBottom(s, { color: RAMPS.stone[1], rows: 3, strength: 0.25, seed: seed + 11 });
    bevel(s, { amount: 0.04 });
  },
});

export const whitewash = plasterWall(RAMPS.whitewash, 10);
export const plaster_ochre = plasterWall(RAMPS.ochre, 200);
