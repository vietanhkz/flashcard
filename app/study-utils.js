(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ReMindStudyUtils = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const REVIEW_LEVELS = Object.freeze({
    again: Object.freeze({ label: 'Chưa nhớ', points: 0, interval: '10 phút' }),
    hard: Object.freeze({ label: 'Còn khó', points: 1, interval: '1 ngày' }),
    good: Object.freeze({ label: 'Đã nhớ', points: 2, interval: '3 ngày' }),
    easy: Object.freeze({ label: 'Rất dễ', points: 3, interval: '4 ngày' })
  });
  function getReviewLevel(rating) { return REVIEW_LEVELS[rating] || REVIEW_LEVELS.again; }
  function getReviewPoints(rating) { return getReviewLevel(rating).points; }
  function getPomodoroSettings(mode) {
    if (mode === '50-10') return Object.freeze({ work: 50, shortBreak: 10, longBreak: 15, longBreakEvery: 4 });
    return Object.freeze({ work: 25, shortBreak: 5, longBreak: 15, longBreakEvery: 4 });
  }
  function getSessionPercent(points, maxPoints) {
    const max = Math.max(0, Number(maxPoints) || 0);
    if (!max) return 0;
    const value = Math.min(max, Math.max(0, Number(points) || 0));
    return Math.round(value / max * 100);
  }
  return { REVIEW_LEVELS, getReviewLevel, getReviewPoints, getSessionPercent, getPomodoroSettings };
});
