import * as THREE from 'three';
import { setBlock } from '../world/instanced-blocks.js';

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

// ── Cyclades House (whitewashed, flat roof, blue windows) ────
function buildCycladesHouse(hx, by, hz) {
  const W = 5, D = 5, H = 4;
  // Floor: cobblestone
  for (let dx = 0; dx < W; dx++)
    for (let dz = 0; dz < D; dz++)
      setBlock(hx+dx, by, hz+dz, 'cobble_aegean');

  // Walls: whitewash
  for (let y = 1; y <= H; y++) {
    for (let dx = 0; dx < W; dx++) {
      setBlock(hx+dx, by+y, hz, 'whitewash');
      setBlock(hx+dx, by+y, hz+D-1, 'whitewash');
    }
    for (let dz = 1; dz < D-1; dz++) {
      setBlock(hx, by+y, hz+dz, 'whitewash');
      setBlock(hx+W-1, by+y, hz+dz, 'whitewash');
    }
  }

  // Blue door (front center)
  setBlock(hx+2, by+1, hz, 'blue_door');
  setBlock(hx+2, by+2, hz, 'blue_door');

  // Blue windows
  setBlock(hx+1, by+2, hz, 'blue_window');
  setBlock(hx+3, by+2, hz, 'blue_window');
  setBlock(hx, by+2, hz+2, 'blue_window');
  setBlock(hx+W-1, by+2, hz+2, 'blue_window');

  // Flat roof: whitewash with blue_dome border
  for (let dx = 0; dx < W; dx++)
    for (let dz = 0; dz < D; dz++) {
      const isEdge = dx===0||dx===W-1||dz===0||dz===D-1;
      setBlock(hx+dx, by+H+1, hz+dz, isEdge ? 'blue_dome' : 'whitewash');
    }

  // Small chimney
  setBlock(hx+1, by+H+2, hz+1, 'whitewash');
  setBlock(hx+1, by+H+3, hz+1, 'whitewash');

  // Terrace railing (low wall on roof)
  for (let dx = 0; dx < W; dx++) {
    setBlock(hx+dx, by+H+2, hz, 'whitewash');
    setBlock(hx+dx, by+H+2, hz+D-1, 'whitewash');
  }
  for (let dz = 1; dz < D-1; dz++) {
    setBlock(hx, by+H+2, hz+dz, 'whitewash');
    setBlock(hx+W-1, by+H+2, hz+dz, 'whitewash');
  }
}

// ── Cyclades Church (white body + blue dome + cross) ─────────
export function buildCycladesChurch(cx, by, cz) {
  const W = 6, D = 8, H = 5;

  // Foundation: marble steps
  for (let dx = -1; dx <= W; dx++)
    for (let dz = -1; dz <= D; dz++)
      setBlock(cx+dx, by-1, cz+dz, 'marble');

  // Walls: whitewash
  for (let y = 0; y < H; y++) {
    for (let dx = 0; dx < W; dx++) {
      setBlock(cx+dx, by+y, cz, 'whitewash');
      setBlock(cx+dx, by+y, cz+D-1, 'whitewash');
    }
    for (let dz = 1; dz < D-1; dz++) {
      setBlock(cx, by+y, cz+dz, 'whitewash');
      setBlock(cx+W-1, by+y, cz+dz, 'whitewash');
    }
  }

  // Arched entrance: remove door blocks, add blue arch
  setBlock(cx+2, by, cz, null);
  setBlock(cx+3, by, cz, null);
  setBlock(cx+2, by+1, cz, null);
  setBlock(cx+3, by+1, cz, null);
  setBlock(cx+2, by+2, cz, 'blue_dome'); // arch top
  setBlock(cx+3, by+2, cz, 'blue_dome');

  // Windows: blue arched
  setBlock(cx+1, by+2, cz, 'blue_window');
  setBlock(cx+4, by+2, cz, 'blue_window');
  setBlock(cx, by+2, cz+3, 'blue_window');
  setBlock(cx+W-1, by+2, cz+3, 'blue_window');
  setBlock(cx, by+2, cz+5, 'blue_window');
  setBlock(cx+W-1, by+2, cz+5, 'blue_window');

  // Flat roof: whitewash
  for (let dx = 0; dx < W; dx++)
    for (let dz = 0; dz < D; dz++)
      setBlock(cx+dx, by+H, cz+dz, 'whitewash');

  // Blue dome (hemisphere shape using layers)
  const domeBase = by + H + 1;
  const domeCX = cx + Math.floor(W/2) - 1, domeCZ = cz + Math.floor(D/2) - 1;
  // Layer 0: 3x3 base
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      setBlock(domeCX+dx, domeBase, domeCZ+dz, 'blue_dome');
  // Layer 1: 2x2
  for (let dx = 0; dx <= 1; dx++)
    for (let dz = 0; dz <= 1; dz++)
      setBlock(domeCX+dx, domeBase+1, domeCZ+dz, 'blue_dome');
  // Layer 2: single top
  setBlock(domeCX, domeBase+2, domeCZ, 'blue_dome');
  setBlock(domeCX+1, domeBase+2, domeCZ, 'blue_dome');
  setBlock(domeCX, domeBase+2, domeCZ+1, 'blue_dome');
  setBlock(domeCX+1, domeBase+2, domeCZ+1, 'blue_dome');
  // Apex
  setBlock(domeCX, domeBase+3, domeCZ, 'blue_dome');

  // White cross on top
  setBlock(domeCX, domeBase+4, domeCZ, 'whitewash');
  setBlock(domeCX, domeBase+5, domeCZ, 'whitewash');
  setBlock(domeCX-1, domeBase+5, domeCZ, 'whitewash');
  setBlock(domeCX+1, domeBase+5, domeCZ, 'whitewash');

  // Bell tower on the side
  const btX = cx + W, btZ = cz + 1;
  for (let y = 0; y < H + 3; y++) {
    setBlock(btX, by+y, btZ, 'whitewash');
    setBlock(btX+1, by+y, btZ, 'whitewash');
    setBlock(btX, by+y, btZ+1, 'whitewash');
    setBlock(btX+1, by+y, btZ+1, 'whitewash');
  }
  // Bell opening
  setBlock(btX, by+H+1, btZ, null);
  setBlock(btX+1, by+H+1, btZ, null);
  // Bell tower roof: blue dome cap
  setBlock(btX, by+H+3, btZ, 'blue_dome');
  setBlock(btX+1, by+H+3, btZ, 'blue_dome');
  setBlock(btX, by+H+3, btZ+1, 'blue_dome');
  setBlock(btX+1, by+H+3, btZ+1, 'blue_dome');
  setBlock(btX, by+H+4, btZ, 'blue_dome');
  // Bell tower cross
  setBlock(btX, by+H+5, btZ, 'whitewash');
  setBlock(btX-1, by+H+5, btZ, 'whitewash');
  setBlock(btX+1, by+H+5, btZ, 'whitewash');
}

