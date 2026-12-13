# ULTRON — Codex Project Instructions

You are working on ULTRON, a native Android personal AI assistant. The user has chosen:
- Native Android application
- Full assistant: AI intelligence + permitted phone automation
- Advanced trading: market analysis, chart interpretation, paper trading, and a future broker-integration path
- Wake-word goal: "Hey ULTRON", including supported locked-screen operation
- Free-first development

## Non-negotiable workflow
1. Inspect the entire repository before changing files. Identify the existing PWA and preserve it.
2. Build the native Android app in `/android`; do not break or replace the existing website.
3. Work in small, independently buildable milestones. After each milestone, run Gradle tests/build and report exact results.
4. Do not claim a feature works unless it has been implemented and tested on an emulator or device.
5. Prefer stable, maintained Android APIs and official SDKs. Before choosing dependency/plugin versions, verify current compatibility against official Android/Kotlin/Gradle documentation.
6. Never commit API keys, passwords, signing keys, broker credentials, personal data, or `.env` files. Add safe examples such as `.env.example` only.
7. Never put privileged provider or broker secrets in the Android APK. Use a secure backend for protected credentials.
8. Do not scrape sites, bypass paywalls, evade authentication, or reverse-engineer private endpoints. Use official APIs, licensed feeds, or user-authorized integrations.
9. Ask before adding paid services. Prefer local/offline and free-tier options, but clearly state free-tier limits.
10. Keep user data local by default. Explain what data leaves the device and obtain consent before sending screen captures, voice, files, or trading data to external AI services.

## Product requirements
- ChatGPT-like natural-language chat with conversation context and user-controlled memory.
- Speech-to-text and text-to-speech; Tamil and English support.
- "Hey ULTRON" wake-word research/implementation with a visible, user-controlled microphone foreground service where Android permits.
- Open apps and perform supported actions using Android intents and documented APIs.
- Spotify playback through supported app/deep-link/media-control mechanisms; do not promise arbitrary song playback without Spotify availability, account entitlement, or app support.
- Time, weather, web research, and news via suitable data providers.
- User-authorized screen sharing/capture and image/chart understanding.
- Trading research for NIFTY 50 and NSE stocks: market/news context, candlesticks, support/resistance, EMA 20/50, RSI 14, MACD, volume, multiple timeframes, bullish/bearish/sideways scenarios, risk/reward, alerts, and paper trading.
- Future broker integration only through official broker APIs, explicit user authorization, secure credential handling, and strong order confirmations.
- No autonomous live trading in the initial releases.

## Android and privacy constraints
- Android does not provide unrestricted always-on microphone, screen, notification, or device control.
- Background microphone use must comply with current foreground-service and permission rules, show required ongoing notification, and respect user controls.
- Lock-screen behavior varies by Android version, device policy, and app state. Never promise guaranteed wake-word detection while locked or after the OS kills the process.
- MediaProjection screen capture requires explicit system-mediated user consent and must be clearly indicated.
- Accessibility services must not be used as a hidden general-purpose automation bypass. Use only if a user-facing accessibility feature genuinely requires it and explain the permission.
- Voice matching is not secure biometric authentication. Require device credential/biometric confirmation for sensitive actions.
- Do not silently send screen content, notifications, contacts, microphone audio, or files to an AI provider.

## Trading safety
- Clearly label live, delayed, and historical data with source and timestamp.
- Do not fabricate quotes, news, indicators, or chart readings.
- Distinguish observation from inference. State uncertainty and invalidation conditions.
- Provide educational analysis, not guaranteed predictions.
- Default to paper trading. Do not place live orders unless a future explicit, separately reviewed feature is enabled with user confirmation for every order.
- Calculate position sizing and risk transparently; never imply profit is assured.

## Architecture direction
Use Kotlin + Jetpack Compose for the native UI. Keep modules separated:
- ai/
- voice/
- wakeword/
- device/
- trading/
- charts/
- internet/
- weather/
- memory/
- automation/
- screen/
- security/
- data/

Prefer Room for structured local data, DataStore for preferences, WorkManager for deferrable background work, and documented Android services/APIs where appropriate.

## First task for Codex
1. Inspect the current repository and this `/android` scaffold.
2. Confirm the current Android SDK/Gradle/Kotlin/Compose versions from official documentation and make compatible choices.
3. Make the minimal native app build successfully without modifying the PWA.
4. Add a concise build/test guide.
5. Report what is implemented, what is a placeholder, required permissions, and exact next steps.
