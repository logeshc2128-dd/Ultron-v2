// ULTRON v2.0 — js/voice.js
// Responsibility: VOICE INPUT. Wraps the browser SpeechRecognition API in
// one place so no other module touches it directly. Degrades honestly
// when unsupported rather than pretending to listen.
(function (global) {
  "use strict";

  function VoiceInput(handlers) {
    handlers = handlers || {};
    var SpeechRecognitionImpl = global.SpeechRecognition || global.webkitSpeechRecognition;
    this.supported = Boolean(SpeechRecognitionImpl);
    this.onStart = handlers.onStart || function () {};
    this.onEnd = handlers.onEnd || function () {};
    this.onResult = handlers.onResult || function () {};
    this.onError = handlers.onError || function () {};
    this.recognition = null;
    this.lang = "en-IN";

    if (this.supported) {
      var self = this;
      this.recognition = new SpeechRecognitionImpl();
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
      this.recognition.lang = this.lang;
      this.recognition.onstart = function () {
        self.onStart();
      };
      this.recognition.onend = function () {
        self.onEnd();
      };
      this.recognition.onerror = function (event) {
        self.onError(event.error || "unknown-error");
      };
      this.recognition.onresult = function (event) {
        try {
          var transcript = event.results[0][0].transcript;
          self.onResult(transcript);
        } catch (err) {
          self.onError("result-parse-failed");
        }
      };
    }
  }

  VoiceInput.prototype.setLanguage = function (lang) {
    this.lang = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
  };

  VoiceInput.prototype.start = function () {
    if (!this.supported) {
      this.onError("not-supported");
      return;
    }
    try {
      this.recognition.start();
    } catch (err) {
      // start() throws if recognition is already running or mic
      // permission was denied — surface it instead of failing silently.
      this.onError((err && err.message) || "start-failed");
    }
  };

  global.ULTRON = global.ULTRON || {};
  global.ULTRON.VoiceInput = VoiceInput;
})(typeof window !== "undefined" ? window : globalThis);
