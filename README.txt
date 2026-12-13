ULTRON PWA v2.0 — Phase 1 (Core Architecture Upgrade) — COMPLETE build

WHAT WENT WRONG IN THE PREVIOUS DELIVERY, AND WHAT CHANGED
The previous Phase 1 zip used ES module syntax (import/export) with
<script type="module" src="app.js">. ES module scripts are blocked by
the browser's CORS rules when a page is opened directly via file://
(e.g. straight from Android's Files app, with no server) — so on a
phone, opening index.html that way ran NO JavaScript at all, with no
visible error. This build fixes that: every js/ file is now a classic
script (no import/export) that attaches itself to a shared `ULTRON`
namespace object, and index.html loads them with plain <script src="...">
tags in dependency order. This works identically whether opened via
file://, a local server, or GitHub Pages.

This zip has also been verified file-by-file before delivery (see TEST
RESULTS below) to confirm the js/ folder and all eight modules it should
contain are actually present and load correctly — this was checked by
extracting the exact zip being delivered and inspecting its contents,
not just the working files before zipping.

FILE STRUCTURE (confirmed present in this zip — see TEST RESULTS)
  index.html
  styles.css
  app.js
  sw.js
  manifest.webmanifest
  icon.svg
  js/
    utils.js       — shared helpers (word-boundary matching, phone number
                      cleaning/validation, date/time formatting)
    intents.js      — command recognition only (text -> structured intent)
    actions.js      — turns an intent into a message + action buttons
    voice.js        — speech-to-text (SpeechRecognition) wrapper
    speech.js       — text-to-speech (speechSynthesis) wrapper
    history.js      — command history persistence (localStorage)
    settings.js     — voice/language/rate preference persistence
    ui.js           — safe DOM rendering (textContent only, never innerHTML
                      with user data, no eval/Function anywhere)
  test/
    run-tests.mjs   — dev-only Node test harness; not needed for
                      deployment, safe to delete or ignore

HOW THE MODULES LOAD (classic scripts, not ES modules)
index.html loads these in order, each attaching to window.ULTRON:
  1. js/utils.js
  2. js/intents.js   (needs ULTRON.utils)
  3. js/actions.js   (needs ULTRON.utils)
  4. js/voice.js
  5. js/speech.js
  6. js/history.js
  7. js/settings.js
  8. js/ui.js
  9. app.js          (needs all of the above; wires up the page)
No bundler, no build step, no npm install required — this is plain,
dependency-ordered <script> tags.

WHAT THIS BUILD ADDS OVER v0.1
- Command recognition, action execution, voice input and speech output
  are now in separate files with a single responsibility each.
- Command history panel (local only, up to 50 entries, clearable).
- Settings panel: spoken responses on/off, language (English/Tamil),
  speech rate slider.
- Word-boundary command matching, replacing substring matching, to stop
  accidental routing (e.g. "sometimes" no longer matches "time").
- Honest handling for "open Settings": explains a PWA cannot open Android
  system settings, instead of silently falling through to a generic
  "I don't understand" reply.
- Centralized, graceful error handling: a bug in a command handler shows
  a clear on-screen message instead of breaking the app.
- Service worker now uses a versioned cache name (CACHE_VERSION in
  sw.js, currently v2.0.1), calls skipWaiting()/clients.claim() for
  faster updates, and notifies the user in-app when a new version has
  taken over.

WHAT THIS BUILD STILL DOES NOT DO (unchanged limitations)
- No AI model or natural-language understanding — commands are still
  pattern-matched locally.
- No contacts lookup, no native Android control (calls/Bluetooth/
  Wi-Fi/flashlight/etc.) — those require Phase 5's native bridge.
- No trading data or market features — that's Phase 3.
- Tamil voice input/output depends entirely on language and speech
  packs already installed on the user's device; availability varies by
  phone and Android version and cannot be guaranteed by this app.

TEST RESULTS (run against the exact files in this zip before delivery)
- 18/18 automated tests passed (test/run-tests.mjs), including every
  original v0.1 command with no regressions, the bug fixes below, and
  round-trip tests of the history and settings persistence modules.
- Verified: every <script src="..."> path in index.html resolves to a
  real file in this zip; every sw.js cache entry exists on disk; no
  js files are missing; no file uses import/export; no file uses
  type="module"; no file uses eval or the Function constructor; the
  only innerHTML uses are hardcoded empty-string clears, never user
  data; HTML tags are balanced; every js/*.js file has valid syntax;
  the classic-script load order in index.html has no forward references
  (each file only reads ULTRON.* properties defined by a file loaded
  earlier).
- Not verifiable outside a real browser: actual mic/speech behavior,
  and offline-after-install behavior. Please test those manually on
  your Nothing Phone after installing.

DEPLOY WITH GITHUB PAGES
1. Extract this ZIP, keeping the js/ subfolder intact (do not flatten
   it — intents.js, actions.js, voice.js, speech.js, history.js,
   settings.js, ui.js and utils.js must all remain inside a js/ folder
   alongside index.html, not loose at the top level).
2. In GitHub, create (or reuse) a PUBLIC repository, e.g. ultron-pwa.
3. Upload the CONTENTS of this folder to the repository root, preserving
   the js/ subfolder structure.
4. Open repository Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Select branch main and folder /(root), then Save.
7. Wait for the Pages URL, usually https://YOUR-USERNAME.github.io/ultron-pwa/
8. Open that URL in Chrome on your Nothing Phone.
9. Chrome menu (three dots) > Add to Home screen or Install app.
10. Launch ULTRON from the home screen.

TESTING LOCALLY ON YOUR PHONE BEFORE DEPLOYING
Because every script here is a classic script (not type="module"), you
can now also just extract this zip to a folder and open index.html
directly from a file manager/Chrome via file:// to try it out — no
server, no deployment needed for a quick check. (Voice recognition and
service-worker install still require either a real deployment over
https, or a local server, since those two specific browser features are
restricted under file:// regardless of script type.)

UPDATING AN EXISTING INSTALL
Whenever you change any cached file, bump CACHE_VERSION in sw.js (e.g.
"v2.0.1" -> "v2.0.2") before re-deploying. This forces installed copies
to fetch the new files instead of serving a stale cache. Users will see
an in-app "ULTRON has been updated" message after the new version takes
over; ask them to reload once.

TEST COMMANDS
- help
- open YouTube
- open WhatsApp
- open Settings            (explains the PWA limitation honestly)
- call 9876543210
- call 04712345678         (landline-style number, accepted)
- WhatsApp +919876543210 Hello from ULTRON
- what time is it
- what is the date
- hey ultron               (greeting)
- call abc                 (invalid number — should warn, not crash)
- whatsapp hello there     (invalid format — should warn, not crash)
- analyse NIFTY            (should give the honest "not connected yet" reply)

PRIVACY
Commands are processed locally in this prototype. Command history and
settings are stored only in this browser's local storage and are never
uploaded. Voice recognition may use your browser/device speech service.
