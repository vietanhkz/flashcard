'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { getReviewLevel, getReviewPoints, getSessionPercent } = require('../app/study-utils.js');
test('self-assessment levels award the intended increasing points', () => {
  assert.deepEqual(['again', 'hard', 'good', 'easy'].map(getReviewPoints), [0, 1, 2, 3]);
});
test('each self-assessment level exposes a Vietnamese label and review interval', () => {
  assert.equal(getReviewLevel('again').label, 'Chưa nhớ');
  assert.equal(getReviewLevel('hard').label, 'Còn khó');
  assert.equal(getReviewLevel('good').label, 'Đã nhớ');
  assert.equal(getReviewLevel('easy').label, 'Rất dễ');
  assert.equal(getReviewLevel('easy').interval, '4 ngày');
});
test('session percentage is bounded and handles an empty session', () => {
  assert.equal(getSessionPercent(6, 9), 67);
  assert.equal(getSessionPercent(20, 9), 100);
  assert.equal(getSessionPercent(1, 0), 0);
});
