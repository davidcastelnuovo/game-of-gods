import { BELIEVER_MILESTONES } from '../config/hud.js';
import { state } from '../core/state.js';
import { SZ } from '../world/world-store.js';
import { hasBlock, setBlock } from '../world/instanced-blocks.js';
import { setInteractBlock } from '../world/interactive-blocks.js';
import { getBiome, terrainH } from '../world/terrain.js';
import { player } from '../player/player.js';
import { locked } from '../input/pointer-lock.js';
import { lastHit } from '../player/targeting.js';
import { placeStructure } from '../structures/structures.js';
import { facingRotation } from '../../../shared/world/blueprint.mjs';
import { spawnCreature } from '../creatures/index.js';
import { ARMOR_DEFS, TOOL_DEFS, WEAPON_DEFS, playerCostume } from '../player/costume.js';
import { selectLibItem } from './library.js';
import { showInfo } from './info.js';
import { COSTUME_IMAGES, CREATURE_IMAGES } from '../media/image-sets.js';
import { GOG_COSTUME_DEFS, GOG_CREATURE_DEFS } from '../config/select-cards.js';
import { createGodBody } from '../player/body.js';
import { createFPHands, updateBodyWeapon, updateFPWeapon } from '../player/first-person.js';
import { triggerDirtySave } from '../world/persistence.js';
import { createCard, selectCard } from './kit/card.js';
import { confirmDialog } from './kit/dialog.js';

// ── כרטיסי תלבושות ויצורים בספרייה: אותו כרטיס של בחירת האל (ui/kit/card.js) ──
function buildCardGrid(gridId, defs, images, onPick) {
  const grid = document.getElementById(gridId);
  if (!grid || grid.children.length > 0) return;
  defs.forEach(d => {
    const card = createCard({ img: images[d.id], name: d.nameHeb, emoji: d.emoji, bg: d.bg, title: d.desc });
    card.addEventListener('click', () => { selectCard(card); onPick(d, card); });
    grid.appendChild(card);
  });
}

function buildLibGogCostumes() {
  buildCardGrid('libGogCostumeGrid', GOG_COSTUME_DEFS, COSTUME_IMAGES, cd => {
    state.selectedGogCostume = cd;
    const armorMatch = cd.armorId && ARMOR_DEFS.find(a => a.id === cd.armorId);
    if (armorMatch) { playerCostume.armor = armorMatch.id; updateCostumeHUD(); }
    showInfo(`${cd.emoji} ${cd.nameHeb}: ${cd.desc}`, 'var(--c-gold-hi)', 2500);
  });
}

function buildLibGogCreatures() {
  buildCardGrid('libGogCreatureGrid', GOG_CREATURE_DEFS, CREATURE_IMAGES, (crd, card) =>
    selectLibItem('creature', crd.creatureId, crd.emoji, crd.nameHeb, card));
}

// Build costume grids
function buildCostumeGrid(defs, gridId, type) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  defs.forEach(d => {
    const btn = document.createElement('div');
    btn.className = 'costumeItem'; btn.id = `cos_${type}_${d.id}`;
    btn.innerHTML = `${d.e}<span>${d.n}</span>`;
    btn.addEventListener('click', () => {
      // Toggle selection
      const same = playerCostume[type] === d.id;
      playerCostume[type] = same ? null : d.id;
      document.querySelectorAll(`#${gridId} .costumeItem`).forEach(b => b.classList.remove('sel'));
      if (!same) btn.classList.add('sel');
      updateCostumeHUD();
      showInfo(same ? `${d.e} הוסר` : `${d.e} ${d.n} מאובזר!`, '#56c936', 1500);
    });
    grid.appendChild(btn);
  });
}
buildCostumeGrid(ARMOR_DEFS,  'armorGrid',  'armor');
buildCostumeGrid(WEAPON_DEFS, 'weaponGrid', 'weapon');
buildCostumeGrid(TOOL_DEFS,   'toolGrid',   'tool');

