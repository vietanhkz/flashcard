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
    assert.ok(['placeholder', 'planned'].includes(asset.quality));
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
