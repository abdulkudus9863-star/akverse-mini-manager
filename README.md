# AKVERSE MINI Manager — Phase 3

A mobile-first local content manager for the AKVERSE MINI memory device.

## Run locally

1. Extract the project folder.
2. Open a terminal in the folder.
3. Run `python -m http.server 8080`.
4. Open `http://localhost:8080` in a browser.

Use a modern browser with IndexedDB, FileReader, Blob and Canvas support. The app does not require an internet connection after the files are available locally.

## Phase 3 additions

- Persistent memory editor for couple names, message, special memory and favourite song.
- Persistent wedding date, display style and device preferences.
- Browser-local IndexedDB storage shared with the photo gallery.
- Automatic saving while editing, plus the existing explicit save buttons.
- Export a complete `AKVERSE-MINI-memory-package.json` containing the saved details and compressed photo data.
- Restore a previously exported package into the browser. Restore replaces the current local gallery and content after confirmation.
- Existing photo import, resize, captions, categories, cover selection and ordering remain available.

## Important limitations

- Content and photographs remain in the current browser's local storage until exported. Clearing browser data can erase them.
- The export is a JSON package with photos embedded as data URLs. Keep the package private and backed up; it may be large.
- Package export is not the final microSD firmware format. The ESP32 transfer endpoint, Wi-Fi pairing, chunked upload, storage verification and device-side decoding are still future phases.
- The Sync button remains disabled. No physical device connection is claimed or implemented in this phase.
- The UI and JavaScript have been syntax-checked. A full cross-browser, Android-device and ESP32 hardware test has not yet been performed.

## Device target

AKVERSE MINI · 1.28-inch circular 240×240 display · 16 GB photo storage target · local ESP32-hosted Wi-Fi application (planned).

## Phase 4.1 — Virtual Mini mobile experience

- Dedicated Virtual Mini navigation section.
- CSS 3D circular device preview with pointer/touch drag rotation.
- Simulated Home, Gallery, Story, Special Day, Music information and Settings screens.
- Screen selection, previous/next navigation, photo browsing and slideshow.
- Simulated brightness and sleep/wake controls.
- Reads existing photos and memory records from the same IndexedDB database; does not modify Manager records.
- Responsive mobile-first layout; no third-party 3D library required.
- Battery, storage and physical hardware connectivity are not represented as live values.
