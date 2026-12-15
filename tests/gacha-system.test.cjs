'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const gacha = require('../app/gacha-system.js');

const pool = [
  { id: 'ember-common', name: 'Ember', rarity: 'Thường' },
  { id: 'ember-rare', name: 'Ash Wolf', rarity: 'Hiếm' },
  { id: 'ember-epic', name: 'Cinder Drake', rarity: 'Sử thi' },
  { id: 'ember-legend', name: 'Solar Phoenix', rarity: 'Huyền thoại' }
];
const config = {
  weights: { 'Thường': 70, 'Đặc biệt': 0, 'Hiếm': 20, 'Sử thi': 8, 'Huyền thoại': 2 },
  thresholds: { 'Thường': null, 'Đặc biệt': null, 'Hiếm': 8, 'Sử thi': 30, 'Huyền thoại': 60 },
  priority: ['Huyền thoại', 'Sử thi', 'Hiếm', 'Đặc biệt', 'Thường'],
  resetOnRarity: {
    'Thường': ['Thường'], 'Đặc biệt': ['Đặc biệt'], 'Hiếm': ['Hiếm'],
    'Sử thi': ['Sử thi'], 'Huyền thoại': ['Huyền thoại']
  },
  duplicateShards: { 'Thường': 1, 'Đặc biệt': 2, 'Hiếm': 5, 'Sử thi': 15, 'Huyền thoại': 50 }
};

test('Gacha uses injected RNG and records a newly unlocked item', () => {
  const state = gacha.createState();
  const result = gacha.draw(state, config, pool, { transactionId: 'draw-1', rng: () => 0.99 });
  assert.equal(result.ok, true);
  assert.equal(result.rarity, 'Huyền thoại');
  assert.equal(result.duplicate, false);
  assert.equal(state.collection['ember-legend'], 1);
  assert.equal(state.totalDraws, 1);
});

test('hard pity triggers on the configured draw and honors explicit priority', () => {
  const state = gacha.createState({ pityCounters: { 'Hiếm': 7, 'Sử thi': 29, 'Huyền thoại': 59 } });
  const result = gacha.draw(state, config, pool, { transactionId: 'pity-60', rng: () => 0.01 });
  assert.equal(result.rarity, 'Huyền thoại');
  assert.equal(result.pityTriggered, true);
  assert.equal(state.pityCounters['Huyền thoại'], 0);
});

test('duplicate pulls convert to configured rarity shards', () => {
  const state = gacha.createState({ collection: { 'ember-rare': 1 } });
  const result = gacha.draw(state, config, pool, { transactionId: 'duplicate-rare', rng: () => 0.71 });
  assert.equal(result.rarity, 'Hiếm');
  assert.equal(result.duplicate, true);
  assert.equal(result.shardsAwarded, 5);
  assert.equal(state.shards['Hiếm'], 5);
});

test('a repeated transaction cannot grant a second item or duplicate shards', () => {
  const state = gacha.createState({ collection: { 'ember-rare': 1 } });
  const first = gacha.draw(state, config, pool, { transactionId: 'same-id', rng: () => 0.71 });
  const second = gacha.draw(state, config, pool, { transactionId: 'same-id', rng: () => 0.71 });
  assert.equal(first.ok, true);
  assert.deepEqual(second, { ok: false, reason: 'duplicate-transaction' });
  assert.equal(state.shards['Hiếm'], 5);
  assert.equal(state.totalDraws, 1);
});

test('Gacha refuses to guess pity reset rules or accept invalid configurations', () => {
  const state = gacha.createState();
  const incomplete = { ...config, resetOnRarity: undefined };
  assert.throws(() => gacha.draw(state, incomplete, pool, { transactionId: 'invalid', rng: () => 0.1 }), /resetOnRarity/);
});


test('configuration rejects pity rarities omitted from priority and duplicate priority entries', () => {
  const state = gacha.createState();
  const omitted = { ...config, priority: ['Huyền thoại', 'Sử thi', 'Đặc biệt', 'Thường'] };
  assert.throws(() => gacha.draw(state, omitted, pool, { transactionId: 'omitted-pity', rng: () => 0.1 }), /thứ tự ưu tiên/);
  const duplicate = { ...config, priority: ['Huyền thoại', 'Huyền thoại', 'Sử thi', 'Hiếm'] };
  assert.throws(() => gacha.draw(state, duplicate, pool, { transactionId: 'duplicate-priority', rng: () => 0.1 }), /không trùng/);
});

test('configuration rejects weights that cannot select any item in the pool', () => {
  const state = gacha.createState();
  const noReachableRarity = { ...config, weights: { 'Thường': 0, 'Đặc biệt': 100, 'Hiếm': 0, 'Sử thi': 0, 'Huyền thoại': 0 } };
  assert.throws(() => gacha.draw(state, noReachableRarity, pool, { transactionId: 'unreachable', rng: () => 0.1 }), /trọng số.*bể/);
});


test('configuration rejects duplicate or non-string item identifiers', () => {
  const state = gacha.createState();
  const duplicateIds = [...pool, { id: 'ember-common', name: 'Second Ember', rarity: 'Thường' }];
  assert.throws(() => gacha.draw(state, config, duplicateIds, { transactionId: 'duplicate-pool-id', rng: () => 0.1 }), /ID vật phẩm.*trùng/);
  const invalidId = [{ id: 42, rarity: 'Thường' }];
  assert.throws(() => gacha.draw(state, config, invalidId, { transactionId: 'numeric-pool-id', rng: () => 0.1 }), /id hoặc rarity hợp lệ/);
});
