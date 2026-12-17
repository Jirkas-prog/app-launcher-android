<img src="store/rozcestnik-android/icon.png" width="72" alt="">

# Rozcestník for Android

**English** · [Česky](README.cs.md) · [Jirkas-prog profile](https://github.com/Jirkas-prog)

Find and launch apps in a zoomable honeycomb, an alphabetical list or a grid. Rozcestník runs alongside your home screen. Switch views with the three buttons in the app or open a view directly from a widget.

**[Download APK 0.3.6](https://github.com/Jirkas-prog/rozcestnik-android/releases/download/v0.3.6/Rozcestnik-0.3.6.apk)** · [Release and checksum](https://github.com/Jirkas-prog/rozcestnik-android/releases/tag/v0.3.6)

![Honeycomb, A–Z and Grid with sample apps](store/rozcestnik-android/preview.jpg)

*Screenshot of the interactive demo with fictional apps.*

## Install and update

**Before updating from 0.3.4 or earlier**, make a note of any in-app folders you want to remember. The first launch after this update removes their names and assignments. Your launcher’s folders stay intact, as do favorites, their order and the rest of your settings.

1. On a phone or tablet with Android 8.0 (API 26) or later and an up-to-date Android System WebView, open the [v0.3.6](https://github.com/Jirkas-prog/rozcestnik-android/releases/tag/v0.3.6) release. Download `Rozcestnik-0.3.6.apk` and `SHA256SUMS.txt`. The same APK works across CPU architectures.
2. Check the SHA-256 digest against the checksum file. For example, run `Get-FileHash .\Rozcestnik-0.3.6.apk -Algorithm SHA256` in PowerShell. If the values differ, discard the download.
3. Open the APK and confirm installation. If prompted, allow that browser or file manager to install apps, then revoke this access after installation.
4. To update a matching signed copy, open the newer APK and choose **Update**. Version 0.3.6 uses the same package and signing certificate as 0.3.5, with version code 9. If Android rejects an update, check the source and signature before proceeding. Uninstalling or clearing storage removes local settings and favorites.

## Make it yours

- **Favorites** — Touch and hold an icon, then choose **Add to Favorites** or **Remove from Favorites**. In A–Z and Grid, tap **Show all** when favorites span multiple rows. Hold a favorite and drag it to reorder. The **Original** honeycomb layout puts favorites near the center.
- **Honeycomb** — Choose **By color** to group similar icons or **Color wheel** to arrange them by hue around the center. The first time you open Honeycomb, Rozcestník analyzes the icons on your device. Both layouts reuse saved colors across restarts. Only new or changed images and missing color records need analysis. Drag freely, pinch to zoom and tap an icon to open it. Tap a gap or the **Honeycomb** tab again to return to the centered overview. Rozcestník uses WebGL 2 for smoother panning and zooming. It switches to Canvas 2D automatically if WebGL is unavailable.
- **A–Z and Grid** — Tap a letter on the right to jump to the first matching app. Slide along the alphabet to scroll smoothly between letters.
- **App updates** — Rozcestník checks for changes when it returns to the foreground and when Android reports package changes. New icons update the color layouts. The view waits for an active gesture to finish before applying a fresh list.
- **Appearance** — Choose English or Czech, four presets or **Custom**. Choose black, white or your own background for each view. **Animation speed** offers independent controls for expanding favorites and moving adjacent icons. Both start at 0.5×. System reduced motion takes precedence.
- **Widgets** — Add a single 1 × 1 shortcut or a 2 × 1 row of three view buttons. Confirm the request on the home screen. If pinning is unavailable, use your launcher’s widget picker. The launcher controls sizing and placement.

## Try it in a browser

Download and extract the source archive or clone this repository. Open [demo/index.html](demo/index.html) locally in a modern browser, keeping the directory structure intact. The demo uses the app’s actual interface with 52 fictional names and original illustrated icons. Launches and widgets are simulated. The sample catalog is excluded from the APK.

## Privacy and limitations

Rozcestník queries launchable activities visible to the current Android profile. Hidden apps, other profiles and apps without a launcher entry may be missing. It cannot change your launcher’s folders. App identifiers, favorites and settings stay in private app storage. The separate color cache stores only image fingerprints and numerical color values. The package requests no Android permissions and blocks network access in its WebView. The browser demo stores its preferences locally when supported.

The signed APK was checked against the source. Fresh profiles and upgrades from 0.3.5 were tested in Chromium with a simulated Android bridge. These tests covered color reuse across restarts, app search, favorites, all three views and widget requests. Installation and widget placement on a physical device have not been verified for 0.3.6.

## Build from source

On Windows, install PowerShell 5.1 or later, Android SDK Platform 34, Build Tools 34.0.0, JDK 8 and Java 17. Set `ANDROID_SDK_ROOT`, `JAVA8_HOME` and `JAVA17_HOME` to their installation directories. From the repository root run

```powershell
.\build.ps1 -Sdk $env:ANDROID_SDK_ROOT -Jdk8Bin "$env:JAVA8_HOME\bin" -Java17 "$env:JAVA17_HOME\bin\java.exe"
```

The unsigned APK appears in `out/`. For a personal build, add `-Keystore`, `-KeyAlias` and `-StorePassFile` with your own external signing inputs. Use `-KeyPassFile` only for a separate key password. Keep those files outside the repository. A different signing key cannot update the official build.

## Terms

The source, app artwork and demo illustrations are provided here for inspection. No separate license for reuse or redistribution is granted in this repository.
