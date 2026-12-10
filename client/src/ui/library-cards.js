import * as THREE from 'three';
import { state } from '../core/state.js';
import { SZ } from '../world/world-store.js';
import { hasBlock, setBlock } from '../world/instanced-blocks.js';
import { setInteractBlock } from '../world/interactive-blocks.js';
import { getBiome, terrainH } from '../world/terrain.js';
import { player } from '../player/player.js';
import { locked } from '../input/pointer-lock.js';
import { lastHit } from '../player/targeting.js';
import { placeStructure } from '../structures/structures.js';
import { spawnCreature } from '../creatures/creatures.js';
import { ARMOR_DEFS, TOOL_DEFS, WEAPON_DEFS, playerCostume } from '../player/costume.js';
import { selectLibItem, showInfo } from './library.js';
import { COSTUME_IMAGES, CREATURE_IMAGES } from '../media/image-sets.js';
import { GOG_COSTUME_DEFS, GOG_CREATURE_DEFS } from '../config/select-cards.js';
import { createGodBody } from '../player/body.js';
import { createFPHands, updateBodyWeapon, updateFPWeapon } from '../player/first-person.js';
import { triggerDirtySave } from '../world/persistence.js';

// ── Build GOG costume cards inside the library panel ──────
function buildLibGogCostumes() {
  const grid = document.getElementById('libGogCostumeGrid');
  if (!grid || grid.children.length > 0) return;
  GOG_COSTUME_DEFS.forEach(cd => {
    const card = document.createElement('div');
    card.className = 'libGogCard';
    card.title = cd.desc;
    const cImg = COSTUME_IMAGES[cd.id];
    card.innerHTML = cImg
      ? `<img src="${cImg}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0d0d08;display:block;">`
      : `<div class="libGogCardBg" style="background:${cd.bg}"></div>
         <div class="libGogCardDeco"><span>${cd.deco[0]}</span><span>${cd.deco[1]}</span></div>
         <div class="libGogCardChar">${cd.emoji}</div>
         <div class="libGogCardName">${cd.nameHeb}</div>`;
    card.addEventListener('click', () => {
      document.querySelectorAll('#libGogCostumeGrid .libGogCard').forEach(c => c.classList.remove('sel'));
      card.classList.add('sel');
      state.selectedGogCostume = cd;
      // Apply armor immediately
      if (cd.armorId) {
        const armorMatch = ARMOR_DEFS.find(a => a.id === cd.armorId);
        if (armorMatch) { playerCostume.armor = armorMatch.id; updateCostumeHUD(); }
      }
      showInfo(`${cd.emoji} ${cd.nameHeb} — ${cd.desc}`, '#ffd700', 2500);
      card.style.filter = 'brightness(1.7)';
      setTimeout(() => { card.style.filter = ''; }, 200);
    });
    grid.appendChild(card);
  });
}










