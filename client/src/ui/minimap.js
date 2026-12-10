import * as THREE from 'three';
import { state } from '../core/state.js';
import { player } from '../player/player.js';
import { gmMonsters } from '../game-mode/monsters.js';

// ── Mini-Map ────────────────────────────────────────────────
const _mmSize = 130;
const _mmRadius = _mmSize / 2;
const _mmScale = _mmSize / 64; // 64 = world size

export function _updateMiniMap() {
  const canvas = document.getElementById('miniMapCanvas');
  if (!canvas || !state.gmState) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, _mmSize, _mmSize);

  // Background
  ctx.fillStyle = '#0a1a0a';
  ctx.beginPath();
  ctx.arc(_mmRadius, _mmRadius, _mmRadius, 0, Math.PI * 2);
  ctx.fill();

  const wSZ = state.worldSZ || 64;
  const scale = _mmSize / wSZ;

  // Village center
  if (state._villageData) {
    const vx = state._villageData.cx * scale;
    const vz = state._villageData.cz * scale;
    ctx.fillStyle = 'rgba(255,200,50,0.5)';
    ctx.beginPath();
    ctx.arc(vx, vz, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Village icon
    ctx.fillStyle = '#ffd700';
    ctx.font = '8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏘', vx, vz + 3);
  }

  // Monsters (red dots)
  ctx.fillStyle = '#ff3333';
  gmMonsters.forEach(m => {
    if (m.hp <= 0) return;
    const mx = m.mesh.position.x * scale;
    const mz = m.mesh.position.z * scale;
    ctx.beginPath();
    ctx.arc(mx, mz, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Player (white arrow)
  const px = player.pos.x * scale;
  const pz = player.pos.z * scale;
  ctx.save();
  ctx.translate(px, pz);
  ctx.rotate(player.yaw + Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(-3, 4);
  ctx.lineTo(0, 2);
  ctx.lineTo(3, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Circular clip mask border
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(_mmRadius, _mmRadius, _mmRadius - 1, 0, Math.PI * 2);
  ctx.stroke();
}
