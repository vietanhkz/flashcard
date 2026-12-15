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

test('loadout view exposes owned and equipped items per slot without mutating state', () => {
  const state = equipment.createState({ equipped: { weapon: 'ember-sword' } });
  const before = JSON.stringify(state);
  const view = equipment.getLoadoutView(state, [
    ...catalog,
    { id: 'iron-sword', name: 'Kiếm sắt', slot: 'weapon', rarity: 'common', description: 'A spare blade', stats: { attack: 7 } }
  ], { 'ember-sword': 1, 'iron-sword': 0, 'ash-armor': 2 });
  const weapon = view.find(section => section.slot === 'weapon');
  const armor = view.find(section => section.slot === 'armor');
  assert.equal(weapon.equipped.id, 'ember-sword');
  assert.equal(weapon.items.find(item => item.id === 'ember-sword').equipped, true);
  assert.equal(weapon.items.find(item => item.id === 'iron-sword').ownedCount, 0);
  assert.equal(armor.items.find(item => item.id === 'ash-armor').ownedCount, 2);
  assert.deepEqual(view.map(section => section.slot), equipment.SLOTS);
  assert.equal(JSON.stringify(state), before);
});

test('loadout view safely handles absent ownership and stale equipped IDs', () => {
  const state = equipment.createState({ equipped: { weapon: 'removed-item' } });
  const view = equipment.getLoadoutView(state, catalog, null);
  assert.equal(view.find(section => section.slot === 'weapon').equipped, null);
  assert.equal(view.find(section => section.slot === 'weapon').items[0].ownedCount, 0);
});

test('inventory view groups owned entries, marks equipped items and preserves unknown inventory', () => {
  const state = equipment.createState({ equipped: { weapon: 'ember-sword' } });
  const view = equipment.getInventoryView(catalog, {
    'ember-sword': 1, 'ash-armor': 2, 'removed-legacy-item': 3, invalid: -1, fractional: 1.5
  }, state);
  assert.equal(view.length, 3);
  assert.equal(view.find(item => item.id === 'ember-sword').equipped, true);
  assert.equal(view.find(item => item.id === 'ash-armor').quantity, 2);
  const orphan = view.find(item => item.id === 'removed-legacy-item');
  assert.equal(orphan.orphaned, true);
  assert.equal(orphan.quantity, 3);
  assert.equal(view.some(item => item.id === 'invalid' || item.id === 'fractional'), false);
});

test('inventory view does not mutate ownership, catalog or equipment state', () => {
  const owned = { 'ember-sword': 1 };
  const state = equipment.createState({ equipped: { weapon: 'ember-sword' } });
  const before = JSON.stringify({ owned, state, catalog });
  equipment.getInventoryView(catalog, owned, state);
  assert.equal(JSON.stringify({ owned, state, catalog }), before);
});

