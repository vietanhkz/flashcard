'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app/assets/fantasy/manifest.json'), 'utf8'));
const css = fs.readFileSync(path.join(root, 'app/styles.css'), 'utf8');
const manager = fs.readFileSync(path.join(root, 'app/asset-manager.js'), 'utf8');

test('all current Arena creatures and player assets are explicitly tracked', () => {
  const byId = new Map(manifest.assets.map(asset => [asset.id, asset]));
  for (const id of ['arena.hero','arena.boss.dragon','arena.monster.slime','arena.monster.wolf','arena.monster.guardian','arena.monster.knight']) {
    assert.ok(byId.has(id), 'missing ' + id);
    assert.equal(byId.get(id).quality, 'placeholder', 'do not label legacy art as premium: ' + id);
  }
});

test('all 13 item illustrations are tracked as upgraded local assets', () => {
  const items = manifest.assets.filter(asset => asset.kind === 'item');
  assert.ok(items.length >= 13);
  for (const item of items) {
    assert.equal(item.quality, 'upgraded', item.id);
    assert.ok(item.motion.includes('hover-shine'));
    assert.ok(item.motion.includes('activate'));
    assert.ok(fs.existsSync(path.join(root, item.current)));
  }
});

test('all 16 companion growth illustrations are tracked', () => {
  for (const species of ['cat','dog','dragon','phoenix']) {
    for (let stage=1; stage<=4; stage++) {
      const id = 'spirit.' + species + '.' + stage;
      const asset = manifest.assets.find(item => item.id === id);
      assert.ok(asset, 'missing ' + id);
      assert.equal(asset.quality, 'placeholder');
      assert.ok(fs.existsSync(path.join(root, asset.current)));
    }
  }
});

test('asset manager and manifest versions remain synchronized', () => {
  assert.equal(manifest.runtimePolicy.assetManager, '4.0.0-visual.7');
  assert.ok(manager.includes("VERSION = '4.0.0-visual.7'"));
  for (const asset of manifest.assets) assert.equal(asset.assetVersion, '4.0.0-visual.7');
});

test('all visual families have idle, hover and event-driven animation styles', () => {
  for (const selector of ['.item-illustration .item-image','.spirit-current-art img','.spirit-form-card img','.arena-art-stage','.arena-player-art.is-player-striking']) {
    assert.ok(css.includes(selector), 'missing visual selector ' + selector);
  }
  for (const name of ['remind-item-idle','remind-item-activate','remind-spirit-unlock','arena-boss-hit','arena-hero-cast']) {
    assert.ok(css.includes('@keyframes ' + name), 'missing keyframe ' + name);
  }
  assert.ok(css.includes('.arena-player-art .arena-hero-image{animation:none!important;transform:none!important}'), 'player artwork must stop motion under reduced-motion preference');
});