export function updateCostumeHUD() {
  const armor  = ARMOR_DEFS.find(d => d.id === playerCostume.armor);
  const weapon = WEAPON_DEFS.find(d => d.id === playerCostume.weapon);
  const tool   = TOOL_DEFS.find(d => d.id === playerCostume.tool);
  const parts  = [];
  if (armor)  parts.push(armor.e);
  if (weapon) parts.push(weapon.e);
  if (tool)   parts.push(tool.e);
  updateFPWeapon();    // נשק על ידי המצלמה (מבט ראשון)
  updateBodyWeapon();  // נשק על גוף הדמות (מבט שלישי)
  // Rebuild body to reflect armor/costume visually
  if (state.selectedGod) {
    const wasVisible = state.playerBody ? state.playerBody.visible : false;
    createGodBody(state.selectedGod);
    createFPHands(state.selectedGod);
    if (state.playerBody) state.playerBody.visible = wasVisible;
    updateBodyWeapon();
    updateFPWeapon();  // re-attach FP weapon after hands rebuild
  }
}

// Old overlay functions removed — armor is now built directly into createGodBody()

// Old creature grid removed — only GOG mythological creatures remain

// Library button — build GOG cards lazily on first open
document.getElementById('libBtn').addEventListener('click', ()=>{
  if(locked) document.exitPointerLock();
  const panel = document.getElementById('libPanel');
  panel.classList.toggle('open');
  if (panel.classList.contains('open')) {
    buildLibGogCostumes();
    buildLibGogCreatures();
  }
});

// Close button inside lib panel
document.getElementById('libCloseBtn').addEventListener('click', ()=>{
  document.getElementById('libPanel').classList.remove('open');
});

// Game stats system
state.playerHP = 100;
state.playerMaxHP = 100;
state.playerBelievers = 0;
state.playerGold = 0;
state.playerDivinity = 0;

export function updateStatsHUD() {
  // מאמינים: מספר + בר עד היעד הבא (config/hud.js)
  const n = state.playerBelievers;
  const next = BELIEVER_MILESTONES.find(m => m > n) ?? n;
  const prev = [...BELIEVER_MILESTONES].reverse().find(m => m <= n) ?? 0;
  const pct = next > prev ? ((n - prev) / (next - prev)) * 100 : 100;
  document.getElementById('believersVal').textContent = n;
  document.getElementById('believersFill').style.setProperty('--p', pct / 100);
  // חיים: קו דק שמופיע רק כשהשחקן פגוע
  const hp = Math.max(0, Math.min(1, state.playerHP / state.playerMaxHP));
  document.getElementById('lifeLine').classList.toggle('hurt', hp < 1);
  document.getElementById('lifeFill').style.setProperty('--p', hp);
}

export function addGold(n) { state.playerGold += n; updateStatsHUD(); }
export function addBelievers(n) { state.playerBelievers += n; updateStatsHUD(); }
export function addDivinity(n) { state.playerDivinity += n; updateStatsHUD(); }
export function damagePlayer(n) {
  state.playerHP = Math.max(0, state.playerHP - n);
  updateStatsHUD();
  if (state.playerHP <= 0) showInfo('💀 נפלת! מתחיל מחדש...', '#ff2222', 3000);
}

// Tabs — also lazy-build on tab switch
document.querySelectorAll('.lTab').forEach(tab => {
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.lTab').forEach(t=>t.classList.remove('sel'));
    tab.classList.add('sel');
    ['blocks','structs','interact','creatures','costumes','world'].forEach(id=>{
      document.getElementById('tab-'+id).hidden = id !== tab.dataset.tab;
    });
    if (tab.dataset.tab === 'costumes')  buildLibGogCostumes();
    if (tab.dataset.tab === 'creatures') buildLibGogCreatures();
  });
});

