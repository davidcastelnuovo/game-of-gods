/**
 * A settlement: whitewashed houses packed along cobbled alleys around a centre,
 * a blue-domed chapel, a windmill on the nearest rise, and a harbour if it has one.
 */
import { SEA_LEVEL } from '../../config/world.mjs';
import { idx, isLand, groundAt, setColumn, eachInRadius } from '../grid.mjs';
import { rng } from '../noise.mjs';
import { buildHouse } from './house.mjs';
import { buildChapel } from './chapel.mjs';
import { buildWindmill } from './windmill.mjs';
import { buildHarbor } from './harbor.mjs';

const STYLE = {
  port:     { density: 1.0, tiled: 0.25, floorsMax: 2 },
  fishing:  { density: 0.9, tiled: 0.15, floorsMax: 2 },
  mountain: { density: 1.2, tiled: 0.05, floorsMax: 2 },
  village:  { density: 0.8, tiled: 0.2,  floorsMax: 1 },
  marina:   { density: 0.6, tiled: 0.3,  floorsMax: 1 },
};

function alleys(g, cx, cz, radius) {
  eachInRadius(g, cx, cz, radius, (x, z) => {
    const i = idx(g, x, z);
    if (isLand(g, x, z) && !g.reserved[i] && g.water[i] <= SEA_LEVEL && g.surface[i] !== 'sand') setColumn(g, x, z, null, 'cobble_aegean');
  });
}

function houses(g, s, cx, cz, r) {
  const style = STYLE[s.type] || STYLE.village;
  const target = Math.round(s.radius * s.radius * 0.18 * style.density);
  let built = 0;
  for (let attempt = 0; attempt < target * 25 && built < target; attempt++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * s.radius;
    const w = 3 + Math.floor(r() * 3), dd = 3 + Math.floor(r() * 3);
    const x0 = Math.round(cx + Math.cos(a) * d - w / 2), z0 = Math.round(cz + Math.sin(a) * d - dd / 2);
    if (buildHouse(g, x0, z0, w, dd, r, { faceX: cx, faceZ: cz, tiled: style.tiled, floorsMax: style.floorsMax })) built++;
  }
}

function chapel(g, s, cx, cz, r) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const a = r() * Math.PI * 2, d = s.radius * (0.3 + r() * 0.7);
    if (buildChapel(g, Math.round(cx + Math.cos(a) * d), Math.round(cz + Math.sin(a) * d))) return;
  }
}

/** Windmill on the highest buildable spot just outside the village, sails toward the sea. */
function windmill(g, s, cx, cz) {
  let best = null;
  eachInRadius(g, cx, cz, s.radius + 8, (x, z, d) => {
    if (d < s.radius * 0.7 || !isLand(g, x, z)) return;
    const h = groundAt(g, x, z);
    if (!best || h > best.h) best = { x, z, h };
  });
  if (!best) return;
  const sea = [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((acc, dir) => {
    let n = 0; while (n < 40 && isLand(g, best.x + dir[0] * n, best.z + dir[1] * n)) n++;
    return n < acc.n ? { n, dir } : acc;
  }, { n: Infinity, dir: [1, 0] });
  buildWindmill(g, best.x, best.z, sea.dir);
}

export function buildSettlement(g, isl, s, seed) {
  const cx = isl.center[0] + s.at[0], cz = isl.center[1] + s.at[1];
  const r = rng(seed);
  if (s.harbor) buildHarbor(g, s, cx, cz, r);
  if (s.church) chapel(g, s, cx, cz, r);
  houses(g, s, cx, cz, r);
  if (s.windmill) windmill(g, s, cx, cz);
  alleys(g, cx, cz, s.radius);
}
