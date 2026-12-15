'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ReMindArenaCombat = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TEMPO_MAX = 5;
  const SPARK_THRESHOLDS = [3, 6, 9];

  function finite(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function createState({ encounters, playerHp = 100, maxPlayerHp = 100, wave = 1 } = {}) {
    if (!Array.isArray(encounters) || encounters.length === 0) {
      throw new TypeError('Arena cần ít nhất một quái hoặc Boss hợp lệ.');
    }
    const normalized = encounters.map((enemy, index) => {
      const hp = Math.max(1, Math.floor(finite(enemy?.maxHp, enemy?.hp || 1)));
      return {
        id: String(enemy?.id || 'enemy-' + (index + 1)),
        name: String(enemy?.name || (enemy?.isBoss ? 'Boss' : 'Quái')),
        isBoss: !!enemy?.isBoss,
        kind: String(enemy?.kind || (enemy?.isBoss ? 'boss' : 'slime')),
        attackName: String(enemy?.attackName || (enemy?.isBoss ? 'Hỏa Long phản kích' : 'Đòn phản công')),
        telegraph: String(enemy?.telegraph || 'Kẻ địch đang chuẩn bị phản công.'),
        counterDamage: Math.max(0, Math.floor(finite(enemy?.counterDamage, enemy?.isBoss ? 15 : 10))),
        maxHp: hp,
        hp,
        reward: {
          xp: Math.max(0, Math.floor(finite(enemy?.reward?.xp))),
          currency: Math.max(0, Math.floor(finite(enemy?.reward?.currency))),
          dropTableId: enemy?.reward?.dropTableId ? String(enemy.reward.dropTableId) : null
        },
        rewardClaimed: false
      };
    });
    const encounterIds = normalized.map(enemy => enemy.id);
    if (new Set(encounterIds).size !== encounterIds.length) {
      throw new TypeError('Arena không thể có ID quái hoặc Boss trùng nhau trong cùng một đợt.');
    }
    return {
      schemaVersion: 1,
      status: 'running',
      wave: Math.max(1, Math.floor(finite(wave, 1))),
      playerHp: Math.max(1, finite(playerHp, 100)),
      maxPlayerHp: Math.max(1, finite(maxPlayerHp, 100)),
      encounters: normalized,
      enemyIndex: 0,
      questionIndex: 0,
      tempo: 0,
      correctStreak: 0,
      spark: 0,
      sparkTier: 0,
      debuffs: [],
      turn: 0,
      totalCorrect: 0,
      totalWrong: 0,
      defeated: [],
      pendingRewards: [],
      rewardIds: []
    };
  }

  function normalizeEquipmentStats(stats) {
    const source = stats && typeof stats === 'object' && !Array.isArray(stats) ? stats : {};
    const keys = ['attack', 'defense', 'fire', 'hp'];
    return Object.fromEntries(keys.map(key => {
      const value = Number(source[key]);
      return [key, Number.isFinite(value) ? Math.max(0, value) : 0];
    }));
  }

  function resolveEquipmentDamage(baseDamage, stats) {
    const bonus = normalizeEquipmentStats(stats);
    return Math.max(1, Math.floor(finite(baseDamage, 1) + bonus.attack + bonus.fire));
  }

  function resolveCounterDamage(baseDamage, stats) {
    const bonus = normalizeEquipmentStats(stats);
    return Math.max(0, Math.floor(finite(baseDamage, 0) - bonus.defense));
  }

  function resolveMaxHealth(baseHealth, stats) {
    const bonus = normalizeEquipmentStats(stats);
    return Math.max(1, Math.floor(finite(baseHealth, 1) + bonus.hp));
  }

  function currentEnemy(state) {
    return state?.encounters?.[state.enemyIndex] || null;
  }

  function updateSpark(state, correct) {
    if (correct) {
      state.spark += 1;
      state.correctStreak += 1;
      state.sparkTier = SPARK_THRESHOLDS.filter(n => state.correctStreak >= n).length;
    } else {
      state.correctStreak = 0;
      state.sparkTier = Math.max(0, state.sparkTier - 1);
    }
  }

  function defeatCurrent(state) {
    const enemy = currentEnemy(state);
    if (!enemy || enemy.hp > 0 || enemy.rewardClaimed) return null;
    enemy.rewardClaimed = true;
    const rewardId = 'arena:' + state.wave + ':' + enemy.id;
    if (!state.rewardIds.includes(rewardId)) {
      state.rewardIds.push(rewardId);
      state.pendingRewards.push({ id: rewardId, enemyId: enemy.id, ...enemy.reward });
    }
    state.defeated.push({ id: enemy.id, name: enemy.name, isBoss: enemy.isBoss, wave: state.wave });
    state.enemyIndex += 1;
    if (state.enemyIndex >= state.encounters.length) state.status = 'wave-cleared';
    return state.pendingRewards[state.pendingRewards.length - 1] || null;
  }

  function answerTurn(state, { correct, playerDamage = 1, counterDamage = 5, tempoGain } = {}) {
    if (!state || state.status !== 'running') throw new Error('Arena không ở trạng thái chiến đấu.');
    const enemy = currentEnemy(state);
    if (!enemy) {
      state.status = 'wave-cleared';
      return { outcome: 'wave-cleared', reward: null };
    }
    state.turn += 1;
    let reward = null;
    if (correct) {
      state.totalCorrect += 1;
      state.tempo = Math.min(TEMPO_MAX, state.tempo + Math.max(1, Math.floor(finite(tempoGain, enemy.isBoss ? 2 : 1))));
      enemy.hp = Math.max(0, enemy.hp - Math.max(1, finite(playerDamage, 1)));
      updateSpark(state, true);
      if (enemy.hp === 0) reward = defeatCurrent(state);
      return { outcome: enemy.hp === 0 ? 'enemy-defeated' : 'hit', enemyHp: enemy.hp, playerHp: state.playerHp, reward };
    }
    state.totalWrong += 1;
    state.tempo = Math.max(0, state.tempo - 1);
    updateSpark(state, false);
    state.playerHp = Math.max(0, state.playerHp - Math.max(0, finite(counterDamage, 5)));
    if (state.playerHp === 0) state.status = 'defeated';
    return { outcome: state.status === 'defeated' ? 'player-defeated' : 'miss-countered', enemyHp: enemy.hp, playerHp: state.playerHp, reward: null };
  }

  function consumeQuestion(state, totalQuestions) {
    if (!state || state.status !== 'running') return { ok: false, reason: 'not-running' };
    const total = Math.max(0, Math.floor(finite(totalQuestions, 0)));
    if (!total) return { ok: false, reason: 'no-questions' };
    if (!Number.isInteger(state.questionIndex)) state.questionIndex = Math.max(0, Math.floor(finite(state.enemyIndex, 0)));
    state.questionIndex += 1;
    if (state.questionIndex >= total) {
      state.status = 'questions-exhausted';
      return { ok: true, exhausted: true, questionIndex: state.questionIndex };
    }
    return { ok: true, exhausted: false, questionIndex: state.questionIndex };
  }

  function useSurge(state, type) {
    if (!state || state.status !== 'running') return { ok: false, reason: 'not-running' };
    const costs = { 'double-progress': 2, 'cleanse-step': 3 };
    const cost = costs[type];
    if (!cost) return { ok: false, reason: 'unknown-surge' };
    if (state.tempo < cost) return { ok: false, reason: 'insufficient-tempo' };
    const active = type === 'cleanse-step' ? state.debuffs.find(item => item && item.progress > 0 && !item.cleansed) : null;
    if (type === 'cleanse-step' && !active) return { ok: false, reason: 'no-debuff' };
    state.tempo -= cost;
    if (type === 'double-progress') return { ok: true, effect: { progressMultiplier: 2, bonusXp: true } };
    active.progress = Math.max(0, active.progress - 1);
    if (active.progress === 0) {
      active.cleansed = true;
      state.tempo = Math.min(TEMPO_MAX, state.tempo + 1);
    }
    return { ok: true, effect: { cleansed: active.id, progress: active.progress, tempo: state.tempo } };
  }

  function addDebuff(state, debuff) {
    if (!state || !debuff || !debuff.id) return false;
    const id = String(debuff.id);
    if (state.debuffs.some(item => item.id === id && !item.cleansed)) return false;
    state.debuffs.push({
      id,
      progress: Math.max(1, Math.floor(finite(debuff.requiredProgress, 1))),
      requiredProgress: Math.max(1, Math.floor(finite(debuff.requiredProgress, 1))),
      cleansed: false
    });
    return true;
  }

  function cleanseProgress(state, id, amount = 1) {
    const debuff = state?.debuffs?.find(item => item.id === id && !item.cleansed);
    if (!debuff) return { ok: false, cleansed: false };
    debuff.progress = Math.max(0, debuff.progress - Math.max(1, Math.floor(finite(amount, 1))));
    if (debuff.progress === 0) {
      debuff.cleansed = true;
      state.tempo = Math.min(TEMPO_MAX, state.tempo + 1);
      return { ok: true, cleansed: true, tempo: state.tempo };
    }
    return { ok: true, cleansed: false, progress: debuff.progress };
  }

  const ENEMY_PROFILES = [
    { id: 'ember-slime', kind: 'slime', name: 'Slime Hỏa', hp: 1, counterDamage: 10, attackName: 'Hỏa dịch', telegraph: 'Tích tụ dịch nóng rồi phun thẳng về phía trước.', xp: 5, coins: 1 },
    { id: 'ash-wolf', kind: 'wolf', name: 'Sói Tro', hp: 1, counterDamage: 10, attackName: 'Vồ bóng tro', telegraph: 'Hạ thấp thân mình, chuẩn bị lao tới.', xp: 7, coins: 1 },
    { id: 'cinder-guardian', kind: 'guardian', name: 'Hộ Vệ Than Hồng', hp: 1, counterDamage: 10, attackName: 'Khiên chấn', telegraph: 'Nâng khiên, dồn lực cho cú va đập.', xp: 8, coins: 2 },
    { id: 'ash-knight', kind: 'knight', name: 'Kỵ Sĩ Tro Tàn', hp: 1, counterDamage: 10, attackName: 'Trảm kích', telegraph: 'Thanh kiếm rực đỏ đang tích lực chém.', xp: 10, coins: 2 }
  ];

  function createArenaEncounters(wave = 1) {
    const currentWave = Math.max(1, Math.floor(finite(wave, 1)));
    const regular = Array.from({ length: 4 }, (_, index) => {
      const profile = ENEMY_PROFILES[(index + currentWave - 1) % ENEMY_PROFILES.length];
      return {
        id: profile.id + '-w' + currentWave,
        kind: profile.kind,
        name: profile.name,
        isBoss: false,
        maxHp: profile.hp,
        counterDamage: profile.counterDamage,
        attackName: profile.attackName,
        telegraph: profile.telegraph,
        reward: { xp: profile.xp, currency: profile.coins }
      };
    });
    const bossHp = 6 + Math.max(0, currentWave - 1);
    const bossNames = ['Hỏa Long Cổ Đại', 'Phượng Hoàng Hắc Diệm', 'Chúa Tể Dung Nham'];
    regular.push({
      id: 'arena-boss-w' + currentWave,
      kind: 'dragon',
      name: bossNames[(currentWave - 1) % bossNames.length],
      isBoss: true,
      maxHp: bossHp,
      counterDamage: 15,
      attackName: currentWave % 2 ? 'Long tức hủy diệt' : 'Bão lửa dung nham',
      telegraph: currentWave % 2 ? 'Hỏa Long hít sâu, ngọn lửa đang tụ lại trong lồng ngực.' : 'Mặt đất rung chuyển, dung nham sắp trào lên.',
      reward: { xp: 40 + currentWave * 5, currency: 8 + currentWave }
    });
    return regular;
  }

  function minimumWaveQuestions(wave) {
    const currentWave = Math.max(1, Math.floor(finite(wave, 1)));
    const bossHp = 6 + Math.max(0, currentWave - 1);
    return 4 + Math.ceil(bossHp / 2);
  }

  function beginNextWave(state, encounters) {
    if (!state || state.status !== 'wave-cleared') return false;
    if (!Array.isArray(encounters) || !encounters.length) return false;
    const next = createState({
      encounters,
      playerHp: state.playerHp,
      maxPlayerHp: state.maxPlayerHp,
      wave: state.wave + 1
    });
    Object.assign(state, next, {
      questionIndex: 0,
      tempo: state.tempo,
      spark: state.spark,
      sparkTier: state.sparkTier,
      correctStreak: state.correctStreak,
      debuffs: state.debuffs.filter(item => !item.cleansed),
      totalCorrect: state.totalCorrect,
      totalWrong: state.totalWrong,
      defeated: state.defeated,
      pendingRewards: state.pendingRewards,
      rewardIds: state.rewardIds
    });
    return true;
  }

  return { TEMPO_MAX, SPARK_THRESHOLDS, createState, createArenaEncounters, currentEnemy, answerTurn, consumeQuestion, useSurge, addDebuff, cleanseProgress, beginNextWave, minimumWaveQuestions, normalizeEquipmentStats, resolveEquipmentDamage, resolveCounterDamage, resolveMaxHealth };
});
