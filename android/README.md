# ULTRON Android app

Native Android application scaffold. Existing PWA remains at repository root and must not be broken.

## Planned milestones
1. Native Compose shell and build pipeline.
2. AI chat backend abstraction and secure provider configuration.
3. Speech input/output.
4. Wake-word feasibility prototype with explicit foreground service and user controls.
5. Android intents and supported app integrations.
6. Weather, time, web/news provider integrations.
7. Consent-based screen capture and chart/image understanding.
8. Trading data pipeline, technical indicators, news context and paper trading.
9. Background tasks, memory controls, security review and device testing.

## Build
Open this `android/` directory in Android Studio, or use a compatible Gradle installation:
```bash
gradle assembleDebug
gradle test
```
The Gradle plugin/dependency versions are deliberately left for Codex to verify against current official compatibility documentation before first build.

## Do not
- add API keys to source control
- claim wake-word works in the background until tested on the target phone
- use unlicensed market data or scrape TradingView/private broker endpoints
- enable live order placement in the initial version
