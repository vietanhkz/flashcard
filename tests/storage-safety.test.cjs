'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { create, CURRENT_SCHEMA } = require('../app/storage-safety.js');

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

const KEY = 'remind-desktop-data-v1';
const seed = { decks: [], cards: [], logs: [] };

test('first load preserves legacy data before marking the schema current', () => {
  const legacy = JSON.stringify({ cards: [{ id: 'old-card' }], xp: 120, coins: 45 });
  const storage = memoryStorage({ [KEY]: legacy });
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(storage.getItem(manager.backupKey), legacy);
  assert.equal(data.schemaVersion, CURRENT_SCHEMA);
  assert.equal(data.cards[0].id, 'old-card');
  assert.equal(manager.save(data), true);
  assert.equal(JSON.parse(storage.getItem(KEY)).schemaVersion, CURRENT_SCHEMA);
});

test('corrupt legacy data is preserved and replaced only with a safe fallback', () => {
  const corrupt = '{broken json';
  const storage = memoryStorage({ [KEY]: corrupt });
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(storage.getItem(manager.backupKey), corrupt);
  assert.deepEqual(data.cards, []);
  assert.equal(manager.save(data), true);
  assert.equal(storage.getItem(KEY), JSON.stringify(data));
});

test('failed backup blocks overwriting the original record', () => {
  const legacy = JSON.stringify({ cards: [{ id: 'keep-me' }] });
  const storage = {
    getItem(key) { return key === KEY ? legacy : null; },
    setItem() { throw new Error('quota exceeded'); },
    removeItem() {}
  };
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(data.cards[0].id, 'keep-me');
  assert.equal(manager.save(data), false);
  assert.equal(storage.getItem(KEY), legacy);
});

test('new installs start at the current schema without a legacy backup', () => {
  const storage = memoryStorage();
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(data.schemaVersion, CURRENT_SCHEMA);
  assert.equal(storage.getItem(manager.backupKey), null);
});


test('a verified pending write is recovered on the next launch', () => {
  const legacy = JSON.stringify({ cards: [{ id: 'original' }], xp: 80 });
  const staged = JSON.stringify({ schemaVersion: CURRENT_SCHEMA, cards: [{ id: 'new-card' }], xp: 120 });
  const storage = memoryStorage({ [KEY]: legacy, [KEY + '.v4-pending']: staged });
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(storage.getItem(manager.backupKey), legacy);
  assert.equal(storage.getItem(KEY), staged);
  assert.equal(storage.getItem(manager.pendingKey), null);
  assert.equal(data.cards[0].id, 'new-card');
});

test('failed active promotion keeps the previous record and a recoverable staged payload', () => {
  const legacy = JSON.stringify({ cards: [{ id: 'keep-original' }] });
  const staged = JSON.stringify({ schemaVersion: CURRENT_SCHEMA, cards: [{ id: 'staged-card' }] });
  let failActiveWrite = false;
  const values = new Map([[KEY, legacy]]);
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (key === KEY && failActiveWrite) throw new Error('simulated interruption');
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  failActiveWrite = true;
  assert.equal(manager.save({ schemaVersion: CURRENT_SCHEMA, cards: [{ id: 'staged-card' }] }), false);
  assert.equal(storage.getItem(KEY), legacy);
  assert.equal(storage.getItem(manager.pendingKey), staged);
  failActiveWrite = false;
  const recovered = create(storage, KEY).load(seed);
  assert.equal(recovered.cards[0].id, 'staged-card');
  assert.equal(storage.getItem(manager.backupKey), legacy);
});

test('an outdated staged payload cannot replace the active save', () => {
  const active = JSON.stringify({ schemaVersion: CURRENT_SCHEMA, cards: [{ id: 'keep-active' }], xp: 90 });
  const outdated = JSON.stringify({ schemaVersion: CURRENT_SCHEMA - 1, cards: [{ id: 'stale-pending' }], xp: 999 });
  const storage = memoryStorage({ [KEY]: active, [KEY + '.v4-pending']: outdated });
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(data.cards[0].id, 'keep-active');
  assert.equal(data.xp, 90);
  assert.equal(storage.getItem(KEY), active);
  assert.equal(storage.getItem(manager.pendingKey), null);
});

