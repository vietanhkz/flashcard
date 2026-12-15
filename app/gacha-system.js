'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ReMindGacha = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const RARITIES = ['Thường', 'Đặc biệt', 'Hiếm', 'Sử thi', 'Huyền thoại'];

  function createState(seed) {
    const source = seed && typeof seed === 'object' ? seed : {};
    const pityCounters = {};
    RARITIES.forEach(rarity => {
      pityCounters[rarity] = Math.max(0, Math.floor(Number(source.pityCounters?.[rarity]) || 0));
    });
    return {
      schemaVersion: 1,
      totalDraws: Math.max(0, Math.floor(Number(source.totalDraws) || 0)),
      pityCounters,
      collection: source.collection && typeof source.collection === 'object' ? { ...source.collection } : {},
      shards: source.shards && typeof source.shards === 'object' ? { ...source.shards } : {},
      transactions: Array.isArray(source.transactions) ? [...new Set(source.transactions.map(String))] : []
    };
  }

  function validateConfig(config, pool) {
    if (!config || typeof config !== 'object') throw new TypeError('Gacha cần cấu hình tỉ lệ và pity rõ ràng.');
    if (!config.weights || !RARITIES.some(r => Number(config.weights[r]) > 0)) throw new TypeError('Thiếu bảng trọng số rarity hợp lệ.');
    for (const rarity of RARITIES) {
      const weight = Number(config.weights[rarity] ?? 0);
      if (!Number.isFinite(weight) || weight < 0) throw new TypeError('Trọng số rarity phải là số không âm cho '+rarity+'.');
    }
    if (!Array.isArray(config.priority) || !config.priority.length || config.priority.some(r => !RARITIES.includes(r)) || new Set(config.priority).size !== config.priority.length) throw new TypeError('Cần khai báo thứ tự ưu tiên pity không trùng rarity.');
    if (!config.resetOnRarity || typeof config.resetOnRarity !== 'object') throw new TypeError('Cần khai báo resetOnRarity để không tự đoán luật reset pity.');
    if (!config.duplicateShards || typeof config.duplicateShards !== 'object') throw new TypeError('Cần khai báo giá trị đổi mảnh khi trùng vật phẩm.');
    if (!Array.isArray(pool) || !pool.length) throw new TypeError('Bể Gacha đang trống.');
    const itemIds = new Set();
    for (const item of pool) {
      if (!item || typeof item.id !== 'string' || !item.id.trim() || !RARITIES.includes(item.rarity)) throw new TypeError('Vật phẩm Gacha thiếu id hoặc rarity hợp lệ.');
      if (itemIds.has(item.id)) throw new TypeError('ID vật phẩm Gacha bị trùng: ' + item.id + '.');
      itemIds.add(item.id);
    }
    const weightedPool = RARITIES.some(r => Number(config.weights[r]) > 0 && pool.some(item => item.rarity === r));
    if (!weightedPool) throw new TypeError('Tổng trọng số của các rarity có trong bể phải lớn hơn 0.');
    for (const [rarity, threshold] of Object.entries(config.thresholds || {})) {
      if (!RARITIES.includes(rarity)) throw new TypeError('Ngưỡng pity chứa rarity không hợp lệ: ' + rarity + '.');
      if (threshold != null && !config.priority.includes(rarity)) throw new TypeError('Rarity có pity phải xuất hiện trong thứ tự ưu tiên: ' + rarity + '.');
    }
    for (const rarity of RARITIES) {
      const threshold = config.thresholds?.[rarity];
      if (threshold != null && (!Number.isInteger(Number(threshold)) || Number(threshold) < 1)) throw new TypeError('Ngưỡng pity phải là số nguyên dương.');
      if (threshold != null && !pool.some(item => item.rarity === rarity)) throw new TypeError('Có ngưỡng pity cho rarity không tồn tại trong bể: '+rarity+'.');
      const reset = config.resetOnRarity[rarity];
      if (!Array.isArray(reset) || reset.some(r => !RARITIES.includes(r))) throw new TypeError('Danh sách reset pity không hợp lệ cho '+rarity+'.');
      const shards = Number(config.duplicateShards[rarity]);
      if (!Number.isFinite(shards) || shards < 0) throw new TypeError('Mảnh trùng phải là số không âm cho '+rarity+'.');
    }
  }

  function weightedRarity(config, pool, rng) {
    const available = RARITIES.filter(r => pool.some(item => item.rarity === r) && Number(config.weights[r]) > 0);
    const total = available.reduce((sum, rarity) => sum + Number(config.weights[rarity]), 0);
    if (!total) throw new Error('Không có rarity nào có trọng số và vật phẩm tương ứng.');
    let roll = rng() * total;
    for (const rarity of available) {
      roll -= Number(config.weights[rarity]);
      if (roll < 0) return rarity;
    }
    return available[available.length - 1];
  }

  function draw(state, config, pool, options = {}) {
    validateConfig(config, pool);
    if (!state || typeof state !== 'object') throw new TypeError('Thiếu trạng thái Gacha.');
    const transactionId = String(options.transactionId || '');
    if (!transactionId) throw new TypeError('Mỗi lượt quay cần transactionId duy nhất.');
    if (state.transactions?.includes(transactionId)) return { ok: false, reason: 'duplicate-transaction' };
    const sourceRng = typeof options.rng === 'function' ? options.rng : Math.random;
    const rng = () => {
      const value = Number(sourceRng());
      if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('RNG phải trả về giá trị từ 0 đến nhỏ hơn 1.');
      return value;
    };
    const roll = rng();
    const guaranteed = config.priority.find(rarity => {
      const threshold = config.thresholds?.[rarity];
      return threshold != null && (Number(state.pityCounters?.[rarity]) || 0) + 1 >= Number(threshold) && pool.some(item => item.rarity === rarity);
    });
    const rarity = guaranteed || weightedRarity(config, pool, () => roll);
    const candidates = pool.filter(item => item.rarity === rarity);
    const item = candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))];
    if (!item) throw new Error('Không tìm thấy vật phẩm cho rarity đã chọn.');

    if (!state.pityCounters) state.pityCounters = {};
    RARITIES.forEach(r => { state.pityCounters[r] = Math.max(0, Number(state.pityCounters[r]) || 0) + 1; });
    const resetList = config.resetOnRarity[rarity];
    resetList.forEach(r => { state.pityCounters[r] = 0; });
    const owned = Math.max(0, Number(state.collection?.[item.id]) || 0);
    const duplicate = owned > 0;
    let shardsAwarded = 0;
    if (duplicate) {
      shardsAwarded = Math.floor(Number(config.duplicateShards[rarity]));
      if (!state.shards) state.shards = {};
      state.shards[rarity] = Math.max(0, Number(state.shards[rarity]) || 0) + shardsAwarded;
    } else {
      if (!state.collection) state.collection = {};
      state.collection[item.id] = 1;
    }
    state.totalDraws = Math.max(0, Number(state.totalDraws) || 0) + 1;
    if (!Array.isArray(state.transactions)) state.transactions = [];
    state.transactions.push(transactionId);
    return { ok: true, item: { ...item }, rarity, duplicate, shardsAwarded, pityTriggered: !!guaranteed, pityCounters: { ...state.pityCounters }, totalDraws: state.totalDraws };
  }

  return { RARITIES, createState, validateConfig, draw };
});
