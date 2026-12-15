'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'app/asset-manager.js'), 'utf8');

function loadManager(extra = {}) {
  const sandbox = { ...extra };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(source, sandbox, { filename: 'asset-manager.js' });
  return sandbox.ReMindAssets;
}

test('Asset Manager exposes stable local-only IDs and a safe fallback', () => {
  const assets = loadManager();
  assert.equal(assets.version, '4.0.0-visual.1');
  assert.ok(assets.getInfo().count >= 30);
  assert.equal(assets.resolve('item.fireCharm'), './assets/items/fire-charm.svg');
  assert.equal(assets.resolve('spirit.phoenix.4'), './assets/spirits/phoenix-stage-4.svg');
  assert.equal(assets.resolve('not.registered'), './assets/challenge-arena.svg');
  assert.equal(assets.resolve('not.registered', { fallback: '../outside.svg' }), './assets/challenge-arena.svg');
  assert.equal(assets.getInfo().localOnly, true);
});

test('all registered migration targets exist inside the packaged app assets folder', () => {
  const assets = loadManager();
  const ids = [
    'arena.background', 'world.vuonLua',
    'item.heart', 'item.help', 'item.skip', 'item.time30', 'item.time60', 'item.time300',
    'item.doubleGold', 'item.xpPotion', 'item.xpBoost', 'item.streakShield',
    'item.fireCharm', 'item.phoenixFeather', 'item.reviveHeart'
  ];
  for (const id of ids) {
    const relative = assets.resolve(id);
    assert.ok(relative.startsWith('./assets/'), id + ' must resolve locally');
    const absolute = path.resolve(root, 'app', relative.slice(2));
    assert.ok(absolute.startsWith(path.join(root, 'app', 'assets') + path.sep));
    assert.ok(fs.statSync(absolute).isFile(), 'missing local asset for ' + id);
  }
  for (const species of ['cat', 'dog', 'dragon', 'phoenix']) {
    for (let stage = 1; stage <= 4; stage++) {
      const relative = assets.resolve('spirit.' + species + '.' + stage);
      const absolute = path.resolve(root, 'app', relative.slice(2));
      assert.ok(fs.statSync(absolute).isFile(), 'missing spirit art: ' + species + ' stage ' + stage);
    }
  }
});


test('every manifest entry with a current file is registered at the same local path', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app/assets/fantasy/manifest.json'), 'utf8'));
  const assets = loadManager();
  const registered = new Map(assets.list().map(item => [item.id, item.src]));
  for (const asset of manifest.assets) {
    if (!asset.current) continue;
    const expected = './' + asset.current.replace(/^app\\//, '');
    assert.equal(registered.get(asset.id), expected, 'manifest/runtime mismatch: ' + asset.id);
  }
});

test('Asset Manager does not require browser storage or remote network access', () => {
  const assets = loadManager();
  assert.deepEqual(JSON.parse(JSON.stringify(assets.imageAttributes('item.heart'))), {
    src: './assets/items/heart.svg', alt: '', loading: 'lazy', decoding: 'async'
  });
  assert.equal(assets.prefersReducedMotion(), false);
  assert.equal(assets.getInfo().cached, 0);
});

test('preload degrades safely when Image is unavailable', async () => {
  const assets = loadManager();
  const result = await assets.preload(['item.heart', 'item.help']);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), [
    { id: 'item.heart', status: 'skipped' },
    { id: 'item.help', status: 'skipped' }
  ]);
});
