'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { priceMultiplier, calculatePrice } = require('../app/economy-manager.js');

test('price multiplier preserves the existing coin thresholds', () => {
  assert.deepEqual(
    [0, 999, 1000, 1999, 2000, 2999, 3000, 100000].map(priceMultiplier),
    [1, 1, 2, 2, 4, 4, 5, 5]
  );
});

test('invalid and negative balances safely use the base multiplier', () => {
  for (const value of [-10, NaN, Infinity, 'invalid', null, undefined]) {
    assert.equal(priceMultiplier(value), 1);
  }
});

test('prices are rounded up and never become negative', () => {
  assert.equal(calculatePrice(60, 0), 60);
  assert.equal(calculatePrice(61, 1000), 122);
  assert.equal(calculatePrice(61, 2000), 244);
  assert.equal(calculatePrice(61, 3000), 305);
  assert.equal(calculatePrice(-50, 3000), 0);
  assert.equal(calculatePrice(60, -500), 60);
  assert.equal(calculatePrice(Infinity, 3000), 0);
  assert.equal(calculatePrice(NaN, 3000), 0);
});