document.addEventListener('keydown', e => {
  if (e.code === 'KeyF' && state.placingItem && locked) {
    let px = Math.floor(player.pos.x), py = 0, pz = Math.floor(player.pos.z);
    if (lastHit) {
      const u = lastHit.object.userData;
      px = u.x; py = u.y + 1; pz = u.z;
    } else {
      for (let y = Math.floor(player.pos.y); y >= 0; y--) { if (hasBlock(px, y, pz)) { py = y + 1; break; } }
    }

    const { type, id } = state.placingItem;
    if (type === 'structure') {
      // Front faces back toward the player (camera forward = (-sin yaw, -cos yaw)).
      placeStructure(id, px, py, pz, facingRotation(Math.sin(player.yaw), Math.cos(player.yaw)));
    } else if (type === 'creature') {
      spawnCreature(id, { x: px + 0.5, y: py, z: pz + 0.5 });
    } else if (type === 'interact') {
      const orientX = Math.abs(Math.sin(player.yaw)) > Math.abs(Math.cos(player.yaw));
      setInteractBlock(px, py, pz, id, { orientX });
      triggerDirtySave();
    }
    // Do NOT clearLibPlacing() — selection persists so the user can keep placing
    // the same item until they explicitly pick something else
  }
});

// World size buttons
state.worldSZ = SZ; // track current world size (matches SZ initially)

document.querySelectorAll('.wBtn').forEach(btn => {
  btn.addEventListener('click', async ()=>{
    const newSZ = parseInt(btn.dataset.size);
    if(newSZ === state.worldSZ) return;
    if(!await confirmDialog(`להרחיב את העולם ל-${newSZ}×${newSZ}? זה עלול לקחת כמה שניות.`, { ok: 'הרחב' })) return;

    document.querySelectorAll('.wBtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');

    // Generate new terrain for the expanded area
    expandWorld(state.worldSZ, newSZ);
    state.worldSZ = newSZ;
    showInfo(`העולם הורחב ל-${newSZ}×${newSZ}`, 'var(--c-olive)', 3000);
    document.getElementById('libPanel').classList.remove('open');
  });
});

function expandWorld(oldSZ, newSZ) {
  for(let x=0;x<newSZ;x++){
    for(let z=0;z<newSZ;z++){
      if(x<oldSZ&&z<oldSZ) continue;
      const top   = terrainH(x,z);
      const biome = getBiome(x,z);
      if (biome === 'mountain') {
        setBlock(x,top,z, top>=28 ? 'snow':'stone');
        setBlock(x,top-1,z,'stone'); setBlock(x,top-2,z,'stone');
      } else if (biome === 'desert') {
        setBlock(x,top,z,'sand'); setBlock(x,top-1,z,'sand'); setBlock(x,top-2,z,'sand');
      } else {
        setBlock(x,top,z,'grass'); setBlock(x,top-1,z,'dirt'); setBlock(x,top-2,z,'dirt');
      }
      for(let y=top-3;y>=0;y--) setBlock(x,y,z,'stone');
      if(top<=5) for(let wl=top+1;wl<=5;wl++) setBlock(x,wl,z,'water');
      if(top>4){
        if(Math.random()<.025) setBlock(x,1+Math.floor(Math.random()*(top-3)),z,'gold');
        if(Math.random()<.015) setBlock(x,1+Math.floor(Math.random()*(top-3)),z,'diamond');
      }
      const tc = biome==='jungle' ? 0.05 : biome==='plains' ? 0.02 : 0;
      if(Math.random()<tc && top>3){
        const th = biome==='jungle' ? 5+Math.floor(Math.random()*3) : 3+Math.floor(Math.random()*2);
        for(let ty=top+1;ty<=top+th;ty++) setBlock(x,ty,z,'wood');
        const lr = biome==='jungle' ? 3:2;
        for(let dx=-lr;dx<=lr;dx++) for(let dz2=-lr;dz2<=lr;dz2++)
          for(let dy=top+Math.ceil(th*0.5);dy<=top+th+2;dy++)
            if(!hasBlock(x+dx,dy,z+dz2)) setBlock(x+dx,dy,z+dz2,'leaves');
      }
    }
  }
}
