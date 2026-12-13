// ULTRON v2.0 — js/utils.js
// Shared utility functions. Pure: no DOM access, no side effects.
//
// Classic script, NOT an ES module: no import/export keywords. Instead
// this attaches to a shared `ULTRON` namespace object. ES module scripts
// (<script type="module">) are blocked by the browser's CORS rules when
// a page is opened via file:// (e.g. straight from Android's Files app
// with no server), which silently breaks the whole app. Plain scripts
// have no such restriction, so this pattern keeps the same one-file-per-
// responsibility structure while working everywhere, including file://.
(function (global) {
  "use strict";

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Word-boundary match: fixes the v0.1 bug where lower.includes("time")
  // matched inside words like "sometimes", and destination keywords could
  // trigger from unrelated substrings.
  function wordMatch(text, phrase) {
    var escaped = escapeRegExp(phrase);
    var re = new RegExp("\\b" + escaped + "\\b", "i");
    return re.test(text);
  }

  function cleanNumber(value) {
    return value.replace(/[^\d+]/g, "");
  }

  // Widened from v0.1's 7–15 digit rule to 6–15 so Indian landline numbers
  // with a leading trunk 0 (e.g. 0471xxxxxxx) are accepted too.
  function isValidPhoneNumber(number) {
    return /^\+?\d{6,15}$/.test(number);
  }

  function nowTimeLabel() {
    return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function todayDateLabel() {
    return new Date().toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  global.ULTRON = global.ULTRON || {};
  global.ULTRON.utils = {
    escapeRegExp: escapeRegExp,
    wordMatch: wordMatch,
    cleanNumber: cleanNumber,
    isValidPhoneNumber: isValidPhoneNumber,
    nowTimeLabel: nowTimeLabel,
    todayDateLabel: todayDateLabel
  };
})(typeof window !== "undefined" ? window : globalThis);
