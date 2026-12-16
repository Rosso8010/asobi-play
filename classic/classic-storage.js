// The two editions share an origin. Keep classic saves out of the current
// edition's storage, including key enumeration for export and restore.
(function () {
  'use strict';
  const prefix = 'classic-1109:';
  const keys = () => Object.keys(window.localStorage)
    .filter(key => key.startsWith(prefix)).map(key => key.slice(prefix.length));
  window.classicStorage = {
    get length() { return keys().length; },
    key(i) { return keys()[i] ?? null; },
    getItem(key) { return window.localStorage.getItem(prefix + key); },
    setItem(key, value) { window.localStorage.setItem(prefix + key, value); },
    removeItem(key) { window.localStorage.removeItem(prefix + key); }
  };
  window.classicDB = {
    open(name, version) { return window.indexedDB.open(prefix + name, version); }
  };
})();
