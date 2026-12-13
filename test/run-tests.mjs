// Test harness for the shipped classic-script files.
// This loads the ACTUAL js/utils.js, js/intents.js, js/actions.js,
// js/history.js and js/settings.js files from disk into a simulated
// browser global scope (via Node's vm module) and exercises them exactly
// as a real page would — this is not a reimplementation, it is the real
// shipped code under test.

import vm from "node:vm";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..");

// --- Minimal fake browser globals -------------------------------------

function makeFakeLocalStorage() {
  const store = new Map();
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key)
  };
}

const sandbox = {
  console,
  Date,
  RegExp,
  Math,
  JSON,
  Object,
  localStorage: makeFakeLocalStorage(),
  window: undefined // force the (typeof window !== "undefined" ? window : globalThis) branch to globalThis
};
vm.createContext(sandbox);

function loadScript(relPath) {
  const code = fs.readFileSync(path.join(projectRoot, relPath), "utf8");
  vm.runInContext(code, sandbox, { filename: relPath });
}

loadScript("js/utils.js");
loadScript("js/intents.js");
loadScript("js/actions.js");
loadScript("js/history.js");
loadScript("js/settings.js");

const recognizeIntent = sandbox.ULTRON.intents.recognizeIntent;
const buildResponse = sandbox.ULTRON.actions.buildResponse;
const historyModule = sandbox.ULTRON.history;
const settingsModule = sandbox.ULTRON.settingsStore;

let pass = 0;
let fail = 0;

function run(label, fn) {
  try {
    fn();
    console.log("PASS  " + label);
    pass++;
  } catch (err) {
    console.log("FAIL  " + label + " — " + err.message);
    fail++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

// --- Original v0.1 README test commands (regression check) -----------

run("help", () => {
  const i = recognizeIntent("help");
  const r = buildResponse(i);
  assert(i.type === "help", "expected help intent");
  assert(r.level === "info", "expected info level");
});

run("open YouTube", () => {
  const i = recognizeIntent("open YouTube");
  const r = buildResponse(i);
  assert(i.type === "open_destination" && i.destination.id === "youtube", "expected youtube destination");
  assert(r.actions[0].href === "https://www.youtube.com", "expected youtube url");
});

run("open WhatsApp", () => {
  const i = recognizeIntent("open WhatsApp");
  assert(i.type === "open_destination" && i.destination.id === "whatsapp", "expected whatsapp destination");
});

run("call 9876543210", () => {
  const i = recognizeIntent("call 9876543210");
  const r = buildResponse(i);
  assert(i.type === "call" && i.number === "9876543210", "expected valid call intent");
  assert(r.actions[0].href === "tel:9876543210", "expected tel link");
});

run("WhatsApp +919876543210 Hello from ULTRON", () => {
  const i = recognizeIntent("WhatsApp +919876543210 Hello from ULTRON");
  const r = buildResponse(i);
  assert(i.type === "whatsapp" && i.number === "+919876543210", "expected whatsapp intent");
  assert(r.actions[0].href.startsWith("https://wa.me/919876543210?text="), "expected wa.me url without leading +");
  assert(r.actions[0].href.includes("Hello%20from%20ULTRON"), "expected encoded message");
});

run("what time is it", () => {
  assert(recognizeIntent("what time is it").type === "time", "expected time intent");
});

run("what is the date", () => {
  assert(recognizeIntent("what is the date").type === "date", "expected date intent");
});

// --- Bug fixes from Phase 1 ---------------------------------------------

run("open Settings — explicit honest limitation, not a silent fallback", () => {
  const i = recognizeIntent("open Settings");
  const r = buildResponse(i);
  assert(i.type === "settings_unavailable", "expected explicit settings_unavailable intent");
  assert(r.level === "warning", "expected warning level");
  assert(r.message.toLowerCase().includes("native"), "expected explanation mentioning native app requirement");
});

run("call with landline leading zero now accepted", () => {
  assert(recognizeIntent("call 04712345678").type === "call", "expected valid call intent for landline-style number");
});

run("word-boundary fix: 'sometimes' must not match 'time'", () => {
  assert(recognizeIntent("remind me sometimes").type === "unknown", "expected unknown intent, not a false time match");
});

run("word-boundary fix: destination keyword inside unrelated word", () => {
  assert(recognizeIntent("open instagrammer").type === "unknown", "expected unknown intent, not a false instagram match");
});

run("greeting", () => {
  assert(recognizeIntent("hey ultron").type === "greeting", "expected greeting intent");
});

run("invalid call number", () => {
  const i = recognizeIntent("call abc");
  const r = buildResponse(i);
  assert(i.type === "call_invalid", "expected call_invalid intent");
  assert(r.level === "warning", "expected warning level");
});

run("invalid whatsapp format", () => {
  assert(recognizeIntent("whatsapp hello there").type === "whatsapp_invalid", "expected whatsapp_invalid intent");
});

run("unknown fallback still works", () => {
  const i = recognizeIntent("analyse NIFTY");
  const r = buildResponse(i);
  assert(i.type === "unknown", "expected unknown intent (trading not yet connected)");
  assert(r.message.includes("NIFTY"), "expected echoed text in fallback message");
});

run("empty input produces no response object", () => {
  const i = recognizeIntent("   ");
  assert(i.type === "empty", "expected empty intent");
  assert(buildResponse(i) === null, "expected null response for empty input");
});

// --- Persistence modules (history.js, settings.js) ----------------------

run("history: add, persist, clear via real localStorage-backed module", () => {
  historyModule.clearHistory();
  assert(historyModule.loadHistory().length === 0, "expected empty history after clear");
  const after = historyModule.addHistoryEntry("help", "I can open supported apps...");
  assert(after.length === 1, "expected one entry after add");
  assert(historyModule.loadHistory()[0].input === "help", "expected persisted entry to round-trip");
  historyModule.clearHistory();
  assert(historyModule.loadHistory().length === 0, "expected empty history after second clear");
});

run("settings: defaults load, save and round-trip via real localStorage-backed module", () => {
  const defaults = settingsModule.loadSettings();
  assert(defaults.voiceEnabled === true && defaults.language === "en" && defaults.rate === 1, "expected defaults");
  settingsModule.saveSettings({ voiceEnabled: false, language: "ta", rate: 1.25 });
  const reloaded = settingsModule.loadSettings();
  assert(reloaded.voiceEnabled === false && reloaded.language === "ta" && reloaded.rate === 1.25, "expected saved settings to round-trip");
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail > 0 ? 1 : 0);
