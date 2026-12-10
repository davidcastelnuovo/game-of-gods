import * as THREE from 'three';
import { state } from '../core/state.js';
import { renderer } from '../render/renderer.js';
import { camera, scene } from '../render/scene.js';
import { hasBlock, setBlock } from '../world/instanced-blocks.js';
import { PW, player } from '../player/player.js';
import { lastHit } from '../player/targeting.js';
import { playTone } from '../audio/sound.js';
import { spawnCreature } from '../creatures/creatures.js';
import { showInfo } from '../ui/library.js';
import { wsSendBlock } from '../net/websocket.js';
import { triggerDirtySave } from '../world/persistence.js';

// ── GOD DEFINITIONS ───────────────────────────────────
export const GOD_DEFS = [
  { id:'zeus',      emoji:'⚡',  name:'זאוס',      domain:'מלך האלים',
    color:'#F9A825', colorBg:'#fffde7', colorShadow:'#c17900',
    power:'טיסה x2 | R: ברק (מחיקת שורה)',
    speedMult:1.0, flyMult:2.0,
    keyR: () => {
      if (!lastHit) return;
      const {x,y,z}=lastHit.object.userData;
      for(let dx=-1;dx<=1;dx++){setBlock(x+dx,y,z,null);wsSendBlock(x+dx,y,z,null);}
      triggerDirtySave();
      playTone(120,0.4,'sawtooth');
      showInfo('⚡ ברק זאוס!','#FFD700',1500);
    }},
  { id:'hermes',    emoji:'🪽',  name:'הרמס',      domain:'שליח האלים',
    color:'#00B0FF', colorBg:'#e3f2fd', colorShadow:'#006db3',
    power:'ריצה x2 | R: טלפורטציה 15 בלוקים',
    speedMult:2.0, flyMult:1.0,
    keyR: () => {
      const fwd=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
      player.pos.addScaledVector(fwd,15);
      player.pos.x=Math.max(PW,Math.min(state.worldSZ-PW,player.pos.x));
      player.pos.z=Math.max(PW,Math.min(state.worldSZ-PW,player.pos.z));
      player.vel.set(0,0,0);
      playTone(660,0.2,'sine');
      showInfo('🪽 מהיר כרוח!','#00B0FF',1500);
    }},
  { id:'apollo',    emoji:'☀️',  name:'אפולו',     domain:'אל השמש',
    color:'#FF8F00', colorBg:'#fff8e1', colorShadow:'#c56000',
    power:'ראייה x2 | R: שנה שמיים',
    speedMult:1.0, flyMult:1.0, rayMult:2.0,
    keyR: () => {
      const skies=[{b:0x87CEEB,l:'☀️ יום!'},{b:0xFF8C42,l:'🌅 שקיעה!'},{b:0x1a1a4e,l:'🌙 לילה!'},{b:0xFFB3BA,l:'🌸 שחר!'}];
      state.apolloSkyIdx=(state.apolloSkyIdx+1)%skies.length;
      scene.background.setHex(skies[state.apolloSkyIdx].b);
      scene.fog.color.setHex(skies[state.apolloSkyIdx].b);
      showInfo(skies[state.apolloSkyIdx].l,'#FF8F00',1500);
    }},
  { id:'athena',    emoji:'🦉',  name:'אתנה',      domain:'אלת החכמה',
    color:'#8E24AA', colorBg:'#f3e5f5', colorShadow:'#6a0080',
    power:'טיסה x1.3 | R: טלפורטציה לבלוק',
    speedMult:1.0, flyMult:1.3,
    keyR: () => {
      if (!lastHit) return;
      const {x,y,z}=lastHit.object.userData;
      player.pos.set(x+0.5,y+2,z+0.5); player.vel.set(0,0,0);
      playTone(880,0.2,'sine');
      showInfo('🦉 טלפורטציה!','#CE93D8',1500);
    }},
  { id:'aphrodite', emoji:'🌹',  name:'אפרודיטה',  domain:'אלת האהבה',
    color:'#E91E8C', colorBg:'#fce4ec', colorShadow:'#b0003a',
    power:'יצורים עוקבים | R: הזמן חד קרן',
    speedMult:1.0, flyMult:1.0,
    keyR: () => { spawnCreature('unicorn'); showInfo('🌹 חד קרן מגיע!','#E91E8C',2000); }},
  { id:'poseidon',  emoji:'🔱',  name:'פוסידון',   domain:'אל הים',
    color:'#0097A7', colorBg:'#e0f7fa', colorShadow:'#006064',
    power:'שחייה חזקה | R: הזמן דולפין',
    speedMult:1.0, flyMult:1.0,
    keyR: () => { spawnCreature('dolphin'); showInfo('🔱 דולפין מגיע!','#00E5FF',2000); }},
  { id:'hephaestus',emoji:'🔨',  name:'הפסטוס',    domain:'אל האש',
    color:'#BF360C', colorBg:'#fbe9e7', colorShadow:'#870000',
    power:'פטיש מסה 3×3×3 | R: הנח לבה',
    speedMult:1.0, flyMult:1.0,
    keyR: () => {
      if (!lastHit) return;
      const {x,y,z}=lastHit.object.userData;
      setBlock(x,y,z,'lava'); wsSendBlock(x,y,z,'lava');
      triggerDirtySave();
      showInfo('🔥 לבה!','#FF5722',1500);
    }},
  { id:'ares',      emoji:'⚔️',  name:'ארס',       domain:'אל המלחמה',
    color:'#B71C1C', colorBg:'#ffebee', colorShadow:'#7f0000',
    power:'מהיר x1.5 | R: הרוס 3×3×3',
    speedMult:1.5, flyMult:1.5,
    keyR: () => {
      if (!lastHit) return;
      const {x,y,z}=lastHit.object.userData;
      for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++) for(let dz=-1;dz<=1;dz++){
        setBlock(x+dx,y+dy,z+dz,null); wsSendBlock(x+dx,y+dy,z+dz,null);
      }
      triggerDirtySave();
      playTone(100,0.4,'sawtooth');
      showInfo('⚔️ כוח ארס!','#EF5350',1500);
    }},
  { id:'artemis',   emoji:'🏹',  name:'ארטמיס',    domain:'אלת הציד',
    color:'#2E7D32', colorBg:'#e8f5e9', colorShadow:'#1b5e20',
    power:'ראייה x3 | R: זום',
    speedMult:1.0, flyMult:1.0, rayMult:3.0,
    keyR: () => {
      state.godZoomActive=!state.godZoomActive;
      camera.fov=state.godZoomActive?25:75; camera.updateProjectionMatrix();
      showInfo(state.godZoomActive?'🔭 זום פעיל!':'🏹 זום כבוי','#4CAF50',1500);
    }},
  { id:'demeter',   emoji:'🌾',  name:'דמטר',      domain:'אלת הצמיחה',
    color:'#558B2F', colorBg:'#f1f8e9', colorShadow:'#33691e',
    power:'R: שתל עץ בבלוק המסומן',
    speedMult:1.0, flyMult:1.0,
    keyR: () => {
      if (!lastHit) return;
      const {x,y,z}=lastHit.object.userData;
      for(let ty=y+1;ty<=y+4;ty++){setBlock(x,ty,z,'wood');wsSendBlock(x,ty,z,'wood');}
      for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++) for(let dy=y+2;dy<=y+6;dy++)
        if(!hasBlock(x+dx,dy,z+dz)){setBlock(x+dx,dy,z+dz,'leaves');wsSendBlock(x+dx,dy,z+dz,'leaves');}
      triggerDirtySave();
      playTone(440,0.3,'sine');
      showInfo('🌳 עץ נשתל!','#4CAF50',2000);
    }},
  { id:'dionysus',  emoji:'🍇',  name:'דיוניסוס',  domain:'אל היין',
    color:'#7B1FA2', colorBg:'#f3e5f5', colorShadow:'#4a0072',
    power:'ריצה+טיסה x1.2 | R: קשת צבעוני',
    speedMult:1.2, flyMult:1.2,
    keyR: () => {
      state.dionysusActive=!state.dionysusActive;
      if(!state.dionysusActive) renderer.domElement.style.filter='';
      showInfo(state.dionysusActive?'🍇 מצב קשת פעיל!':'🍇 מצב קשת כבוי','#CE93D8',1500);
    }},
  { id:'hades',     emoji:'💀',  name:'האדס',      domain:'מלך השאול',
    color:'#37474F', colorBg:'#eceff1', colorShadow:'#102027',
    power:'ראיית לילה | R: שנה ערפל',
    speedMult:1.0, flyMult:1.3,
    keyR: () => {
      // Toggle between clear horizon (default) and dense fog for Hades flavor
      const isClear = scene.fog.far > 500;
      scene.fog.near = isClear ? 60   : 9000;
      scene.fog.far  = isClear ? 120  : 10000;
      showInfo(isClear ? '💀 ערפל צפוף!' : '💀 ראיית לילה!','#78909C',1500);
    }},
];
