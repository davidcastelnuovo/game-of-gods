import { IS_ARTIFACT } from '../config/target.js';
import { state } from '../core/state.js';
import { setBlock } from '../world/instanced-blocks.js';
import { player } from '../player/player.js';
import { showInfo } from '../ui/info.js';
import { addRemotePlayer, removeRemotePlayer, updateRemotePlayer } from './remote-players.js';

// ── WebSocket ──────────────────────────────────────────
export function connectWS(worldId, inviteCode) {
  if (IS_ARTIFACT) return; // אין מולטיפלייר בגרסת ארטיפקט
  if (state.gameWs) { try { state.gameWs.close(); } catch {} }
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  const ws = new WebSocket(`${proto}://${location.host}/ws`);
  state.gameWs = ws;

  ws.onopen = () => {
    ws.send(JSON.stringify({
      type: 'join',
      token: state.currentUser.token,
      worldId,
      inviteCode: inviteCode || '',
    }));
  };

  ws.onmessage = evt => {
    let msg;
    try { msg = JSON.parse(evt.data); } catch { return; }

    if (msg.type === 'roomState') {
      msg.players.forEach(p => addRemotePlayer(p));

    } else if (msg.type === 'playerJoined') {
      addRemotePlayer(msg);
      showInfo(`👋 ${msg.username} הצטרף לעולם!`, '#FFD700', 3000);

    } else if (msg.type === 'playerMoved') {
      updateRemotePlayer(msg);

    } else if (msg.type === 'playerLeft') {
      removeRemotePlayer(msg.playerId);
      showInfo(`🚪 ${msg.username} עזב את העולם`, '#aaa', 2500);

    } else if (msg.type === 'blockSet') {
      // Remote block change — apply without echoing back
      state.wsFromRemote = true;
      setBlock(msg.x, msg.y, msg.z, msg.id || null);
      state.wsFromRemote = false;

    } else if (msg.type === 'error') {
      console.warn('[WS]', msg.message);
    }
  };

  ws.onclose = () => {
    if (state.currentWorld && state.currentUser) {
      setTimeout(() => connectWS(worldId, inviteCode), 3000);
    }
  };

  ws.onerror = err => console.error('[WS] error', err);
}

// ── WS senders ─────────────────────────────────────────
export function wsSendBlock(x, y, z, id) {
  if (state.wsFromRemote) return; // don't echo back
  if (!state.gameWs || state.gameWs.readyState !== WebSocket.OPEN) return;
  state.gameWs.send(JSON.stringify({ type: 'blockSet', x, y, z, id: id ?? null }));
}

export function wsBroadcastMove() {
  if (!state.gameWs || state.gameWs.readyState !== WebSocket.OPEN) return;
  const now = Date.now();
  if (now - state.lastMoveBroadcast < 100) return; // 10Hz
  state.lastMoveBroadcast = now;
  state.gameWs.send(JSON.stringify({
    type: 'move',
    pos: { x: player.pos.x, y: player.pos.y, z: player.pos.z },
    yaw: player.yaw,
    pitch: player.pitch,
  }));
}