// ── Build GOG creature cards inside the library panel ─────
function buildLibGogCreatures() {
  const grid = document.getElementById('libGogCreatureGrid');
  if (!grid || grid.children.length > 0) return;
  GOG_CREATURE_DEFS.forEach(crd => {
    const card = document.createElement('div');
    card.className = 'libGogCard';
    card.title = crd.desc;
    const crImg = CREATURE_IMAGES[crd.id];
    card.innerHTML = crImg
      ? `<img src="${crImg}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0d0d08;display:block;">`
      : `<div class="libGogCardBg" style="background:${crd.bg}"></div>
         <div class="libGogCardDeco"><span>${crd.deco[0]}</span><span>${crd.deco[1]}</span></div>
         <div class="libGogCardChar">${crd.emoji}</div>
         <div class="libGogCardName">${crd.nameHeb}</div>`;
    card.addEventListener('click', () => {
      document.querySelectorAll('#libGogCreatureGrid .libGogCard').forEach(c => c.classList.remove('sel'));
      card.classList.add('sel');
      card.style.filter = 'brightness(1.7)';
      setTimeout(() => { card.style.filter = ''; }, 200);
      selectLibItem('creature', crd.creatureId, crd.emoji, crd.nameHeb, card);
    });
    grid.appendChild(card);
  });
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
  const hudEl = document.getElementById('hud');
  if (state.currentWorld) {
    hudEl.textContent = `⚡ ${state.currentWorld.name}  ${parts.join(' ')}`;
  }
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

// Menu dropdown toggle
document.getElementById('menuToggleBtn').addEventListener('click', ()=>{
  document.getElementById('menuDropdown').classList.toggle('open');
});

// Game stats system
state.playerHP = 100;
state.playerMaxHP = 100;
state.playerBelievers = 0;
state.playerGold = 0;
state.playerDivinity = 0;

export function updateStatsHUD() {
  const hpPct = Math.max(0, Math.min(100, (state.playerHP / state.playerMaxHP) * 100));
  const hpBar = document.getElementById('hpBar');
  const hpVal = document.getElementById('hpVal');
  if (hpBar) hpBar.style.width = hpPct + '%';
  if (hpVal) hpVal.textContent = Math.round(state.playerHP);
  // Color HP bar based on health
  if (hpBar) {
    if (hpPct > 60) hpBar.style.background = 'linear-gradient(to right, #22cc22, #44ff44)';
    else if (hpPct > 30) hpBar.style.background = 'linear-gradient(to right, #ccaa00, #ffdd22)';
    else hpBar.style.background = 'linear-gradient(to right, #cc2222, #ff4444)';
  }
  const bv = document.getElementById('believersVal');
  if (bv) bv.textContent = state.playerBelievers;
  const gv = document.getElementById('goldVal');
  if (gv) gv.textContent = state.playerGold;
  const dv = document.getElementById('divinityVal');
  if (dv) dv.textContent = state.playerDivinity;
}

export function addGold(n) { state.playerGold += n; updateStatsHUD(); }
export function addBelievers(n) { state.playerBelievers += n; updateStatsHUD(); }
export function addDivinity(n) { state.playerDivinity += n; updateStatsHUD(); }
export function damagePlayer(n) {
  state.playerHP = Math.max(0, state.playerHP - n);
  updateStatsHUD();
  if (state.playerHP <= 0) showInfo('💀 נפלת! מתחיל מחדש...', '#ff2222', 3000);
}
function healPlayer(n) { state.playerHP = Math.min(state.playerMaxHP, state.playerHP + n); updateStatsHUD(); }

// Tabs — also lazy-build on tab switch
document.querySelectorAll('.lTab').forEach(tab => {
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.lTab').forEach(t=>t.classList.remove('sel'));
    tab.classList.add('sel');
    ['structs','interact','creatures','costumes','world'].forEach(id=>{
      document.getElementById('tab-'+id).style.display = id===tab.dataset.tab?'block':'none';
    });
    if (tab.dataset.tab === 'costumes')  buildLibGogCostumes();
    if (tab.dataset.tab === 'creatures') buildLibGogCreatures();
  });
});

// F key: place any library item (structure / creature / interact-block) at current look target
const _oldKeydown = window.onkeydown;
document.addEventListener('keydown', e => {
  if (e.code === 'KeyF' && state.placingItem && locked) {
    let px = Math.floor(player.pos.x), py = 0, pz = Math.floor(player.pos.z);
    if (lastHit) {
      const u = lastHit.object.userData;
      px = u.x; py = u.y + 1; pz = u.z;
    } else {
      for (let y = 20; y >= 0; y--) { if (hasBlock(px, y, pz)) { py = y + 1; break; } }
    }

    const { type, id } = state.placingItem;
    if (type === 'structure') {
      placeStructure(id, px, py, pz);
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
  btn.addEventListener('click', ()=>{
    const newSZ = parseInt(btn.dataset.size);
    if(newSZ === state.worldSZ) return;
    if(!confirm(`להרחיב את העולם ל-${newSZ}×${newSZ}? זה עלול לקחת כמה שניות.`)) return;

    document.querySelectorAll('.wBtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');

    // Generate new terrain for the expanded area
    expandWorld(state.worldSZ, newSZ);
    state.worldSZ = newSZ;
    showInfo(`🌍 עולם הורחב ל-${newSZ}×${newSZ}!`, '#56c936', 3000);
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
