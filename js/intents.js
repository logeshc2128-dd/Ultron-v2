// ULTRON v2.0 — js/intents.js
// Responsibility: command RECOGNITION only. Turns raw text into a
// structured intent object. Never touches the DOM, never speaks, never
// navigates, never executes anything — that's actions.js's job.
// Classic script: depends on ULTRON.utils (load utils.js first).
(function (global) {
  "use strict";

  var utils = global.ULTRON.utils;
  var wordMatch = utils.wordMatch;
  var cleanNumber = utils.cleanNumber;
  var isValidPhoneNumber = utils.isValidPhoneNumber;

  var DESTINATIONS = [
    { id: "youtube", keys: ["youtube"], name: "YouTube", url: "https://www.youtube.com" },
    { id: "whatsapp", keys: ["whatsapp"], name: "WhatsApp", url: "https://wa.me/" },
    { id: "gmail", keys: ["gmail"], name: "Gmail", url: "https://mail.google.com" },
    { id: "maps", keys: ["google maps", "maps"], name: "Google Maps", url: "https://maps.google.com" },
    { id: "instagram", keys: ["instagram"], name: "Instagram", url: "https://www.instagram.com" },
    { id: "chatgpt", keys: ["chatgpt"], name: "ChatGPT", url: "https://chatgpt.com" },
    { id: "google", keys: ["google"], name: "Google", url: "https://www.google.com" }
  ];

  var OPEN_VERBS = ["open", "launch", "go to"];

  function recognizeIntent(rawText) {
    var text = (rawText || "").trim();
    var lower = text.toLowerCase();

    if (!text) {
      return { type: "empty" };
    }

    if (/^(hi|hello|hey)( ultron)?[.! ]*$/.test(lower)) {
      return { type: "greeting" };
    }

    if (lower === "help" || wordMatch(lower, "what can you do")) {
      return { type: "help" };
    }

    if (lower.indexOf("call ") === 0) {
      var raw = text.slice(5);
      var number = cleanNumber(raw);
      if (!isValidPhoneNumber(number)) {
        return { type: "call_invalid" };
      }
      return { type: "call", number: number };
    }

    // "open Settings" has no web destination — a PWA cannot open Android's
    // system settings. Handle it explicitly instead of letting it silently
    // fall through to the generic "unknown command" response, which would
    // misleadingly suggest ULTRON just didn't recognize the words.
    var hasOpenVerbForSettings = OPEN_VERBS.some(function (verb) {
      return lower.indexOf(verb + " ") === 0;
    });
    if (hasOpenVerbForSettings && wordMatch(lower, "settings")) {
      return { type: "settings_unavailable" };
    }

    var whatsappMatch = text.match(/^(message whatsapp|whatsapp)\s+(.*)$/i);
    if (whatsappMatch) {
      var rest = whatsappMatch[2];
      var numberAndMessage = rest.match(/^(\+?\d[\d\s-]{5,})\s*(.*)$/);
      if (!numberAndMessage) {
        return { type: "whatsapp_invalid" };
      }
      var waNumber = cleanNumber(numberAndMessage[1]);
      if (!isValidPhoneNumber(waNumber)) {
        return { type: "whatsapp_invalid" };
      }
      return { type: "whatsapp", number: waNumber, message: numberAndMessage[2] || "" };
    }

    // Requires BOTH an open-style verb AND a whole-word destination match.
    // v0.1 used substring includes(), which risked accidental routing
    // (e.g. a word that merely contained a destination keyword as a
    // fragment, like "instagrammer" matching "instagram").
    var hasOpenVerb = OPEN_VERBS.some(function (verb) {
      return lower.indexOf(verb + " ") === 0;
    });
    if (hasOpenVerb) {
      var destination = null;
      for (var i = 0; i < DESTINATIONS.length; i++) {
        var dest = DESTINATIONS[i];
        var matched = dest.keys.some(function (key) {
          return wordMatch(lower, key);
        });
        if (matched) {
          destination = dest;
          break;
        }
      }
      if (destination) {
        return { type: "open_destination", destination: destination };
      }
    }

    if (wordMatch(lower, "time")) {
      return { type: "time" };
    }
    if (wordMatch(lower, "date")) {
      return { type: "date" };
    }

    return { type: "unknown", text: text };
  }

  global.ULTRON.intents = {
    DESTINATIONS: DESTINATIONS,
    recognizeIntent: recognizeIntent
  };
})(typeof window !== "undefined" ? window : globalThis);