test('a staged object without the current schema is rejected safely', () => {
  const active = JSON.stringify({ schemaVersion: CURRENT_SCHEMA, cards: [{ id: 'keep-active' }] });
  const unversioned = JSON.stringify({ cards: [{ id: 'unversioned-pending' }] });
  const storage = memoryStorage({ [KEY]: active, [KEY + '.v4-pending']: unversioned });
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(data.cards[0].id, 'keep-active');
  assert.equal(storage.getItem(KEY), active);
  assert.equal(storage.getItem(manager.pendingKey), null);
});

test('a staged payload from a newer app version is preserved but not promoted', () => {
  const active = JSON.stringify({ schemaVersion: CURRENT_SCHEMA, cards: [{ id: 'keep-current' }] });
  const future = JSON.stringify({ schemaVersion: CURRENT_SCHEMA + 1, cards: [{ id: 'future-save' }] });
  const storage = memoryStorage({ [KEY]: active, [KEY + '.v4-pending']: future });
  const manager = create(storage, KEY);
  const data = manager.load(seed);
  assert.equal(data.cards[0].id, 'keep-current');
  assert.equal(storage.getItem(KEY), active);
  assert.equal(storage.getItem(manager.pendingKey), null);
  assert.equal(storage.getItem(manager.futurePendingKey), future);
});


test('future-version staged data is quarantined and survives later current-version saves',()=>{const active=JSON.stringify({schemaVersion:CURRENT_SCHEMA,cards:[{id:'current'}]});const future=JSON.stringify({schemaVersion:CURRENT_SCHEMA+1,cards:[{id:'future'}]});const storage=memoryStorage({[KEY]:active,[KEY+'.v4-pending']:future});const manager=create(storage,KEY);const data=manager.load(seed);assert.equal(data.cards[0].id,'current');assert.equal(storage.getItem(manager.pendingKey),null);assert.equal(storage.getItem(manager.futurePendingKey),future);assert.equal(manager.save({schemaVersion:CURRENT_SCHEMA,cards:[{id:'saved-current'}]}),true);assert.equal(JSON.parse(storage.getItem(KEY)).cards[0].id,'saved-current');assert.equal(storage.getItem(manager.futurePendingKey),future)});
test('future staged data stays protected during storage failure and saves recover when space returns',()=>{const active=JSON.stringify({schemaVersion:CURRENT_SCHEMA,cards:[{id:'current'}]});const future=JSON.stringify({schemaVersion:CURRENT_SCHEMA+1,cards:[{id:'future'}]});const values=new Map([[KEY,active],[KEY+'.v4-pending',future]]);let failQuarantine=true;const storage={getItem(key){return values.has(key)?values.get(key):null},setItem(key,value){if(key===KEY+'.future-pending'&&failQuarantine)throw new Error('quota exceeded');values.set(key,String(value))},removeItem(key){values.delete(key)}};const manager=create(storage,KEY);const data=manager.load(seed);assert.equal(data.cards[0].id,'current');assert.equal(storage.getItem(manager.pendingKey),future);assert.equal(manager.save(data),false);assert.equal(storage.getItem(manager.pendingKey),future);failQuarantine=false;assert.equal(manager.save({schemaVersion:CURRENT_SCHEMA,cards:[{id:'saved-current'}]}),true);assert.equal(JSON.parse(storage.getItem(KEY)).cards[0].id,'saved-current');assert.equal(storage.getItem(manager.pendingKey),null);assert.equal(storage.getItem(manager.futurePendingKey),future)});

test('a later schema version can promote a quarantined future payload',()=>{const active=JSON.stringify({schemaVersion:CURRENT_SCHEMA,cards:[{id:'v4-save'}]});const future=JSON.stringify({schemaVersion:CURRENT_SCHEMA+1,cards:[{id:'v5-save'}]});const storage=memoryStorage({[KEY]:active,[KEY+'.future-pending']:future});const upgraded=create(storage,KEY,CURRENT_SCHEMA+1);const data=upgraded.load(seed);assert.equal(data.schemaVersion,CURRENT_SCHEMA+1);assert.equal(data.cards[0].id,'v5-save');assert.equal(storage.getItem(KEY),future);assert.equal(storage.getItem(upgraded.futurePendingKey),null);assert.equal(storage.getItem(upgraded.backupKey),active)});
