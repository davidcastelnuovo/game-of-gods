import * as THREE from 'three';
import { state } from '../core/state.js';
import { player } from '../player/player.js';
import { playTone } from '../audio/sound.js';
import { showInfo } from '../ui/library.js';
import { damagePlayer } from '../ui/library-cards.js';
import { killVillager, updateVillagers, villagers } from './villagers.js';
import { _spawnAcidSpit, _updateAcidProjectiles, gmMonsters, spawnGMMonster } from './monsters.js';
import { _showGameOverScreen, _showStageAnnouncement, _showVictoryScreen } from '../ui/end-screens.js';

// ── Game mode state & logic ──────────────────────────────────
export const GM_STAGES = [
  {
    name: 'הגן על הכפר',
    waves: [
      { enemies: [{type:'chimera', count:3}], delay: 5 },
      { enemies: [{type:'cerberus', count:4}], delay: 30 },
      { enemies: [{type:'minotaur', count:3}, {type:'chimera', count:2}], delay: 60 },
      { enemies: [{type:'cyclops', count:2}, {type:'cerberus', count:3}], delay: 90 },
      { enemies: [{type:'dragon', count:2}, {type:'minotaur', count:3}], delay: 120 },
    ],
    reward: { believers: 20, power: 30 }
  },
  {
    name: 'מתקפת הטיטאנים',
    waves: [
      { enemies: [{type:'cyclops', count:4}], delay: 5 },
      { enemies: [{type:'cyclops2', count:3}, {type:'hydra', count:2}], delay: 40 },
      { enemies: [{type:'dragon', count:3}, {type:'chimera', count:3}], delay: 80 },
      { enemies: [{type:'cyclops2', count:3}, {type:'dragon', count:2}, {type:'minotaur', count:3}], delay: 120 },
    ],
    reward: { believers: 40, power: 50 }
  },
  {
    name: 'חורבן האולימפוס',
    waves: [
      { enemies: [{type:'dragon', count:4}, {type:'hydra', count:3}], delay: 5 },
      { enemies: [{type:'cyclops2', count:4}, {type:'chimera', count:4}], delay: 50 },
      { enemies: [{type:'dragon', count:5}, {type:'cyclops2', count:3}, {type:'minotaur', count:4}], delay: 100 },
    ],
    reward: { believers: 60, power: 80 }
  }
];

export function initGameModeState() {
  return {
    power: 100,
    maxPower: 100,
    believers: 0,
    stage: 0,
    wave: 0,
    waveTimer: 0,
    waveActive: false,
    waveSpawned: false,
    stageComplete: false,
    gameOver: false,
    gameWon: false,
    monsterAttackInterval: 2.5,
    totalKills: 0,
    startTime: Date.now(),   // for elapsed time tracking
  };
}

export function updateGameModeHUD() {
  if (!state.gmState) return;
  const pf = document.getElementById('gmPowerFill');
  const pv = document.getElementById('gmPowerVal');
  const bv = document.getElementById('gmBelieversVal');
  const st = document.getElementById('gmStageText');
  const wt = document.getElementById('gmWaveText');
  const ec = document.getElementById('gmEnemyCount');
  const vc = document.getElementById('gmVillagerVal');

  if (pf) pf.style.width = Math.max(0, (state.gmState.power / state.gmState.maxPower) * 100) + '%';
  if (pv) pv.textContent = Math.round(state.gmState.power);
  if (bv) bv.textContent = state.gmState.believers;
  if (st) {
    const stage = GM_STAGES[state.gmState.stage];
    st.textContent = stage ? `שלב ${state.gmState.stage+1} — ${stage.name}` : 'ניצחון!';
  }
  if (wt) {
    const stage = GM_STAGES[state.gmState.stage];
    const totalWaves = stage ? stage.waves.length : 0;
    wt.textContent = `גל ${Math.min(state.gmState.wave+1, totalWaves)}/${totalWaves}`;
  }
  if (ec) ec.textContent = '👹 ' + gmMonsters.filter(m => m.hp > 0).length;
  if (vc) vc.textContent = villagers.filter(v => v.alive).length;

  // Power bar color
  if (pf) {
    const pct = state.gmState.power / state.gmState.maxPower;
    if (pct > 0.5) pf.style.background = 'linear-gradient(to right, #ff8800, #ffd700)';
    else if (pct > 0.25) pf.style.background = 'linear-gradient(to right, #ff6600, #ff9900)';
    else pf.style.background = 'linear-gradient(to right, #cc2222, #ff4444)';
  }
}

