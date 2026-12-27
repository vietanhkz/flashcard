'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const batch = JSON.parse(fs.readFileSync(path.join(root, 'docs/REMIND_4_ART_BATCH_MANIFEST.json'), 'utf8'));

test('fantasy production batch enumerates the exact 35 requested deliverables', () => {
  assert.equal(batch.declaredScopeCount, 35);
  assert.equal(batch.assets.length, 35);
  assert.equal(new Set(batch.assets.map(asset => asset.id)).size, 35);
  assert.equal(batch.assets.filter(asset => asset.kind === 'enemy').length, 4);
  assert.equal(batch.assets.filter(asset => asset.kind === 'boss').length, 1);
  assert.equal(batch.assets.filter(asset => asset.kind === 'hero').length, 1);
  assert.equal(batch.assets.filter(asset => asset.kind === 'item').length, 13);
  assert.equal(batch.assets.filter(asset => asset.kind === 'companion-stage').length, 16);
});

test('all required character and boss motion states are explicitly planned', () => {
  for (const asset of batch.assets.filter(asset => ['enemy','boss','hero'].includes(asset.kind))) {
    for (const state of ['idle','attack','hit','death','victory','skill','vfx']) {
      assert.ok(asset.production.requiredStates.includes(state), asset.id + ' missing ' + state);
    }
    assert.ok(asset.production.sourceLayers.length >= 6, asset.id + ' lacks a layer plan');
  }
  const boss = batch.assets.find(asset => asset.kind === 'boss');
  assert.ok(boss.production.requiredStates.includes('telegraph'));
  assert.ok(boss.production.requiredStates.includes('phase-transition'));
});

test('each companion species has four distinct evolution-stage records', () => {
  for (const species of ['cat','dog','dragon','phoenix']) {
    const stages = batch.assets.filter(asset => asset.id.startsWith('spirit.' + species + '.'));
    assert.equal(stages.length, 4);
    assert.deepEqual(stages.map(asset => asset.id), [1,2,3,4].map(stage => 'spirit.' + species + '.' + stage));
  }
});

test('no object is marked production-ready without binary exports and visual evidence', () => {
  for (const asset of batch.assets) {
    assert.equal(asset.productionStatus, 'blocked-no-production-binary');
    assert.equal(asset.production.sourceMaster, null);
    assert.equal(asset.production.transparentExport, null);
    assert.equal(asset.production.runtimeExport, null);
    assert.ok(Object.values(asset.qualityGate).every(value => value === false), asset.id);
  }
});

test('legacy fallback files exist and runtime remains offline-first', () => {
  assert.equal(batch.runtime.offlineOnly, true);
  assert.equal(batch.runtime.gameplayOrSaveChanges, false);
  for (const asset of batch.assets) {
    assert.ok(fs.existsSync(path.join(root, asset.legacyPath)), asset.id + ' missing legacy fallback');
  }
});
