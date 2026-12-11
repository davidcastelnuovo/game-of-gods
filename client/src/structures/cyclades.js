import { setBlock } from '../world/instanced-blocks.js';
import { placeBlueprint } from './blueprints.js';

// ── Cyclades Village Builder ─────────────────────────────────
export function buildCycladesVillage(cx, baseY, cz) {
  const by = baseY;

  // ── Central plateia (square) with cobblestone ──
  for (let dx = -4; dx <= 4; dx++)
    for (let dz = -4; dz <= 4; dz++)
      setBlock(cx+dx, by, cz+dz, 'cobble_aegean');

  // ── Village well / fountain at center ──
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++) {
      setBlock(cx+dx, by+1, cz+dz, 'marble');
      if (Math.abs(dx) === 1 || Math.abs(dz) === 1)
        setBlock(cx+dx, by+2, cz+dz, 'marble');
    }
  setBlock(cx, by+1, cz, 'sea_shallow'); // water in fountain
  // Fountain rim posts
  [[cx-1,cz-1],[cx+1,cz-1],[cx-1,cz+1],[cx+1,cz+1]].forEach(([fx,fz]) => {
    setBlock(fx, by+3, fz, 'marble');
  });
  // Cross beam
  for (let dx = -1; dx <= 1; dx++) setBlock(cx+dx, by+4, cz, 'marble');
  for (let dz = -1; dz <= 1; dz++) setBlock(cx, by+4, cz+dz, 'marble');

  // ── Narrow alleyways radiating from plateia ──
  // North alley
  for (let dz = -5; dz >= -14; dz--) {
    setBlock(cx, by, cz+dz, 'cobble_aegean');
    setBlock(cx+1, by, cz+dz, 'cobble_aegean');
  }
  // East alley
  for (let dx = 5; dx <= 14; dx++) {
    setBlock(cx+dx, by, cz, 'cobble_aegean');
    setBlock(cx+dx, by, cz+1, 'cobble_aegean');
  }
  // West alley with steps (terrain rises)
  for (let dx = -5; dx >= -14; dx--) {
    const stepY = by + (Math.abs(dx) > 10 ? 1 : 0);
    setBlock(cx+dx, stepY, cz, 'cobble_aegean');
    setBlock(cx+dx, stepY, cz+1, 'cobble_aegean');
    if (Math.abs(dx) === 10) { // step block
      setBlock(cx+dx, stepY, cz, 'cobble_aegean');
      setBlock(cx+dx, stepY, cz+1, 'cobble_aegean');
    }
  }

  // ── Houses around the plateia ──
  const housePositions = [
    { x: cx-9,  z: cz-9,  tier: 0 },
    { x: cx+4,  z: cz-9,  tier: 0 },
    { x: cx-9,  z: cz+4,  tier: 0 },
    { x: cx+4,  z: cz+4,  tier: 0 },
    { x: cx-10, z: cz-2,  tier: 0 },
    { x: cx+6,  z: cz-2,  tier: 0 },
    { x: cx-2,  z: cz-11, tier: 1 },
    { x: cx-2,  z: cz+7,  tier: 0 },
    { x: cx-14, z: cz-8,  tier: 1 }, // upper tier
    { x: cx+8,  z: cz-8,  tier: 1 }, // upper tier
  ];
  housePositions.forEach(h => buildCycladesHouse(h.x, by + h.tier, h.z));

  // ── Market stalls with blue awnings ──
  for (let i = 0; i < 3; i++) {
    const sx = cx + 4, sz = cz - 5 + i * 5;
    setBlock(sx, by+1, sz, 'marble');
    setBlock(sx+1, by+1, sz, 'marble');
    setBlock(sx+2, by+1, sz, 'marble');
    // Blue awning
    for (let dx = 0; dx <= 2; dx++)
      for (let dz = -1; dz <= 1; dz++)
        setBlock(sx+dx, by+3, sz+dz, 'blue_dome');
    // Posts
    setBlock(sx, by+2, sz-1, 'whitewash');
    setBlock(sx+2, by+2, sz+1, 'whitewash');
  }

  // ── Lanterns along alleys ──
  const lanternSpots = [
    {x:cx-4,z:cz-4},{x:cx+4,z:cz-4},{x:cx-4,z:cz+4},{x:cx+4,z:cz+4},
    {x:cx,z:cz-7},{x:cx,z:cz+7},{x:cx-7,z:cz},{x:cx+7,z:cz},
    {x:cx-10,z:cz-10},{x:cx+8,z:cz-10},
  ];
  lanternSpots.forEach(t => {
    setBlock(t.x, by+1, t.z, 'whitewash');
    setBlock(t.x, by+2, t.z, 'whitewash');
    setBlock(t.x, by+3, t.z, 'gold');
  });

  // ── Bougainvillea patches near houses ──
  housePositions.forEach(h => {
    if (Math.random() < 0.6) {
      setBlock(h.x + 5, by + h.tier + 1, h.z + 2, 'bougainvillea');
      setBlock(h.x + 5, by + h.tier + 2, h.z + 2, 'bougainvillea');
    }
  });
}

// ── Houses, church and windmill come from the shared blueprints ──
function buildCycladesHouse(hx, by, hz) {
  placeBlueprint('house_shutters', hx, by + 1, hz);
}

export function buildCycladesChurch(cx, by, cz) {
  placeBlueprint('church_dome', cx, by, cz);
}

export function buildCycladesWindmill(cx, by, cz) {
  placeBlueprint('windmill', cx - 3, by, cz - 1);
}

export function buildCycladesHarbor(cx, by, cz) {
  // Stone pier extending into sea
  for (let dz = 0; dz <= 10; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      setBlock(cx+dx, by, cz+dz, 'cobble_aegean');
      if (dz === 0 || dz === 10) setBlock(cx+dx, by+1, cz+dz, 'cobble_aegean'); // end walls
    }
  }
  // Pier side walls
  for (let dz = 1; dz <= 9; dz++) {
    setBlock(cx-2, by+1, cz+dz, 'cobble_aegean');
    setBlock(cx+2, by+1, cz+dz, 'cobble_aegean');
  }

  // Mooring posts
  [[cx-2,cz+2],[cx+2,cz+2],[cx-2,cz+7],[cx+2,cz+7]].forEach(([px,pz]) => {
    setBlock(px, by+1, pz, 'wood');
    setBlock(px, by+2, pz, 'wood');
  });

  // Fishing nets (diamond/glass blocks as water surface markers)
  for (let dz = 3; dz <= 6; dz++) {
    setBlock(cx-3, by, cz+dz, 'glass');
    setBlock(cx+3, by, cz+dz, 'glass');
  }

  // Harbor lanterns
  [[cx-2,cz],[cx+2,cz],[cx-2,cz+10],[cx+2,cz+10]].forEach(([lx,lz]) => {
    setBlock(lx, by+1, lz, 'whitewash');
    setBlock(lx, by+2, lz, 'whitewash');
    setBlock(lx, by+3, lz, 'gold');
  });

  // Moored boats on both sides of the pier
  placeBlueprint('kaiki', cx - 6, by - 1, cz + 3, { rot: 2 });
  placeBlueprint('kaiki_motor', cx + 4, by - 1, cz + 3, { rot: 2 });
}


