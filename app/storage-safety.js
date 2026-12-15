'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.ReMindStorage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const CURRENT_SCHEMA = 4;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function create(storage, key) {
    const backupKey = key + '.pre-v4-backup';
    let backupRequired = false;
    let backupReady = true;

    function preserve(raw) {
      if (raw == null) return true;
      try {
        const existing = storage.getItem(backupKey);
        if (existing != null) return existing === raw || existing.length > 0;
        storage.setItem(backupKey, raw);
        return storage.getItem(backupKey) === raw;
      } catch {
        return false;
      }
    }

    function load(fallback) {
      let raw;
      try {
        raw = storage.getItem(key);
      } catch {
        backupRequired = true;
        backupReady = false;
        return clone(fallback);
      }

      if (raw == null) {
        const fresh = clone(fallback);
        fresh.schemaVersion = CURRENT_SCHEMA;
        return fresh;
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        backupRequired = true;
        backupReady = preserve(raw);
        return clone(fallback);
      }

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        backupRequired = true;
        backupReady = preserve(raw);
        return clone(fallback);
      }

      const version = Number(parsed.schemaVersion) || 0;
      if (version < CURRENT_SCHEMA) {
        backupRequired = true;
        backupReady = preserve(raw);
        if (backupReady) parsed.schemaVersion = CURRENT_SCHEMA;
      }
      return parsed;
    }

    function save(value) {
      try {
        if (backupRequired && !backupReady) {
          backupReady = preserve(storage.getItem(key));
          if (!backupReady) return false;
        }
        const previous = storage.getItem(key);
        const serialized = JSON.stringify(value);
        storage.setItem(key, serialized);
        if (storage.getItem(key) !== serialized) {
          if (previous == null) storage.removeItem(key);
          else storage.setItem(key, previous);
          return false;
        }
        return true;
      } catch {
        return false;
      }
    }

    return { load, save, backupKey };
  }

  return { CURRENT_SCHEMA, create };
});
