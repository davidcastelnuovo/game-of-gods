import { state } from '../core/state.js';
import { GOG_WEAPON_DEFS } from '../config/select-cards.js';
import { WEAPON_DEFS, playerCostume } from './costume.js';

// ── הנשק נגזר מהאל: אין מסך בחירת נשק ──
export const godWeapon = (godId) => GOG_WEAPON_DEFS.find(w => w.godId === godId) || null;

export function equipGodWeapon(godId) {
  const wd = godWeapon(godId);
  state.selectedGogWeapon = wd;
  if (!wd) return;
  playerCostume.weapon = (WEAPON_DEFS.find(w => w.id === wd.equip) || WEAPON_DEFS[0]).id;
  playerCostume._gogWeaponDamage = wd.damage;
}
