import * as THREE from 'three';
import { state } from '../core/state.js';
import { remotePlayers } from '../net/session.js';

// ── Online players HUD ─────────────────────────────────
export function updateOnlinePlayersHUD() {
  const el = document.getElementById('onlinePlayers');
  if (!el) return;
  let html = `<span style="color:#FFD700;font-weight:bold">מחוברים:</span><br>`;
  const myColor = state.currentUser ? userColorFromId(state.currentUser.id) : '#FFD700';
  html += `<span style="color:${myColor}">● ${state.currentUser?.username ?? ''} (אתה)</span><br>`;
  remotePlayers.forEach(rp => {
    html += `<span style="color:${rp.color}">● ${rp.username}</span><br>`;
  });
  el.innerHTML = html;
}

function userColorFromId(id) {
  const h = parseInt((id || '').replace(/-/g, '').slice(0, 6) || '0', 16) % 360;
  return `hsl(${h},70%,65%)`;
}
