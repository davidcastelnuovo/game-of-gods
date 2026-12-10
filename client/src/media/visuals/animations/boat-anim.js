/**
 * Boat motion: float on the shared wave field, roll and pitch with the slope,
 * billow the sail with the wind, and sweep the oars when rowing.
 */
import { waveHeight, waveSlope } from '../sea/waves.js';

const lerp = (a, b, k) => a + (b - a) * k;

/** Keep the boat on the water surface and tilted with the waves. */
export function floatOnWaves(boat, t, dt = 1 / 60) {
  const { x, z } = boat.position;
  const targetY = waveHeight(x, z, t) + (boat.userData.waterline ?? 0.3);
  const [sx, sz] = waveSlope(x, z, t);
  const yaw = boat.rotation.y;
  // Slope along the bow (pitch) and across the beam (roll), in the boat's frame.
  const along = sx * Math.cos(yaw) - sz * Math.sin(yaw);
  const across = sx * Math.sin(yaw) + sz * Math.cos(yaw);
  const k = Math.min(1, dt * 4);
  boat.position.y = lerp(boat.position.y, targetY, k);
  boat.rotation.z = lerp(boat.rotation.z, Math.atan(along) * 0.8, k);
  boat.rotation.x = lerp(boat.rotation.x, -Math.atan(across) * 0.8, k);
}

/** Billow the sail; `wind` 0..1. */
export function billowSail(boat, t, wind = 0.6) {
  const sail = boat.userData.parts?.sail;
  if (!sail) return;
  const pos = sail.geometry.attributes.position;
  const rest = sail.geometry.userData.rest;
  for (let i = 0; i < pos.count; i++) {
    const u = rest[i * 3], v = rest[i * 3 + 1];
    const belly = Math.sin(Math.min(1, u / 2.6) * Math.PI) * Math.sin(Math.min(1, v / 3) * Math.PI);
    pos.setZ(i, belly * wind * 0.55 + Math.sin(t * 6 + u * 2 + v) * 0.03 * wind);
  }
  pos.needsUpdate = true;
  sail.geometry.computeVertexNormals();
}

/** Sweep the oars. `stroke` 0 = resting, 1 = full rowing. */
export function rowOars(boat, t, stroke = 1) {
  const { oarL, oarR } = boat.userData.parts || {};
  const phase = t * 2.4;
  const sweep = Math.sin(phase) * 0.55 * stroke;
  const lift = (Math.cos(phase) * 0.5 + 0.5) * 0.35 * stroke - 0.25;
  if (oarL) { oarL.rotation.set(lift, Math.PI - sweep, 0); }
  if (oarR) { oarR.rotation.set(-lift, sweep, 0); }
}

/**
 * One call per frame for a boat. `speed` is forward speed in blocks/s (drives oars and wake).
 */
export function animateBoat(boat, t, dt, { speed = 0, wind = 0.6 } = {}) {
  floatOnWaves(boat, t, dt);
  billowSail(boat, t, wind);
  rowOars(boat, t, Math.min(1, Math.abs(speed) / 3));
}