export function updateGameMode(dt) {
  if (!state.gmState || state.gmState.gameOver || state.gmState.gameWon) return;

  const stage = GM_STAGES[state.gmState.stage];
  if (!stage) { // All stages complete
    state.gmState.gameWon = true;
    _showVictoryScreen();
    return;
  }

  updateVillagers(dt);

  // ── Wave timer ──
  state.gmState.waveTimer += dt;
  const currentWave = stage.waves[state.gmState.wave];
  if (currentWave && !state.gmState.waveSpawned && state.gmState.waveTimer >= currentWave.delay) {
    // Spawn wave
    state.gmState.waveSpawned = true;
    state.gmState.waveActive = true;
    const mid = state.worldSZ / 2;
    showInfo(`⚠️ גל ${state.gmState.wave+1} מתקרב!`, '#ff4444', 3000);
    playTone(200, 0.5, 'sawtooth');

    currentWave.enemies.forEach(eg => {
      for (let i = 0; i < eg.count; i++) {
        // Spawn from edges
        const side = Math.floor(Math.random() * 4);
        let sx, sz;
        if (side === 0) { sx = 2 + Math.random()*5; sz = Math.random() * state.worldSZ; }
        else if (side === 1) { sx = state.worldSZ - 7 + Math.random()*5; sz = Math.random() * state.worldSZ; }
        else if (side === 2) { sx = Math.random() * state.worldSZ; sz = 2 + Math.random()*5; }
        else { sx = Math.random() * state.worldSZ; sz = state.worldSZ - 7 + Math.random()*5; }
        spawnGMMonster(eg.type, sx, sz);
      }
    });
  }

  // ── Monster AI: move toward village, chase villagers, attack ──
  const mid = state.worldSZ / 2;
  gmMonsters.forEach(m => {
    if (m.hp <= 0) return;
    const mx = m.group.position.x, mz = m.group.position.z;

    // Tick status effects
    if (m.stunned  > 0) { m.stunned  = Math.max(0, m.stunned  - dt); return; } // skip AI while stunned
    if (m.charmed  > 0) { m.charmed  = Math.max(0, m.charmed  - dt); return; } // charmed: skip AI (friendly)
    if (m.berserk  > 0) {
      m.berserk = Math.max(0, m.berserk - dt);
      // Berserk: attack nearest other monster
      let nearM = null, nearMD = Infinity;
      gmMonsters.forEach(m2 => {
        if (m2 === m || m2.hp <= 0) return;
        const d2 = Math.sqrt((m2.group.position.x-mx)**2 + (m2.group.position.z-mz)**2);
        if (d2 < nearMD) { nearMD = d2; nearM = m2; }
      });
      if (nearM && nearMD < 3) { nearM.hp -= 5; }
      return;
    }

    // Find nearest alive villager
    let closestV = null, closestVD = Infinity;
    villagers.forEach(v => {
      if (!v.alive) return;
      const vd = Math.sqrt((v.group.position.x - mx)**2 + (v.group.position.z - mz)**2);
      if (vd < closestVD) { closestVD = vd; closestV = v; }
    });

    // Decide target: chase nearest villager if close, otherwise march to village center
    let targetX = mid, targetZ = mid;
    if (closestV && closestVD < 15) {
      // Chase the villager!
      targetX = closestV.group.position.x;
      targetZ = closestV.group.position.z;
      m._gmTargetVillager = closestV;
    } else {
      m._gmTargetVillager = null;
    }

    const dx = targetX - mx, dz = targetZ - mz;
    const d = Math.sqrt(dx*dx + dz*dz);
    if (d > 1.5) {
      const speed = closestV && closestVD < 15 ? 3.0 : 2.0; // faster when chasing
      m.vx = (dx / d) * speed;
      m.vz = (dz / d) * speed;
      m.state = 'wander';
      m.stateTimer = 1;
    }

    // ── Hydra acid spit ──
    if (m.def && m.def.id === 'hydra') {
      m._gmSpitTimer = (m._gmSpitTimer || 0) + dt;
      if (m._gmSpitTimer >= 3.0 && closestV && closestVD < 18) {
        m._gmSpitTimer = 0;
        _spawnAcidSpit(mx, m.group.position.y + 2, mz,
                       closestV.group.position.x, closestV.group.position.y + 0.5,
                       closestV.group.position.z);
      }
    }

    // ── Melee attacks ──
    m._gmAttackTimer = (m._gmAttackTimer || 0) + dt;
    if (m._gmAttackTimer >= state.gmState.monsterAttackInterval) {
      // Attack villager in melee range
      if (closestV && closestVD < 2.5) {
        m._gmAttackTimer = 0;
        _monsterHitVillager(closestV, m);
      }
      // Attack player if nearby
      const playerDist = Math.sqrt((player.pos.x - mx)**2 + (player.pos.z - mz)**2);
      if (playerDist < 3.5) {
        m._gmAttackTimer = 0;
        const dmg = 5 + Math.floor(Math.random() * 5);
        damagePlayer(dmg);
        state.gmState.power -= 2;
      }
    }
  });

  // ── Update acid projectiles ──
  _updateAcidProjectiles(dt);

  // ── Clean up dead monsters + believer rewards ──
  for (let i = gmMonsters.length - 1; i >= 0; i--) {
    const m = gmMonsters[i];
    if (m.hp <= 0) {
      state.gmState.totalKills++;
      // Reward: more believers if monster was threatening villagers
      const nearVillager = m._gmTargetVillager && m._gmTargetVillager.alive;
      const baseReward = nearVillager ? 5 : 2;
      state.gmState.believers += baseReward;
      state.gmState.power = Math.min(state.gmState.maxPower, state.gmState.power + 3);
      // Mark nearby villagers as "saved"
      if (nearVillager) {
        const tv = m._gmTargetVillager;
        tv.savedByGod = true;
        tv.gratitudeTimer = 2.0;
        showInfo(`🙏 כפרי ניצל! +${baseReward} מאמינים`, '#44ff44', 2000);
      }
      gmMonsters.splice(i, 1);
    }
  }

  // ── Check wave completion ──
  if (state.gmState.waveSpawned && gmMonsters.filter(m => m.hp > 0).length === 0) {
    state.gmState.waveSpawned = false;
    state.gmState.waveActive = false;
    state.gmState.wave++;

    // Bonus believers for surviving villagers
    const aliveV = villagers.filter(v => v.alive).length;
    if (aliveV > 0) {
      const bonus = aliveV * 2;
      state.gmState.believers += bonus;
      showInfo(`🏘️ +${bonus} מאמינים מ-${aliveV} כפריים שנשארו בחיים!`, '#88cc66', 3000);
    }

    if (state.gmState.wave >= stage.waves.length) {
      state.gmState.believers += stage.reward.believers;
      state.gmState.power = Math.min(state.gmState.maxPower, state.gmState.power + stage.reward.power);
      state.gmState.stage++;
      state.gmState.wave = 0;
      state.gmState.waveTimer = 0;
      if (state.gmState.stage < GM_STAGES.length) {
        showInfo(`🎉 שלב ${state.gmState.stage} הושלם! מתכונן לשלב הבא...`, '#ffd700', 5000);
        playTone(523, 0.4, 'sine');
        setTimeout(() => playTone(659, 0.4, 'sine'), 200);
        setTimeout(() => playTone(784, 0.5, 'sine'), 400);
        _showStageAnnouncement(state.gmState.stage);
      }
    } else {
      showInfo(`✅ גל ${state.gmState.wave} הוכנע! הגל הבא מתקרב...`, '#44ff44', 3000);
    }
  }

  // ── Power drain ──
  if (villagers.filter(v => v.alive).length === 0 && state.gmState.waveActive) {
    state.gmState.power -= dt * 5;
  }

  // ── Game over check ──
  if (state.gmState.power <= 0 || state.playerHP <= 0) {
    state.gmState.gameOver = true;
    state.gmState.power = 0;
    playTone(100, 1, 'sawtooth');
    _showGameOverScreen();
  }

  updateGameModeHUD();
}

// ── Monster hits villager ──
function _monsterHitVillager(v, monster) {
  if (!v.alive) return;
  v.hp--;
  // Flash villager red
  v.body.material.color.setHex(0xff0000);
  setTimeout(() => { if (v.alive) v.body.material.color.setHex(v.body.material._origColor || 0x888888); }, 200);
  if (!v.body.material._origColor) v.body.material._origColor = v.body.material.color.getHex();

  if (v.hp <= 0) {
    killVillager(v);
    showInfo('💀 כפרי נהרג על ידי ' + (monster.def?.n || 'מפלצת') + '!', '#ff2222', 2500);
    state.gmState.power -= 5;
  } else {
    playTone(300, 0.1, 'sawtooth');
  }
}
