# Changelog

## 0.3.6 · 2026-12-17

- Honeycomb remembers the colors of unchanged icons across restarts. By color and Color wheel share the same private cache. A new or changed image is analyzed when needed.
- App Launcher now checks launchable apps while the interface loads. It waits for both before showing the requested view. If startup fails, tap the retry button to try again.

## 0.3.5 · 2026-12-17

- Removed in-app folders, category labels and folder management from all three views, search and settings. Touch and hold an app to add it to Favorites or remove it.
- Upgrading keeps favorite order, appearance, language, animation speeds and sorting preferences. App Launcher discards its old folder names and assignments on first launch. Folders in the Android launcher are unaffected.

## 0.3.4 · 2026-12-17

- Custom folders stay separate from built-in categories when their names match across Czech and English. Existing category assignments keep their original meaning. The folder picker marks a custom folder when both labels are the same.
- If the app cannot save a change, it displays a warning. A long app name no longer pushes the confirmation text off the screen.
- A progress indicator appears when the initial app list takes longer to load. Its accessibility label follows the saved language.

## 0.3.3 · 2026-12-17

- Honeycomb uses WebGL 2 for smoother panning and zooming, with Canvas 2D as a fallback.
