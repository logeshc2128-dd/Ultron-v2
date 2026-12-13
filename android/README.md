# ULTRON — Native Android starter for Codex

This package is a **starter scaffold and implementation brief**, not a finished AI assistant.

## User's target
ULTRON is intended to become a personal Android AI assistant inspired by JARVIS:
- natural conversation and question answering
- voice interaction and a user-controlled "Hey ULTRON" wake-word path
- permitted Android app/device actions
- Spotify and other app integrations
- time, weather, internet research and news
- consent-based screen/chart understanding
- NIFTY 50/NSE trading research, chart analysis and paper trading
- user-controlled memory and background tasks

## Repository placement
Extract this package and copy its `android/` directory and `AGENTS.md` into the root of the existing `Ultron-v2` repository. Keep the existing PWA files and folders unchanged.

## Important
The scaffold intentionally does not contain API keys, broker credentials, a wake-word model, a live market-data subscription, or live order execution. Codex must implement these in reviewed stages. A public GitHub repository must never contain secrets.

## Suggested Codex first prompt
> Read AGENTS.md and android/README.md. Inspect the whole repository, including the existing PWA and this Android scaffold. Do not modify the PWA. Verify current official Android/Gradle/Kotlin compatibility, then make the smallest native Android app build successfully. Run tests/build and report exact results. Do not implement fake AI, fake live market data, or pretend wake-word/background features are complete.

## Reality check
A reliable, unrestricted assistant that always listens while the phone is locked is not guaranteed by Android. Wake-word operation must be designed around Android's current microphone foreground-service rules, visible notification, battery restrictions, and user consent. Some actions will require unlocking or confirmation.
