'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app/assets/fantasy/manifest.json'), 'utf8'));

test('fantasy asset manifest has unique stable IDs and supported quality states', () => {
  const ids = new Set();
  for (const asset of manifest.assets) {
    assert.equal(typeof asset.id, 'string');
    assert.ok(asset.id.length > 0);
    assert.equal(ids.has(asset.id), false, 'duplicate asset id: ' + asset.id);
    ids.add(asset.id);
    assert.ok(['placeholder', 'planned', 'upgraded'].includes(asset.quality));
    assert.ok(Array.isArray(asset.motion));
  }
});

test('current assets resolve to existing repository-local files', () => {
  for (const asset of manifest.assets) {
    if (asset.current === null) { assert.equal(asset.quality, 'planned'); continue; }
    assert.equal(typeof asset.current, 'string');
    assert.equal(/^(https?:|\\\\)/i.test(asset.current), false);
    const resolved = path.resolve(root, asset.current);
    assert.ok(resolved.startsWith(root + path.sep), 'path escapes repository: ' + asset.id);
    assert.ok(fs.statSync(resolved).isFile(), 'missing asset: ' + asset.current);
  }
});

test('manifest requires local assets and reduced-motion-safe static fallback', () => {
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.runtimePolicy.localFilesOnly, true);
  assert.equal(manifest.runtimePolicy.neverMutateSaveData, true);
  assert.equal(manifest.runtimePolicy.respectReducedMotion, true);
  assert.equal(manifest.runtimePolicy.fallback, 'static');
});

test('manifest carries local asset bundle metadata and valid fallbacks', () => {
  assert.equal(manifest.runtimePolicy.networkRequests, false);
  assert.equal(manifest.runtimePolicy.assetManager, '4.0.0-visual.4');
  for (const asset of manifest.assets) {
    assert.equal(asset.assetVersion, '4.0.0-visual.4');
    assert.equal(asset.format, 'svg');
    assert.ok([1, 2, 3].includes(asset.preloadPriority));
    assert.equal(typeof asset.fallback, 'string');
    const fallback = path.resolve(root, asset.fallback);
    assert.ok(fallback.startsWith(root + path.sep));
    assert.ok(fs.statSync(fallback).isFile(), 'missing fallback for ' + asset.id);
  }
});

test('Arena background is the upgraded local Vườn Lửa illustration', () => {
  const arena = manifest.assets.find(asset => asset.id === 'arena.background');
  assert.equal(arena.quality, 'upgraded');
  const svg = fs.readFileSync(path.join(root, arena.current), 'utf8');
  assert.match(svg, /<svg[^>]*viewBox="0 0 1600 900"/);
  assert.match(svg, /Đấu trường Vườn Lửa/);
  assert.equal(/<image[^>]+href="https?:/i.test(svg), false);
});

test('all registered item assets are marked as upgraded fantasy artwork', () => {
  const items = manifest.assets.filter(asset => asset.kind === 'item');
  assert.ok(items.length >= 13);
  for (const asset of items) assert.equal(asset.quality, 'upgraded', asset.id);
});
