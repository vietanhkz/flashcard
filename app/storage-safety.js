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

  function create(storage, key, schemaVersion = CURRENT_SCHEMA) {
    const activeSchema = Math.max(1, Math.floor(Number(schemaVersion) || CURRENT_SCHEMA));
    const backupKey = key + '.pre-v' + activeSchema + '-backup';
    const pendingKey = key + '.v' + activeSchema + '-pending';
    const legacyPendingKey = key + '.v4-pending';
    const futurePendingKey = key + '.future-pending';
    const isValidPending = value => isRecord(value) && Number(value.schemaVersion) === activeSchema;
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
      try {
        const candidates = [...new Set([pendingKey, futurePendingKey, legacyPendingKey])];
        let pending = null, sourceKey = null;
        for (const candidate of candidates) {
          const value = storage.getItem(candidate);
          if (value == null) continue;
          let parsed;
          try { parsed = JSON.parse(value); }
          catch { storage.removeItem(candidate); continue; }
          const pendingVersion = Number(parsed.schemaVersion) || 0;
          if (pendingVersion > activeSchema) {
            if (candidate === pendingKey) {
              try {
                const existingFuture = storage.getItem(futurePendingKey);
                if (existingFuture == null) storage.setItem(futurePendingKey, value);
                if (storage.getItem(futurePendingKey) === value) storage.removeItem(pendingKey);
                else futurePendingProtected = true;
              } catch {
                futurePendingProtected = true;
              }
            }
            return raw;
          }
          if (!isValidPending(parsed)) {
            storage.removeItem(candidate);
            continue;
          }
          pending = value;
          sourceKey = candidate;
          break;
        }
        if (pending == null) return raw;
        if (!preserve(raw)) return raw;
        storage.setItem(key, pending);
        if (storage.getItem(key) !== pending) return raw;
        storage.removeItem(sourceKey);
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
        fresh.schemaVersion = activeSchema;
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
      if (version < activeSchema) {
        backupRequired = true;
        backupReady = preserve(raw);
        if (backupReady) parsed.schemaVersion = activeSchema;
      }
      return parsed;
    }

    function save(value) {
      if (futurePendingProtected) {
        try {
          const staged = storage.getItem(pendingKey);
          if (staged != null) {
            const existingFuture = storage.getItem(futurePendingKey);
            if (existingFuture == null) storage.setItem(futurePendingKey, staged);
            if (storage.getItem(futurePendingKey) !== staged) return false;
            storage.removeItem(pendingKey);
          }
          futurePendingProtected = false;
        } catch {
          return false;
        }
      }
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
