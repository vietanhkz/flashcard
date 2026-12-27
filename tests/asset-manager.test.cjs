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
  assert.equal(assets.version, '4.0.0-visual.7');
  assert.ok(assets.getInfo().count >= 30);
  assert.equal(assets.resolve('item.fireCharm'), './assets/items/fire-charm-premium.png');
  assert.equal(assets.resolve('spirit.phoenix.4'), './assets/spirits/phoenix-stage-4-premium.png');
  assert.equal(assets.resolve('arena.hero'), './assets/arena/hero-spirit-premium.png');
  assert.equal(assets.resolve('arena.boss.dragon'), './assets/arena/boss-dragon-premium.png');
  assert.equal(assets.resolve('not.registered'), './assets/challenge-arena.svg');
  assert.equal(assets.resolve('not.registered', { fallback: '../outside.svg' }), './assets/challenge-arena.svg');
  assert.equal(assets.getInfo().localOnly, true);
});

test('all registered migration targets exist inside the packaged app assets folder', () => {
  const assets = loadManager();
  const ids = [
    'arena.background', 'arena.hero', 'arena.boss.dragon', 'arena.monster', 'arena.monster.slime', 'arena.monster.wolf', 'arena.monster.guardian', 'arena.monster.knight', 'world.vuonLua',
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
    const expected = './' + asset.current.slice('app/'.length);
    assert.equal(registered.get(asset.id), expected, 'manifest/runtime mismatch: ' + asset.id);
  }
});

test('Asset Manager does not require browser storage or remote network access', () => {
  const assets = loadManager();
  assert.deepEqual(JSON.parse(JSON.stringify(assets.imageAttributes('item.heart'))), {
    src: './assets/items/heart-premium.png', alt: '', loading: 'lazy', decoding: 'async'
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

test('broken local images retry a same-family static fallback without looping', async () => {
  class FakeImage {
    set src(value) {
      this._src = value;
      if (value.endsWith('/help-premium.png') || value.endsWith('/boss-dragon-premium.png')) this.onerror();
      else this.onload();
    }
  }
  const assets = loadManager({ Image: FakeImage });
  const result = await assets.preload('item.help');
  assert.deepEqual(JSON.parse(JSON.stringify(result)), [
    { id: 'item.help', src: './assets/items/heart.svg', status: 'fallback' }
  ]);
  const bossFallback = await assets.preload('arena.boss.dragon');
  assert.deepEqual(JSON.parse(JSON.stringify(bossFallback)), [
    { id: 'arena.boss.dragon', src: './assets/arena/boss-dragon.svg', status: 'fallback' }
  ]);

  let errorHandler;
  const document = { addEventListener(type, callback, capture) {
    if (type === 'error' && capture === true) errorHandler = callback;
  } };
  loadManager({ document });
  const attrs = { src: './assets/spirits/phoenix-stage-4.svg' };
  const image = {
    tagName: 'IMG', src: attrs.src,
    getAttribute(name) { return attrs[name] || null; },
    setAttribute(name, value) { attrs[name] = value; }
  };
  errorHandler({ target: image });
  assert.equal(image.src, './assets/spirits/phoenix-stage-1.svg');
  assert.equal(attrs['data-remind-fallback'], '1');
  errorHandler({ target: image });
  assert.equal(image.src, './assets/spirits/phoenix-stage-1.svg');
});

test('all current Store and Spirit relic icons use the refreshed fantasy SVG set', () => {
  const paths = ['heart','help','skip','time30','time60','time300','double-gold','xp-potion','xp-boost','streak-shield','fire-charm','phoenix-feather','fire-heart'];
  for (const name of paths) {
    const svg = fs.readFileSync(path.join(root, 'app/assets/items/' + name + '.svg'), 'utf8');
    assert.match(svg, /<svg[^>]*viewBox="0 0 512 512"/, name + ' must use the high-resolution fantasy canvas');
    assert.match(svg, /<linearGradient id="gold"/, name + ' must include the shared premium metal finish');
    assert.match(svg, /<filter id="glow"/, name + ' must include controlled magical lighting');
    assert.match(svg, /<path /, name + ' must contain authored vector artwork');
  }
});

test('Asset Manager honors reduced-motion preference when enabled', () => {
  const assets = loadManager({ matchMedia: () => ({ matches: true }) });
  assert.equal(assets.prefersReducedMotion(), true);
});

test('registered visual assets stay within a compact offline size budget', () => {
  const assets = loadManager();
  const paths = [...new Set(assets.list().map(item => item.src))];
  let total = 0;
  for (const relative of paths) {
    const absolute = path.resolve(root, 'app', relative.slice(2));
    const size = fs.statSync(absolute).size;
    assert.ok(size <= 1024 * 1024, relative + ' exceeds the per-asset budget');
    total += size;
  }
  assert.ok(total <= 20 * 1024 * 1024, 'registered visual bundle exceeds 20 MiB');
});

test('Asset Manager exposes immutable registry snapshots', () => {
  const assets = loadManager();
  const entries = assets.list();
  assert.ok(Object.isFrozen(entries));
  assert.ok(entries.every(Object.isFrozen));
});
