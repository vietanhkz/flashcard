'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ReMindEquipment = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SLOTS = Object.freeze(['weapon', 'armor', 'charm', 'companion']);

  function createState(seed) {
    const source = seed && typeof seed === 'object' && !Array.isArray(seed) ? seed : {};
    const equipped = {};
    for (const slot of SLOTS) {
      const value = source.equipped?.[slot];
      equipped[slot] = typeof value === 'string' && value ? value : null;
    }
    return {
      schemaVersion: 1,
      equipped,
      revision: Math.max(0, Math.floor(Number(source.revision) || 0))
    };
  }

  function validateCatalog(catalog) {
    if (!Array.isArray(catalog)) throw new TypeError('Danh mục trang bị phải là một mảng.');
    const ids = new Set();
    for (const item of catalog) {
      if (!item || typeof item.id !== 'string' || !item.id.trim()) {
        throw new TypeError('Mỗi trang bị cần có id hợp lệ.');
      }
      if (ids.has(item.id)) throw new TypeError('ID trang bị bị trùng: ' + item.id);
      ids.add(item.id);
      if (!SLOTS.includes(item.slot)) throw new TypeError('Ô trang bị không hợp lệ cho ' + item.id + '.');
      if (item.stats != null && (typeof item.stats !== 'object' || Array.isArray(item.stats))) {
        throw new TypeError('Chỉ số trang bị phải là một object.');
      }
      for (const [key, value] of Object.entries(item.stats || {})) {
        if (!Number.isFinite(Number(value))) throw new TypeError('Chỉ số ' + key + ' phải là số hữu hạn.');
      }
    }
    return true;
  }

  function equip(state, itemId, catalog, owned) {
    validateCatalog(catalog);
    if (!state || typeof state !== 'object') throw new TypeError('Thiếu trạng thái trang bị.');
    if (!owned || typeof owned !== 'object' || Array.isArray(owned)) {
      return { ok: false, reason: 'missing-ownership' };
    }
    const item = catalog.find(entry => entry.id === itemId);
    if (!item) return { ok: false, reason: 'unknown-item' };
    if (!(Number(owned[itemId]) > 0)) return { ok: false, reason: 'not-owned' };
    if (!state.equipped || typeof state.equipped !== 'object') state.equipped = {};
    const previous = state.equipped[item.slot] || null;
    if (previous === itemId) return { ok: true, changed: false, slot: item.slot, itemId, previous };
    state.equipped[item.slot] = itemId;
    state.revision = Math.max(0, Math.floor(Number(state.revision) || 0)) + 1;
    return { ok: true, changed: true, slot: item.slot, itemId, previous };
  }

  function unequip(state, slot) {
    if (!SLOTS.includes(slot)) return { ok: false, reason: 'unknown-slot' };
    if (!state || typeof state !== 'object') throw new TypeError('Thiếu trạng thái trang bị.');
    if (!state.equipped || typeof state.equipped !== 'object') state.equipped = {};
    const previous = state.equipped[slot] || null;
    if (!previous) return { ok: true, changed: false, slot, previous: null };
    state.equipped[slot] = null;
    state.revision = Math.max(0, Math.floor(Number(state.revision) || 0)) + 1;
    return { ok: true, changed: true, slot, previous };
  }

  function getLoadoutView(state, catalog, owned) {
    validateCatalog(catalog);
    const inventory = owned && typeof owned === 'object' && !Array.isArray(owned) ? owned : {};
    const byId = new Map(catalog.map(item => [item.id, item]));
    return SLOTS.map(slot => {
      const equippedId = state?.equipped?.[slot] || null;
      const equippedItem = equippedId ? byId.get(equippedId) : null;
      const items = catalog
        .filter(item => item.slot === slot)
        .map(item => ({
          id: item.id,
          name: typeof item.name === 'string' && item.name.trim() ? item.name : item.id,
          rarity: typeof item.rarity === 'string' ? item.rarity : null,
          description: typeof item.description === 'string' ? item.description : '',
          stats: { ...(item.stats || {}) },
          ownedCount: Math.max(0, Math.floor(Number(inventory[item.id]) || 0)),
          equipped: item.id === equippedId
        }));
      return {
        slot,
        equipped: equippedItem ? {
          id: equippedItem.id,
          name: typeof equippedItem.name === 'string' && equippedItem.name.trim() ? equippedItem.name : equippedItem.id
        } : null,
        items
      };
    });
  }


  function getInventoryView(catalog, owned, state) {
    validateCatalog(catalog);
    const inventory = owned && typeof owned === 'object' && !Array.isArray(owned) ? owned : {};
    const byId = new Map(catalog.map(item => [item.id, item]));
    const entries = [];
    for (const [id, rawCount] of Object.entries(inventory)) {
      const count = Number(rawCount);
      if (!Number.isSafeInteger(count) || count < 0) continue;
      if (count === 0) continue;
      const item = byId.get(id);
      entries.push({
        id,
        name: item && typeof item.name === 'string' && item.name.trim() ? item.name : (item ? id : 'Vật phẩm chưa nhận diện'),
        slot: item?.slot || 'unknown',
        rarity: typeof item?.rarity === 'string' ? item.rarity : null,
        description: typeof item?.description === 'string' ? item.description : '',
        stats: item ? { ...(item.stats || {}) } : {},
        quantity: count,
        equipped: Boolean(item && state?.equipped?.[item.slot] === id),
        orphaned: !item
      });
    }
    entries.sort((a, b) => Number(b.equipped) - Number(a.equipped) || a.slot.localeCompare(b.slot) || a.name.localeCompare(b.name));
    return entries;
  }

  function getBonuses(state, catalog) {
    validateCatalog(catalog);
    const byId = new Map(catalog.map(item => [item.id, item]));
    const totals = {};
    const equippedItems = [];
    for (const slot of SLOTS) {
      const id = state?.equipped?.[slot];
      const item = id ? byId.get(id) : null;
      if (!item || item.slot !== slot) continue;
      equippedItems.push(item.id);
      for (const [key, value] of Object.entries(item.stats || {})) {
        totals[key] = (totals[key] || 0) + Number(value);
      }
    }
    return { equippedItems, totals };
  }

  return { SLOTS, createState, validateCatalog, equip, unequip, getBonuses, getLoadoutView, getInventoryView };
});
