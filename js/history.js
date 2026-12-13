// ULTRON v2.0 — js/history.js
// Responsibility: persist a bounded local command/response history.
// Stored only on-device (localStorage) — nothing is ever uploaded.
(function (global) {
  "use strict";

  var STORAGE_KEY = "ultron.history.v1";
  var MAX_ENTRIES = 50;

  function loadHistory() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn("ULTRON could not read history:", err);
      return [];
    }
  }

  function addHistoryEntry(input, message) {
    var entries = loadHistory();
    entries.unshift({
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      time: new Date().toISOString(),
      input: input,
      message: message
    });
    var trimmed = entries.slice(0, MAX_ENTRIES);
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch (err) {
      console.warn("ULTRON could not save history:", err);
    }
    return trimmed;
  }

  function clearHistory() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn("ULTRON could not clear history:", err);
    }
  }

  global.ULTRON = global.ULTRON || {};
  global.ULTRON.history = {
    loadHistory: loadHistory,
    addHistoryEntry: addHistoryEntry,
    clearHistory: clearHistory
  };
})(typeof window !== "undefined" ? window : globalThis);
