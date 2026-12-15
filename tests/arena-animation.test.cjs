'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'app/styles.css'), 'utf8');
const game = fs.readFileSync(path.join(root, 'app/gamification.js'), 'utf8');

test('Arena combat outcomes map to character animation states', () => {
  assert.match(game, /is-enemy-defeated/);
  assert.match(game, /is-player-striking/);
  assert.match(game, /is-player-hit/);
  assert.match(game, /arena-vfx-layer/);
});

test('Arena has idle, strike, hit, counter and defeat animation keyframes', () => {
  for (const keyframe of [
    'arena-art-breathe', 'arena-enemy-impact', 'arena-enemy-lunge',
    'arena-enemy-fall', 'arena-player-strike', 'arena-player-recoil',
    'arena-slash-vfx', 'arena-counter-vfx', 'arena-defeat-vfx', 'arena-boss-hit', 'arena-boss-strike', 'arena-hero-cast'
  ]) assert.ok(css.includes('@keyframes ' + keyframe), 'missing ' + keyframe);
});

test('Arena animation respects reduced-motion preference', () => {
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*arena-art-stage[\s\S]*animation:\s*none\s*!important/);
});

test('item icons and companion forms have their own idle and interaction motion', () => {
  for (const keyframe of ['remind-item-idle','remind-item-activate','remind-spirit-unlock','remind-spirit-glow']) {
    assert.ok(css.includes('@keyframes ' + keyframe), 'missing ' + keyframe);
  }
  assert.match(css, /\.item-illustration \.item-image[\s\S]*remind-item-idle/);
  assert.match(css, /\.spirit-form-card:hover img[\s\S]*remind-spirit-unlock/);
});

test('the complete motion layer remains local and versioned for offline packaging', () => {
  const manager = fs.readFileSync(path.join(root, 'app/asset-manager.js'), 'utf8');
  assert.match(manager, /VERSION = '4\\.0\\.0-visual\\.7'/);
  assert.match(css, /@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)/);
  assert.doesNotMatch(manager, /https?:\\/\\//);
});
