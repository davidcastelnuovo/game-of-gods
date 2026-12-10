/**
 * World constants shared by the generator (server + browser) and the renderer.
 */

/** Top water block row. The sea surface sits at SEA_LEVEL + SEA_SURFACE_OFFSET. */
export const SEA_LEVEL = 6;
export const SEA_SURFACE_OFFSET = 0.6;
/** World y of the calm sea surface (waves move around it, always below the next row). */
export const SEA_SURFACE = SEA_LEVEL + SEA_SURFACE_OFFSET;
/** Lowest generated row; nothing can fall below it in sea worlds. */
export const SEABED = 0;

/** World types whose open sea is implicit (the live sea, not water blocks). */
export const SEA_WORLD_TYPES = ['cyclades'];
export const isSeaWorld = (type) => SEA_WORLD_TYPES.includes(type);

/** Flight ceiling and top of the spawn scan. Must stay above the tallest generated peak
 *  (Paros reaches ~62) and inside the camera far plane (400) / sky radius (380). */
export const MAX_FLY_Y = 160;
