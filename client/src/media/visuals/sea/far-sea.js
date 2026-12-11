/**
 * Colour of the open sea far beyond the live sea mesh, shared by the sky dome
 * (below the horizon) and the sea's distance fade, so the two always meet.
 * Seen from high up (mountains, Olympus, flight) the edge of the sea mesh
 * disappears into the same colour instead of a pale plane.
 */
export const FAR_SEA_GLSL = `
vec3 farSea(vec3 dir, vec3 horizon, vec3 deep) {
  float light = clamp(dot(horizon, vec3(0.299, 0.587, 0.114)) * 1.3, 0.15, 1.0);  // follows the day cycle
  vec3 sea = mix(deep * light, horizon, 0.3);
  float haze = 1.0 - smoothstep(0.0, 0.18, -dir.y);   // thin haze hugging the horizon
  return mix(sea, horizon, haze);
}`;
