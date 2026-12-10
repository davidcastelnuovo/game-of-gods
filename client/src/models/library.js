/**
 * Every Blockbench file the game ships, found once at build time.
 * Add a model or rig by dropping a file into media/models; no list to update.
 */
const geoFiles = import.meta.glob('../media/models/*/*.geo.json', { eager: true, import: 'default' });
const animFiles = import.meta.glob('../media/models/animations/*.animation.json', { eager: true, import: 'default' });

const fileKey = (path, ext) => path.split('/').slice(-2).join('/').replace(ext, '');

/** 'creatures/pig' → parsed geo.json */
const GEOMETRY = Object.fromEntries(Object.entries(geoFiles).map(([p, v]) => [fileKey(p, '.geo.json'), v]));
/** 'quadruped' → parsed animation.json */
const ANIMATIONS = Object.fromEntries(Object.entries(animFiles).map(([p, v]) => [p.split('/').pop().replace('.animation.json', ''), v]));

export function getGeometry(key) {
  const geo = GEOMETRY[key];
  if (!geo) throw new Error(`model not found: media/models/${key}.geo.json`);
  return geo;
}

export function getAnimationFile(rig) {
  const file = ANIMATIONS[rig];
  if (!file) throw new Error(`rig not found: media/models/animations/${rig}.animation.json`);
  return file;
}

export const modelKeys = () => Object.keys(GEOMETRY);
