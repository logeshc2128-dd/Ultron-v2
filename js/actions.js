// ULTRON v2.0 — js/actions.js
// Responsibility: ACTION EXECUTION. Turns a recognized intent (from
// intents.js) into a response (message + action buttons). Never touches
// the DOM directly — ui.js renders whatever this module produces. No
// command here performs a sensitive action automatically: calls,
// WhatsApp messages and app launches always require the user to tap the
// resulting button.
// Classic script: depends on ULTRON.utils (load utils.js first).
(function (global) {
  "use strict";

  var utils = global.ULTRON.utils;
  var nowTimeLabel = utils.nowTimeLabel;
  var todayDateLabel = utils.todayDateLabel;

  function actionButton(label, href) {
    return { label: label, href: href };
  }

  function buildResponse(intent) {
    switch (intent.type) {
      case "empty":
        return null;

      case "greeting":
        return {
          message: "Hello. ULTRON is online. What would you like me to do?",
          actions: [],
          level: "info"
        };

      case "help":
        return {
          message:
            "I can open supported apps and websites, start a call when you provide a phone number, prepare a WhatsApp message, and speak responses. AI reasoning, contacts lookup, messaging automation and trading data are not connected yet.",
          actions: [],
          level: "info"
        };

      case "call":
        return {
          message:
            "I have prepared a call to " +
            intent.number +
            ". Tap the button to open your phone dialler. Review the number before placing the call.",
          actions: [actionButton("OPEN PHONE DIALER", "tel:" + intent.number)],
          level: "info"
        };

      case "call_invalid":
        return {
          message:
            "For this first version, please say or type the phone number after the word call. Contact-name lookup will be added in a native Android version.",
          actions: [],
          level: "warning"
        };

      case "whatsapp": {
        // Strip a single leading '+' only; cleanNumber() already removed
        // every other non-digit character, so this cannot be abused.
        var number = intent.number.replace(/^\+/, "");
        var url =
          "https://wa.me/" + number + (intent.message ? "?text=" + encodeURIComponent(intent.message) : "");
        return {
          message: "I prepared a WhatsApp chat. Review the recipient and message in WhatsApp before sending.",
          actions: [actionButton("OPEN WHATSAPP", url)],
          level: "info"
        };
      }

      case "whatsapp_invalid":
        return {
          message:
            "Use this format: WhatsApp plus country code and number, followed by your message. Example: WhatsApp +919876543210 Hello.",
          actions: [],
          level: "warning"
        };

      case "settings_unavailable":
        return {
          message:
            "Opening Android Settings directly isn't possible from a PWA — browsers don't allow web pages to control system settings. This will work once ULTRON has a native Android companion app or an automation bridge (Phase 5).",
          actions: [],
          level: "warning"
        };

      case "open_destination": {
        var dest = intent.destination;
        return {
          message: "Opening " + dest.name + ". Your browser or installed app may handle the link.",
          actions: [actionButton("OPEN " + dest.name.toUpperCase(), dest.url)],
          level: "info"
        };
      }

      case "time":
        return {
          message:
            "Your phone's current time is " +
            nowTimeLabel() +
            ". For alarms and reminders, use your phone's Clock or Calendar app.",
          actions: [],
          level: "info"
        };

      case "date":
        return {
          message: "Today is " + todayDateLabel() + ".",
          actions: [],
          level: "info"
        };

      case "unknown":
        return {
          message:
            'I heard: "' +
            intent.text +
            '". I don\'t have an AI service or permission to control that action yet. Try "open YouTube", "call 9876543210", or "help".',
          actions: [],
          level: "warning"
        };

      default:
        return {
          message: "Something unexpected happened processing that command. Please try again.",
          actions: [],
          level: "error"
        };
    }
  }

  global.ULTRON.actions = {
    buildResponse: buildResponse
  };
})(typeof window !== "undefined" ? window : globalThis);
