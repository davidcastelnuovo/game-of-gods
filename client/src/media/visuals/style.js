/**
 * Look-and-feel knobs for media/visuals. One place to tune "how pixelated".
 */
export const STYLE = {
  /** Block texture resolution. 16 = classic voxel, 32 = realistic but still pixel. */
  textureSize: 32,
  /** Screen pixel size for the light pixelation pass (1 = off, 2 = subtle, 3 = chunky). */
  screenPixelScale: 2,
  /** Colour bands in the sea shader; fewer bands = more pixel-art. */
  seaColorSteps: 7,
  /** Sky dome radius; keep below the camera far plane (400). */
  skyRadius: 380,
  /** Sea plane size and vertex grid. */
  seaSize: 600,
  seaSegments: 160,
  /** Seconds for a full day. */
  dayLength: 240,
};
