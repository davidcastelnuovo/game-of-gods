import * as THREE from 'three';
import { scene } from '../render/scene.js';
import { enableShadows } from '../world/instanced-blocks.js';
import { remotePlayers } from './session.js';
import { roundRect } from '../player/first-person.js';
import { updateOnlinePlayersHUD } from '../ui/online-players.js';

// ── Remote player mesh ─────────────────────────────────
function createRemotePlayerMesh(username, color) {
  const group = new THREE.Group();

  // Body
  const bodyMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(color) });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.6), bodyMat);
  body.position.y = 0.5;
  group.add(body);

  // Head
  const headMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(color).addScalar(0.15) });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), headMat);
  head.position.y = 1.4;
  group.add(head);

  // Name label sprite
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 48;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, 0, 0, 256, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Courier New';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(username.slice(0, 14), 128, 24);
  const tex = new THREE.CanvasTexture(canvas);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  label.scale.set(1.8, 0.35, 1);
  label.position.y = 2.1;
  group.add(label);

  group.visible = true;
  return group;
}

// ── Remote player lifecycle ────────────────────────────
export function addRemotePlayer({ playerId, username, color, pos }) {
  if (remotePlayers.has(playerId)) return;
  const group = createRemotePlayerMesh(username, color);
  group.position.set(pos.x, pos.y, pos.z);
  enableShadows(group, { cast: false });
  scene.add(group);
  remotePlayers.set(playerId, {
    group,
    targetPos: new THREE.Vector3(pos.x, pos.y, pos.z),
    targetYaw: 0,
    color,
    username,
  });
  updateOnlinePlayersHUD();
}

export function updateRemotePlayer({ playerId, pos, yaw }) {
  const rp = remotePlayers.get(playerId);
  if (!rp) return;
  rp.targetPos.set(pos.x, pos.y, pos.z);
  rp.targetYaw = yaw;
}

export function removeRemotePlayer(playerId) {
  const rp = remotePlayers.get(playerId);
  if (!rp) return;
  scene.remove(rp.group);
  remotePlayers.delete(playerId);
  updateOnlinePlayersHUD();
}

export function updateRemotePlayers() {
  remotePlayers.forEach(rp => {
    rp.group.position.lerp(rp.targetPos, 0.2);
    rp.group.rotation.y = rp.targetYaw;
  });
}
