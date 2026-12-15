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

  function isRecord(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function isValidPending(value) {
    return isRecord(value) && Number(value.schemaVersion) === CURRENT_SCHEMA;
  }

  function create(storage, key) {
    const backupKey = key + '.pre-v4-backup';
    const pendingKey = key + '.v4-pending';
    const futurePendingKey = key + '.future-pending';
    let futurePendingProtected = false;
    let backupRequired = false;
    let backupReady = true;

    function preserve(raw) {
      if (raw == null) return true;
      try {
        const existing = storage.getItem(backupKey);
        if (existing != null) return existing.length > 0;
        storage.setItem(backupKey, raw);
        return storage.getItem(backupKey) === raw;
      } catch {
        return false;
      }
    }

    function recoverPending(raw) {
      let pending;
      try {
        pending = storage.getItem(pendingKey);
        if (pending == null) return raw;
        const parsed = JSON.parse(pending);
        const pendingVersion = Number(parsed.schemaVersion) || 0;
        if (pendingVersion > CURRENT_SCHEMA) {
          try {
            const existingFuture = storage.getItem(futurePendingKey);
            if (existingFuture == null) storage.setItem(futurePendingKey, pending);
            if (storage.getItem(futurePendingKey) === pending) storage.removeItem(pendingKey);
            else futurePendingProtected = true;
          } catch {
            futurePendingProtected = true;
          }
          return raw;
        }
        if (!isValidPending(parsed)) {
          storage.removeItem(pendingKey);
          return raw;
        }
        if (!preserve(raw)) return raw;
        storage.setItem(key, pending);
        if (storage.getItem(key) !== pending) return raw;
        storage.removeItem(pendingKey);
        return pending;
      } catch {
        return raw;
      }
    }

    function load(fallback) {
      let raw;
      try {
        raw = storage.getItem(key);
        raw = recoverPending(raw);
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

      if (!isRecord(parsed)) {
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
      if (futurePendingProtected) return false;
      let serialized;
      try {
        serialized = JSON.stringify(value);
        if (typeof serialized !== 'string') return false;

        const previous = storage.getItem(key);
        if (backupRequired && !backupReady) {
          backupReady = preserve(previous);
          if (!backupReady) return false;
        }

        // Stage and verify the complete payload before replacing the active record.
        storage.setItem(pendingKey, serialized);
        if (storage.getItem(pendingKey) !== serialized) return false;

        storage.setItem(key, serialized);
        if (storage.getItem(key) !== serialized) {
          if (previous == null) storage.removeItem(key);
          else storage.setItem(key, previous);
          return false;
        }

        storage.removeItem(pendingKey);
        backupRequired = false;
        backupReady = true;
        return true;
      } catch {
        // A verified pending payload is intentionally retained for recovery on next launch.
        return false;
      }
    }

    return { load, save, backupKey, pendingKey, futurePendingKey };
  }

  return { CURRENT_SCHEMA, create };
});
