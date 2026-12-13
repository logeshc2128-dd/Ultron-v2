// ULTRON v2.0 — composition root
// This file owns DOM wiring and event listeners only. All real logic
// lives in ./js/*.js, each with a single responsibility:
//   intents.js   — command recognition (pure)
//   actions.js   — action execution / response building (pure)
//   voice.js     — speech-to-text (browser API wrapper)
//   speech.js    — text-to-speech (browser API wrapper)
//   history.js   — command history persistence
//   settings.js  — user preference persistence
//   ui.js        — safe DOM rendering

import { recognizeIntent } from "./js/intents.js";
import { buildResponse } from "./js/actions.js";
import { VoiceInput } from "./js/voice.js";
import { SpeechOutput } from "./js/speech.js";
import { loadHistory, addHistoryEntry, clearHistory } from "./js/history.js";
import { loadSettings, saveSettings } from "./js/settings.js";
import { renderResponse, renderHistory } from "./js/ui.js";

const el = id => document.getElementById(id);

const commandInput = el("command");
const responseBox = el("response");
const actionsBox = el("actions");
const listenBtn = el("listen");
const listenLabel = el("listenLabel");
const voiceSupport = el("voiceSupport");

const historyToggle = el("historyToggle");
const settingsToggle = el("settingsToggle");
const historyPanel = el("historyPanel");
const settingsPanel = el("settingsPanel");
const historyList = el("historyList");
const clearHistoryBtn = el("clearHistory");

const voiceEnabledToggle = el("voiceEnabledToggle");
const languageSelect = el("languageSelect");
const rateRange = el("rateRange");
const rateValueLabel = el("rateValueLabel");

let settings = loadSettings();
const speechOutput = new SpeechOutput();

function recognitionLangFor(language) {
  return language === "ta" ? "ta-IN" : "en-IN";
}

function handleCommand(rawText) {
  const text = (rawText || "").trim();
  if (!text) return;

  let result;
  try {
    const intent = recognizeIntent(text);
    result =
      buildResponse(intent) || {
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

  const entries = addHistoryEntry(text, result.message);
  if (!historyPanel.hasAttribute("hidden")) {
    renderHistory(historyList, entries);
  }
}

el("send").addEventListener("click", () => {
  handleCommand(commandInput.value);
  commandInput.value = "";
});

commandInput.addEventListener("keydown", e => {
  if (e.key === "Enter") el("send").click();
});

document.querySelectorAll("[data-command]").forEach(button => {
  button.addEventListener("click", () => handleCommand(button.dataset.command));
});

// --- Voice input -----------------------------------------------------

const voiceInput = new VoiceInput({
  onStart: () => {
    listenLabel.textContent = "LISTENING…";
    listenBtn.disabled = true;
  },
  onEnd: () => {
    listenLabel.textContent = "TAP TO SPEAK";
    listenBtn.disabled = false;
  },
  onResult: transcript => {
    commandInput.value = transcript;
    handleCommand(transcript);
  },
  onError: errorCode => {
    listenLabel.textContent = "TAP TO SPEAK";
    listenBtn.disabled = false;
    const message =
      errorCode === "not-supported"
        ? "Voice recognition is not available in this browser. Use Chrome and check microphone permission, or type your command."
        : "Voice input error: " + errorCode + ". You can still type a command.";
    renderResponse(responseBox, actionsBox, { message, actions: [], level: "warning" });
  }
});

voiceSupport.textContent = voiceInput.supported
  ? "VOICE INPUT AVAILABLE"
  : "VOICE INPUT NOT AVAILABLE IN THIS BROWSER";
listenBtn.addEventListener("click", () => voiceInput.start());

// --- History / settings panels ---------------------------------------

historyToggle.addEventListener("click", () => {
  const isHidden = historyPanel.hasAttribute("hidden");
  settingsPanel.setAttribute("hidden", "");
  if (isHidden) {
    historyPanel.removeAttribute("hidden");
    renderHistory(historyList, loadHistory());
  } else {
    historyPanel.setAttribute("hidden", "");
  }
});

settingsToggle.addEventListener("click", () => {
  const isHidden = settingsPanel.hasAttribute("hidden");
  historyPanel.setAttribute("hidden", "");
  if (isHidden) {
    settingsPanel.removeAttribute("hidden");
  } else {
    settingsPanel.setAttribute("hidden", "");
  }
});

clearHistoryBtn.addEventListener("click", () => {
  clearHistory();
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

voiceEnabledToggle.addEventListener("change", () => {
  settings = { ...settings, voiceEnabled: voiceEnabledToggle.checked };
  saveSettings(settings);
});

languageSelect.addEventListener("change", () => {
  settings = { ...settings, language: languageSelect.value };
  saveSettings(settings);
  voiceInput.setLanguage(recognitionLangFor(settings.language));
});

rateRange.addEventListener("input", () => {
  settings = { ...settings, rate: parseFloat(rateRange.value) };
  rateValueLabel.textContent = settings.rate.toFixed(2) + "×";
  saveSettings(settings);
});

applySettingsToUI();
renderHistory(historyList, loadHistory());

// --- Service worker registration + update notice ----------------------

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(err => {
      console.warn("ULTRON service worker registration failed:", err);
    });
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    renderResponse(responseBox, actionsBox, {
      message: "ULTRON has been updated. Reload to use the latest version.",
      actions: [],
      level: "info"
    });
  });
}
