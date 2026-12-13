// Codex: verify and add compatible Android Gradle Plugin and Kotlin plugin
// versions using current official Android/Kotlin documentation before building.
plugins {
    id("com.android.application") version "REPLACE_WITH_VERIFIED_AGP" apply false
    id("org.jetbrains.kotlin.android") version "REPLACE_WITH_VERIFIED_KOTLIN" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "REPLACE_WITH_VERIFIED_KOTLIN" apply false
}
