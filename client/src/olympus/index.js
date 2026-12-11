/**
 * Brings Olympus to life when a world with it loads: each god at the door of their
 * palace (Zeus at his hall), the mythological creatures roaming the city's ring street,
 * and the painted clouds it hides in.
 * Where everything stands comes from the same layout the generator built
 * (shared/world/olympus/), so the gods always find their palaces.
 */
import { OLYMPUS } from '../../../shared/config/olympus.mjs';
import { olympusLayout } from '../../../shared/world/olympus/index.mjs';
import { GOD_DEFS } from '../config/gods.js';
import { GOD_NPCS, GOD_MODEL, OPTIONAL_BONES } from '../config/god-npcs.js';
import { GOD_SKINS } from '../media/models/gods/skins.js';
import { hasBlock } from '../world/instanced-blocks.js';
import { spawnNpc, clearNpcs } from '../npcs/index.js';
import { scene } from '../render/scene.js';
import { tintWithSky } from '../render/sky.js';
import { createCloudBank } from '../media/visuals/index.js';
import { spawnCreature } from '../creatures/index.js';

/** A god as a character: name and colours from the god list, look and line from config. */
function godCharacter(id) {
  const god = GOD_DEFS.find((g) => g.id === id);
  const npc = GOD_NPCS[id];
  if (!god || !npc) return null;
  return {
    name: god.name, emoji: god.emoji, color: god.color, line: npc.line,
    model: GOD_MODEL, skin: GOD_SKINS[id],
    hide: OPTIONAL_BONES.filter((bone) => !npc.wear.includes(bone)),
  };
}

/** Spots along the city's ring street, away from the gate. */
function streetSpot(o, gateAngle, i, count) {
  const a = gateAngle + 0.5 + ((Math.PI * 2 - 1) * (i + Math.random() * 0.6)) / count;
  const r = (o.cityStreet[0] + o.cityStreet[1]) / 2;
  return { x: o.center[0] + Math.cos(a) * r, z: o.center[1] + Math.sin(a) * r };
}

/** True when this world was generated with Olympus (older saved worlds may not have it). */
const olympusStands = (spot) => hasBlock(Math.floor(spot.x), spot.y - 1, Math.floor(spot.z));

let banks = [];

/** Painted cloud layers round the island, lit by the sky like its own clouds. */
function hideInClouds(o) {
  banks = o.cloudBank.map((layer) => createCloudBank({ ...layer, center: [o.center[0], o.top, o.center[1]] }).group);
  for (const g of banks) { scene.add(g); tintWithSky(g); }
}

export function clearOlympus() {
  clearNpcs();
  for (const g of banks) { scene.remove(g); tintWithSky(g, false); }
  banks = [];
}

export function populateOlympus(o = OLYMPUS) {
  const layout = olympusLayout(o);
  if (!olympusStands(layout.gods[0])) return;
  hideInClouds(o);
  for (const g of layout.gods) {
    const def = godCharacter(g.god);
    if (def) spawnNpc(def, g);
  }
  const total = o.creatures.reduce((n, c) => n + c.count, 0);
  let i = 0;
  for (const { id, count } of o.creatures) {
    for (let k = 0; k < count; k++, i++) {
      spawnCreature(id, { ...streetSpot(o, layout.gateAngle, i, total), y: o.top + 1, home: 7 }, true);
    }
  }
}
