import './mobile/pointer-lock-shim.js';
import { initTouchControls } from './mobile/touch-controls.js';
import { IS_ARTIFACT } from './config/target.js';
import { state } from './core/state.js';
import { renderer } from './render/renderer.js';
import { camera } from './render/scene.js';
import { SZ } from './world/world-store.js';
import { EYE, player } from './player/player.js';
import { K, toggleFly } from './input/keyboard.js';
import { animate } from './core/game-loop.js';
import { startEntry } from './ui/entry/flow.js';
import { hydrateIcons } from './ui/kit/icons.js';
import { setPhase } from './ui/kit/phase.js';
import './styles/index.css';
import './render/renderer.js';
import './render/scene.js';
import './render/lighting.js';
import './render/sky.js';
import './config/blocks.js';
import './media/textures/block-textures.js';
import './world/world-store.js';
import './world/instanced-blocks.js';
import './world/interactive-blocks.js';
import './world/terrain.js';
import './player/player.js';
import './input/keyboard.js';
import './input/wheel.js';
import './input/pointer-lock.js';
import './ui/block-picker.js';
import './player/targeting.js';
import './combat/arrows.js';
import './audio/sound.js';
import './structures/structures.js';
import './media/sprites/structure-sprites.js';
import { creatures, spawnCreature } from './creatures/index.js';
import { npcs } from './npcs/index.js';
import './config/gods.js';
import './gods/god-powers.js';
import './player/costume.js';
import './ui/library.js';
import './media/sprites/god-sprites.js';
import './media/image-sets.js';
import './config/select-cards.js';
import './ui/entry/god-select.js';
import './ui/library-cards.js';
import './render/culling.js';
import './world/water-flow.js';
import './render/animated-blocks.js';
import './render/world-wrap.js';
import './effects/splash.js';
import './core/game-loop.js';
import './net/session.js';
import './net/api.js';
import './net/remote-players.js';
import './player/body.js';
import './player/first-person.js';
import './ui/online-players.js';
import './net/websocket.js';
import './world/persistence.js';
import './game-mode/world-gen.js';
import './structures/cyclades.js';
import './game-mode/villagers.js';
import './game-mode/monsters.js';
import './game-mode/game-mode.js';
import './ui/end-screens.js';
import './gods/powers-vs-monsters.js';
import './ui/minimap.js';
import './game-mode/enter-game-mode.js';
import './core/enter-game.js';
import './gods/passives.js';
import './core/exit-game.js';
import './ui/entry/worlds.js';
import './ui/entry/login.js';
import './ui/game-menu.js';
import './core/utils.js';

if (IS_ARTIFACT) document.documentElement.classList.add('gog-artifact');

// ── INIT ──────────────────────────────────────────────
// Start the render loop immediately (shows sky while loading)
camera.position.set(SZ/2, 40 + EYE, SZ/2);
camera.rotation.order = 'YXZ';
requestAnimationFrame(animate);

// Interface: pixel icons, then the entry flow (title → god → in)
hydrateIcons();
setPhase('menu');
startEntry();

// ── גשר לבקרי המגע ולבדיקות (mobile/touch-controls.js) ──
window.GOG = {
  renderer,
  K,
  get player()      { return player; },
  get placingItem() { return state.placingItem; },
  releaseMouse()    { state.lmbDown = false; },
  toggleFly,
  creatures,
  npcs,
  spawnCreature,
};

initTouchControls(window.GOG);
