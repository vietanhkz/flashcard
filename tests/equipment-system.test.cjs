'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const equipment = require('../app/equipment-system.js');

const catalog = [
  { id: 'ember-sword', slot: 'weapon', stats: { attack: 12, critical: 0.05 } },
  { id: 'ash-armor', slot: 'armor', stats: { defense: 8 } },
  { id: 'phoenix-charm', slot: 'charm', stats: { fire: 4 } }
];

test('equipment state normalizes known slots and preserves revision', () => {
  const state = equipment.createState({ revision: 3, equipped: { weapon: 'ember-sword', unknown: 'legacy' } });
  assert.equal(state.schemaVersion, 1);
  assert.equal(state.equipped.weapon, 'ember-sword');
  assert.equal(state.equipped.armor, null);
  assert.equal(state.equipped.unknown, undefined);
  assert.equal(state.revision, 3);
});

test('only owned catalog items can be equipped in their matching slot', () => {
  const state = equipment.createState();
  assert.deepEqual(equipment.equip(state, 'ember-sword', catalog, {}), { ok: false, reason: 'not-owned' });
  const result = equipment.equip(state, 'ember-sword', catalog, { 'ember-sword': 1 });
  assert.equal(result.ok, true);
  assert.equal(result.slot, 'weapon');
  assert.equal(state.equipped.weapon, 'ember-sword');
  assert.equal(state.revision, 1);
});

test('equipping another item replaces the same slot without touching other slots', () => {
  const expanded = [...catalog, { id: 'iron-sword', slot: 'weapon', stats: { attack: 7 } }];
  const state = equipment.createState();
  equipment.equip(state, 'ember-sword', expanded, { 'ember-sword': 1, 'iron-sword': 1, 'ash-armor': 1 });
  equipment.equip(state, 'ash-armor', expanded, { 'ember-sword': 1, 'iron-sword': 1, 'ash-armor': 1 });
  const replaced = equipment.equip(state, 'iron-sword', expanded, { 'ember-sword': 1, 'iron-sword': 1, 'ash-armor': 1 });
  assert.equal(replaced.previous, 'ember-sword');
  assert.equal(state.equipped.weapon, 'iron-sword');
  assert.equal(state.equipped.armor, 'ash-armor');
});

test('repeating the same equip and empty unequip are idempotent', () => {
  const state = equipment.createState();
  const owned = { 'ember-sword': 1 };
  equipment.equip(state, 'ember-sword', catalog, owned);
  const revision = state.revision;
  assert.equal(equipment.equip(state, 'ember-sword', catalog, owned).changed, false);
  assert.equal(equipment.unequip(state, 'armor').changed, false);
  assert.equal(state.revision, revision);
});

test('bonuses are derived from equipped catalog entries only', () => {
  const state = equipment.createState({ equipped: { weapon: 'ember-sword', armor: 'ash-armor', charm: 'missing' } });
  assert.deepEqual(equipment.getBonuses(state, catalog), {
    equippedItems: ['ember-sword', 'ash-armor'],
    totals: { attack: 12, critical: 0.05, defense: 8 }
  });
});

test('catalog rejects duplicate IDs, invalid slots and non-finite stats', () => {
  assert.throws(() => equipment.validateCatalog([{ id: 'x', slot: 'weapon' }, { id: 'x', slot: 'armor' }]), /trùng/);
  assert.throws(() => equipment.validateCatalog([{ id: 'x', slot: 'ring' }]), /không hợp lệ/);
  assert.throws(() => equipment.validateCatalog([{ id: 'x', slot: 'weapon', stats: { attack: Infinity } }]), /số hữu hạn/);
});