// ── Cyclades Windmill ────────────────────────────────────────
export function buildCycladesWindmill(cx, by, cz) {
  const H = 9;
  // Cylindrical tower: whitewash, 3x3 footprint tapering to 2x2 at top
  for (let y = 0; y < H; y++) {
    const r = y < 4 ? 1 : 0; // wider base
    for (let dx = -r; dx <= 1+r; dx++)
      for (let dz = -r; dz <= 1+r; dz++) {
        const isEdge = dx===-r||dx===1+r||dz===-r||dz===1+r;
        if (isEdge) setBlock(cx+dx, by+y, cz+dz, 'whitewash');
      }
  }
  // Conical cap: terracotta
  for (let dx = 0; dx <= 1; dx++)
    for (let dz = 0; dz <= 1; dz++)
      setBlock(cx+dx, by+H, cz+dz, 'terracotta');
  setBlock(cx, by+H+1, cz, 'terracotta');

  // Door
  setBlock(cx, by+1, cz-1, 'blue_door');
  setBlock(cx, by+2, cz-1, 'blue_door');

  // Windows
  setBlock(cx+1, by+4, cz-1, 'blue_window');
  setBlock(cx-1, by+6, cz+1, 'blue_window');

  // Sail arms (4 directions, stored for animation)
  // Horizontal arm (X axis)
  for (let i = -4; i <= 4; i++) {
    if (i !== 0) setBlock(cx + i, by + H - 1, cz, 'wood');
  }
  // Vertical arm (Y axis)
  for (let i = -4; i <= 4; i++) {
    if (i !== 0) setBlock(cx, by + H - 1 + i, cz, 'wood');
  }
  // Sail fabric (leaves = green sail cloth)
  for (let i = 1; i <= 3; i++) {
    setBlock(cx + i, by + H - 1 + 1, cz, 'cloud'); // white sail
    setBlock(cx + i, by + H - 1 - 1, cz, 'cloud');
    setBlock(cx - i, by + H - 1 + 1, cz, 'cloud');
    setBlock(cx - i, by + H - 1 - 1, cz, 'cloud');
  }
}

// ── Cyclades Harbor ──────────────────────────────────────────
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

  // Small fishing boat (left side)
  const bx = cx - 5, bz = cz + 4;
  setBlock(bx, by, bz, 'wood');
  setBlock(bx+1, by, bz, 'wood');
  setBlock(bx+2, by, bz, 'wood');
  setBlock(bx, by+1, bz, 'wood');
  setBlock(bx+2, by+1, bz, 'wood');
  setBlock(bx+1, by+2, bz, 'wood'); // mast base
  setBlock(bx+1, by+3, bz, 'wood'); // mast
  setBlock(bx+1, by+4, bz, 'wood'); // mast top
  setBlock(bx, by+3, bz, 'cloud');  // sail
  setBlock(bx+2, by+3, bz, 'cloud');

  // Second boat (right side)
  const bx2 = cx + 4, bz2 = cz + 5;
  setBlock(bx2, by, bz2, 'wood');
  setBlock(bx2+1, by, bz2, 'wood');
  setBlock(bx2, by+1, bz2, 'wood');
  setBlock(bx2+1, by+1, bz2, 'wood');
  setBlock(bx2, by+2, bz2, 'blue_dome'); // blue hull accent
  setBlock(bx2+1, by+2, bz2, 'blue_dome');
}

// ── Village builder (legacy wrapper) ────────────────────────
function buildGameVillage(cx, baseY, cz) {
  buildCycladesVillage(cx, baseY, cz);
}

// ── Cyclades house (legacy wrapper) ─────────────────────────
function buildVillageHouse(hx, by, hz) {
  buildCycladesHouse(hx, by, hz);
}
