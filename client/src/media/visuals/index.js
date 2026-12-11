/**
 * media/visuals — Greek-island look for Game of GODS.
 * Plain factories with no game imports; render/ and config/ wire them in.
 */
export { RAMPS, SEA, SKY_KEYS, SUN, CLOUD, BOAT } from './palette.js';
export { STYLE } from './style.js';
export { BLOCK_LOOKS, hasBlockLook, createBlockTexture, createBlockMaterials, blockSwatchURL } from './textures/block-textures.js';
export { createSky } from './sky/create-sky.js';
export { createCloudBank } from './sky/clouds.js';
export { dayState } from './sky/day-cycle.js';
export { createSea } from './sea/ocean.js';
export { SEA_LEVEL, WAVES, waveHeight, waveSlope } from './sea/waves.js';
export { createBoat } from './models/boat.js';
export { animateBoat, floatOnWaves, billowSail, rowOars } from './animations/boat-anim.js';
export { createWake } from './animations/wake.js';
export { animateCharacter, poseFor, CHARACTER_POSES } from './animations/character-anim.js';
export { setScreenPixelation } from './post/pixelate.js';
