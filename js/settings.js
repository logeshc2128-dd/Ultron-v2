// ULTRON v2.0 — js/settings.js
// Responsibility: persist user preferences for voice, language and
// speech rate. Stored only on-device (localStorage). Exposed as
// ULTRON.settingsStore (not ULTRON.settings) to avoid any confusion with
// an in-memory settings object the app keeps at runtime.
(function (global) {
  "use strict";

  var STORAGE_KEY = "ultron.settings.v1";

  var DEFAULTS = { voiceEnabled: true, language: "en", rate: 1 };

  function loadSettings() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return assign({}, DEFAULTS);
      var parsed = JSON.parse(raw);
      return assign(assign({}, DEFAULTS), parsed);
    } catch (err) {
      console.warn("ULTRON could not read settings, using defaults:", err);
      return assign({}, DEFAULTS);
    }
  }

  function saveSettings(settings) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      console.warn("ULTRON could not save settings:", err);
    }
  }

  function assign(target, source) {
    for (var key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        target[key] = source[key];
      }
    }
    return target;
  }

  global.ULTRON = global.ULTRON || {};
  global.ULTRON.settingsStore = {
    DEFAULTS: DEFAULTS,
    loadSettings: loadSettings,
    saveSettings: saveSettings
  };
})(typeof window !== "undefined" ? window : globalThis);
