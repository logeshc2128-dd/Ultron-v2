ULTRON PWA v2.0 — Phase 1 (Core Architecture Upgrade)

WHAT THIS BUILD ADDS OVER v0.1
- app.js split into focused modules under js/: intents.js (command
  recognition), actions.js (response/action building), voice.js
  (speech-to-text), speech.js (text-to-speech), history.js, settings.js,
  ui.js (safe DOM rendering) and utils.js (shared helpers).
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
  sw.js), calls skipWaiting()/clients.claim() for faster updates, and
  notifies the user in-app when a new version has taken over.

WHAT THIS BUILD STILL DOES NOT DO (unchanged limitations)
- No AI model or natural-language understanding — commands are still
  pattern-matched locally.
- No contacts lookup, no native Android control (calls/Bluetooth/
  Wi-Fi/flashlight/etc.) — those require Phase 5's native bridge.
- No trading data or market features — that's Phase 3.
- Tamil voice input/output depends entirely on language and speech
  packs already installed on the user's device; availability varies by
  phone and Android version and cannot be guaranteed by this app.

FILE STRUCTURE
  index.html
  styles.css
  app.js
  sw.js
  manifest.webmanifest
  icon.svg
  js/
    utils.js
    intents.js
    actions.js
    voice.js
    speech.js
    history.js
    settings.js
    ui.js
  test/
    run-tests.mjs   (dev-only: not needed for deployment, safe to omit)

DEPLOY WITH GITHUB PAGES
1. Extract this ZIP, keeping the js/ subfolder intact.
2. In GitHub, create (or reuse) a PUBLIC repository, e.g. ultron-pwa.
3. Upload the CONTENTS of this folder to the repository root, preserving
   the js/ subfolder structure (not flattening it).
4. Open repository Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Select branch main and folder /(root), then Save.
7. Wait for the Pages URL, usually https://YOUR-USERNAME.github.io/ultron-pwa/
8. Open that URL in Chrome on your Nothing Phone.
9. Chrome menu (three dots) > Add to Home screen or Install app.
10. Launch ULTRON from the home screen.

UPDATING AN EXISTING INSTALL
Whenever you change any cached file, bump CACHE_VERSION in sw.js (e.g.
"v2.0.0" -> "v2.0.1") before re-deploying. This forces installed copies
to fetch the new files instead of serving a stale cache. Users will see
an in-app "ULTRON has been updated" message after the new version takes
over; ask them to reload once.

TEST COMMANDS
- help
- open YouTube
- open WhatsApp
- open Settings            (now explains the PWA limitation honestly)
- call 9876543210
- call 04712345678         (landline-style number, now accepted)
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
