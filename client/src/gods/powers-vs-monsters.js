import * as THREE from 'three';
import { state } from '../core/state.js';
import { camera, scene } from '../render/scene.js';
import { player } from '../player/player.js';
import { playTone } from '../audio/sound.js';
import { showInfo } from '../ui/info.js';
import { updateStatsHUD } from '../ui/library-cards.js';
import { gmMonsters } from '../game-mode/monsters.js';

// ── God R-power vs GM monsters ──────────────────────────────
// Each god has a unique area-of-effect or targeted attack
export function _godRPowerVsMonsters() {
  if (!state.selectedGod || !gmMonsters || state.currentGameMode !== 'game') return;
  const px = player.pos.x, py = player.pos.y, pz = player.pos.z;

  const godId = state.selectedGod.id;
  let affected = 0;

  if (godId === 'zeus') {
    // Lightning bolt — damages all monsters in radius 12
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 12) {
        m.hp -= 40;
        _flashMonster(m, 0xffff00);
        affected++;
      }
    });
    showInfo('⚡ ברק של זאוס! פגע ב-' + affected + ' מפלצות', '#FFD700', 2000);
    playTone(120, 0.4, 'sawtooth');
  } else if (godId === 'poseidon') {
    // Tidal wave — pushes all monsters back and damages
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      const dist = Math.sqrt(dx*dx + dz*dz);
      if (dist < 15) {
        m.hp -= 25;
        // Push back
        const nx = dx/dist, nz = dz/dist;
        m.group.position.x += nx * 5;
        m.group.position.z += nz * 5;
        _flashMonster(m, 0x0088ff);
        affected++;
      }
    });
    showInfo('🌊 גל ענק של פוסידון! דחף ' + affected + ' מפלצות', '#00BFFF', 2000);
    playTone(80, 0.5, 'sine');
  } else if (godId === 'ares') {
    // Berserker rage — massive damage to nearest 3 monsters
    const sorted = gmMonsters.filter(m => m.hp > 0).map(m => {
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      return { m, dist: Math.sqrt(dx*dx + dz*dz) };
    }).sort((a,b) => a.dist - b.dist).slice(0, 3);
    sorted.forEach(({m}) => { m.hp -= 60; _flashMonster(m, 0xff2200); affected++; });
    showInfo('⚔️ זעם ארס! מחק ' + affected + ' מפלצות קרובות', '#FF4444', 2000);
    playTone(150, 0.4, 'sawtooth');
  } else if (godId === 'apollo') {
    // Sun burst — damages all in radius 10, heals player slightly
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 10) {
        m.hp -= 30;
        _flashMonster(m, 0xffee00);
        affected++;
      }
    });
    state.playerHP = Math.min(state.playerMaxHP, state.playerHP + 20);
    updateStatsHUD();
    showInfo('☀️ פרץ שמש של אפולו! ריפא אותך וחרך ' + affected + ' מפלצות', '#FFC107', 2000);
    playTone(880, 0.3, 'sine');
  } else if (godId === 'athena') {
    // Wisdom shield — stuns all nearby monsters for 3 seconds
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 14) {
        m.stunned = (m.stunned || 0) + 3;
        _flashMonster(m, 0xaaaaff);
        affected++;
      }
    });
    showInfo('🦉 חוכמת אתנה! שיתקה ' + affected + ' מפלצות', '#7986CB', 2000);
    playTone(660, 0.3, 'sine');
  } else if (godId === 'artemis') {
    // Arrow volley — snipes 5 farthest monsters
    const sorted = gmMonsters.filter(m => m.hp > 0).map(m => {
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      return { m, dist: Math.sqrt(dx*dx + dz*dz) };
    }).sort((a,b) => b.dist - a.dist).slice(0, 5);
    sorted.forEach(({m}) => { m.hp -= 35; _flashMonster(m, 0x88ff44); affected++; });
    showInfo('🏹 מטח חיצים של ארטמיס! פגע ב-' + affected + ' מפלצות', '#8BC34A', 2000);
    playTone(440, 0.2, 'square');
  } else if (godId === 'hephaestus') {
    // Volcanic eruption — massive damage in small radius
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 8) {
        m.hp -= 80;
        _flashMonster(m, 0xff6600);
        affected++;
      }
    });
    showInfo('🔥 התפרצות הפסטוס! שרף ' + affected + ' מפלצות בטווח קרוב', '#FF5722', 2000);
    playTone(100, 0.5, 'sawtooth');
  } else if (godId === 'aphrodite') {
    // Charm — converts nearby monsters to fight for you briefly
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 10) {
        m.charmed = (m.charmed || 0) + 5;
        _flashMonster(m, 0xff88cc);
        affected++;
      }
    });
    showInfo('💕 קסם אפרודיטה! קסמה ל-' + affected + ' מפלצות', '#F48FB1', 2000);
    playTone(660, 0.3, 'sine');
  } else if (godId === 'hermes') {
    // Speed dash — teleport forward and stun nearest monster
    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    player.pos.x += fwd.x * 10;
    player.pos.z += fwd.z * 10;
    camera.position.copy(player.pos).add(new THREE.Vector3(0, 1.65, 0));
    // Stun nearest
    let nearest = null, nearDist = Infinity;
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - player.pos.x, dz = m.group.position.z - player.pos.z;
      const d = Math.sqrt(dx*dx + dz*dz);
      if (d < nearDist) { nearDist = d; nearest = m; }
    });
    if (nearest && nearDist < 6) { nearest.stunned = (nearest.stunned || 0) + 2; _flashMonster(nearest, 0xffffff); affected = 1; }
    showInfo('💨 מהירות הרמס! קפץ קדימה' + (affected ? ' ושיתק מפלצת' : ''), '#80DEEA', 2000);
    playTone(880, 0.15, 'sine');
  } else if (godId === 'demeter') {
    // Nature's wrath — roots all monsters in radius 12
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 12) {
        m.stunned = (m.stunned || 0) + 4;
        m.hp -= 15;
        _flashMonster(m, 0x66bb6a);
        affected++;
      }
    });
    showInfo('🌿 זעם דמטר! שורשים כלאו ' + affected + ' מפלצות', '#4CAF50', 2000);
    playTone(330, 0.3, 'sine');
  } else if (godId === 'dionysus') {
    // Madness — all monsters attack each other for 4 seconds
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      m.berserk = (m.berserk || 0) + 4;
      _flashMonster(m, 0xce93d8);
      affected++;
    });
    showInfo('🍇 שיגעון דיוניסוס! ' + affected + ' מפלצות תוקפות אחת את השנייה', '#CE93D8', 2000);
    playTone(220, 0.3, 'triangle');
  } else if (godId === 'hades') {
    // Soul drain — kills all monsters below 30% HP, damages others
    gmMonsters.forEach(m => {
      if (m.hp <= 0) return;
      const dx = m.group.position.x - px, dz = m.group.position.z - pz;
      if (Math.sqrt(dx*dx + dz*dz) < 16) {
        if (m.hp < m.maxHp * 0.3) {
          m.hp = 0; // instant kill
        } else {
          m.hp -= 20;
        }
        _flashMonster(m, 0x78909c);
        affected++;
      }
    });
    showInfo('💀 גזירת האדס! קצר נשמות ב-' + affected + ' מפלצות', '#78909C', 2000);
    playTone(60, 0.5, 'sawtooth');
  }

  // Clean up dead monsters
  gmMonsters.forEach(m => {
    if (m.hp <= 0 && !m._dying) {
      m._dying = true;
      scene.remove(m.mesh);
      state.gmState.totalKills++;
      state.gmState.believers = (state.gmState.believers || 0) + (m.def?.reward || 1);
      state.playerBelievers += (m.def?.reward || 1);
      updateStatsHUD();
    }
  });
}

function _flashMonster(m, hexColor) {
  if (!m.mesh) return;
  const origColor = m.mesh.material?.color?.getHex?.() ?? 0xffffff;
  if (m.mesh.material) m.mesh.material.color.setHex(hexColor);
  setTimeout(() => {
    if (m.mesh?.material) m.mesh.material.color.setHex(origColor);
  }, 250);
}
