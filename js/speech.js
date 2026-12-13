// ULTRON v2.0 — js/speech.js
// Responsibility: SPEECH OUTPUT. Wraps window.speechSynthesis in one
// place, applying the user's voice/language/rate preferences. Fails
// silently to the console only — never breaks the on-screen response if
// TTS is unavailable.
(function (global) {
  "use strict";

  var RECOGNITION_LANG_MAP = { en: "en-IN", ta: "ta-IN" };

  function SpeechOutput() {
    this.supported = "speechSynthesis" in global;
  }

  SpeechOutput.prototype.speak = function (text, options) {
    options = options || {};
    var voiceEnabled = options.voiceEnabled !== false;
    var language = options.language || "en";
    var rate = options.rate || 1;

    if (!this.supported || !voiceEnabled || !text) return;
    try {
      global.speechSynthesis.cancel();
      var utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = RECOGNITION_LANG_MAP[language] || "en-IN";
      utterance.rate = Math.min(1.6, Math.max(0.6, Number(rate) || 1));
      utterance.pitch = 0.92;
      global.speechSynthesis.speak(utterance);
    } catch (err) {
      // Speech failing must never block the visible text response.
      console.warn("ULTRON speech output failed:", err);
    }
  };

  SpeechOutput.prototype.stop = function () {
    if (this.supported) {
      global.speechSynthesis.cancel();
    }
  };

  global.ULTRON = global.ULTRON || {};
  global.ULTRON.SpeechOutput = SpeechOutput;
})(typeof window !== "undefined" ? window : globalThis);
