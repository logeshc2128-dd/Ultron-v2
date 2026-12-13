// ULTRON v2.0 — app.js (composition root)
// This file owns DOM wiring and event listeners only. All real logic
// lives in js/*.js, each with a single responsibility:
//   utils.js     — shared helpers
//   intents.js   — command recognition (pure)
//   actions.js   — action execution / response building (pure)
//   voice.js     — speech-to-text (browser API wrapper)
//   speech.js    — text-to-speech (browser API wrapper)
//   history.js   — command history persistence
//   settings.js  — user preference persistence
//   ui.js        — safe DOM rendering
//
// Classic script (not an ES module): index.html loads the eight js/*.js
// files first, each attaching itself to the shared `ULTRON` namespace,
// then loads this file last. No import/export, no bundler, no server
// required — this runs correctly even opened directly via file://.
(function () {
  "use strict";

  var recognizeIntent = ULTRON.intents.recognizeIntent;
  var buildResponse = ULTRON.actions.buildResponse;
  var VoiceInput = ULTRON.VoiceInput;
  var SpeechOutput = ULTRON.SpeechOutput;
  var loadHistory = ULTRON.history.loadHistory;
  var addHistoryEntry = ULTRON.history.addHistoryEntry;
  var clearHistoryEntries = ULTRON.history.clearHistory;
  var loadSettings = ULTRON.settingsStore.loadSettings;
  var saveSettings = ULTRON.settingsStore.saveSettings;
  var renderResponse = ULTRON.ui.renderResponse;
  var renderHistory = ULTRON.ui.renderHistory;

  function el(id) {
    return document.getElementById(id);
  }

  var commandInput = el("command");
  var responseBox = el("response");
  var actionsBox = el("actions");
  var listenBtn = el("listen");
  var listenLabel = el("listenLabel");
  var voiceSupport = el("voiceSupport");

  var historyToggle = el("historyToggle");
  var settingsToggle = el("settingsToggle");
  var historyPanel = el("historyPanel");
  var settingsPanel = el("settingsPanel");
  var historyList = el("historyList");
  var clearHistoryBtn = el("clearHistory");

  var voiceEnabledToggle = el("voiceEnabledToggle");
  var languageSelect = el("languageSelect");
  var rateRange = el("rateRange");
  var rateValueLabel = el("rateValueLabel");

  var settings = loadSettings();
  var speechOutput = new SpeechOutput();

  function recognitionLangFor(language) {
    return language === "ta" ? "ta-IN" : "en-IN";
  }

  function handleCommand(rawText) {
    var text = (rawText || "").trim();
    if (!text) return;

    var result;
    try {
      var intent = recognizeIntent(text);
      result = buildResponse(intent) || {
        message: "ULTRON initialized. Enter a command or tap the microphone.",
        actions: [],
        level: "info"
      };
    } catch (err) {
      // A bug in a command handler must never crash the app or leave the
      // user without feedback — surface a clear, honest error instead.
      console.error("ULTRON command processing failed:", err);
      result = {
        message: "Something went wrong processing that command. Please try again or rephrase it.",
        actions: [],
        level: "error"
      };
    }

    renderResponse(responseBox, actionsBox, result);
    speechOutput.speak(result.message, settings);

    var entries = addHistoryEntry(text, result.message);
    if (!historyPanel.hasAttribute("hidden")) {
      renderHistory(historyList, entries);
    }
  }

  el("send").addEventListener("click", function () {
    handleCommand(commandInput.value);
    commandInput.value = "";
  });

  commandInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") el("send").click();
  });

  document.querySelectorAll("[data-command]").forEach(function (button) {
    button.addEventListener("click", function () {
      handleCommand(button.dataset.command);
    });
  });

  // --- Voice input -----------------------------------------------------

  var voiceInput = new VoiceInput({
    onStart: function () {
      listenLabel.textContent = "LISTENING…";
      listenBtn.disabled = true;
    },
    onEnd: function () {
      listenLabel.textContent = "TAP TO SPEAK";
      listenBtn.disabled = false;
    },
    onResult: function (transcript) {
      commandInput.value = transcript;
      handleCommand(transcript);
    },
    onError: function (errorCode) {
      listenLabel.textContent = "TAP TO SPEAK";
      listenBtn.disabled = false;
      var message =
        errorCode === "not-supported"
          ? "Voice recognition is not available in this browser. Use Chrome and check microphone permission, or type your command."
          : "Voice input error: " + errorCode + ". You can still type a command.";
      renderResponse(responseBox, actionsBox, { message: message, actions: [], level: "warning" });
    }
  });

  voiceSupport.textContent = voiceInput.supported
    ? "VOICE INPUT AVAILABLE"
    : "VOICE INPUT NOT AVAILABLE IN THIS BROWSER";
  listenBtn.addEventListener("click", function () {
    voiceInput.start();
  });

  // --- History / settings panels ---------------------------------------

  historyToggle.addEventListener("click", function () {
    var isHidden = historyPanel.hasAttribute("hidden");
    settingsPanel.setAttribute("hidden", "");
    if (isHidden) {
      historyPanel.removeAttribute("hidden");
      renderHistory(historyList, loadHistory());
    } else {
      historyPanel.setAttribute("hidden", "");
    }
  });

  settingsToggle.addEventListener("click", function () {
    var isHidden = settingsPanel.hasAttribute("hidden");
    historyPanel.setAttribute("hidden", "");
    if (isHidden) {
      settingsPanel.removeAttribute("hidden");
    } else {
      settingsPanel.setAttribute("hidden", "");
    }
  });

  clearHistoryBtn.addEventListener("click", function () {
    clearHistoryEntries();
    renderHistory(historyList, []);
  });

  // --- Settings bindings -------------------------------------------------

  function applySettingsToUI() {
    voiceEnabledToggle.checked = settings.voiceEnabled;
    languageSelect.value = settings.language;
    rateRange.value = String(settings.rate);
    rateValueLabel.textContent = Number(settings.rate).toFixed(2) + "×";
    voiceInput.setLanguage(recognitionLangFor(settings.language));
  }

  voiceEnabledToggle.addEventListener("change", function () {
    settings = Object.assign({}, settings, { voiceEnabled: voiceEnabledToggle.checked });
    saveSettings(settings);
  });

  languageSelect.addEventListener("change", function () {
    settings = Object.assign({}, settings, { language: languageSelect.value });
    saveSettings(settings);
    voiceInput.setLanguage(recognitionLangFor(settings.language));
  });

  rateRange.addEventListener("input", function () {
    settings = Object.assign({}, settings, { rate: parseFloat(rateRange.value) });
    rateValueLabel.textContent = settings.rate.toFixed(2) + "×";
    saveSettings(settings);
  });

  applySettingsToUI();
  renderHistory(historyList, loadHistory());

  // --- Service worker registration + update notice ----------------------

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function (err) {
        console.warn("ULTRON service worker registration failed:", err);
      });
    });
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      renderResponse(responseBox, actionsBox, {
        message: "ULTRON has been updated. Reload to use the latest version.",
        actions: [],
        level: "info"
      });
    });
  }
})();
