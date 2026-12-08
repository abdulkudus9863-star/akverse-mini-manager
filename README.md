# AKVERSE MINI Manager — Phase 4

Phase 4 adds the Virtual Mini simulator as a separate Manager workspace.

## Run locally
Run `python -m http.server 8080` in this folder and open `http://localhost:8080`.

## Virtual Mini features
- Combined presentation: circular device preview plus external control studio.
- CSS 3D-style device body with pointer/touch drag rotation.
- Simulated Mini OS screens: Home, Gallery, Our Story, Special Day, Music information and Settings.
- Screen navigation through both virtual touchscreen and external control buttons.
- Gallery reads the existing IndexedDB photo store and displays the selected cover/photo.
- Story, wedding date, favourite song and display preferences read from the existing saved content store.
- Slideshow, brightness control, sleep/wake and simulated battery/storage indicators.
- No third-party 3D runtime or remote dependency is required.

## Safety and hardware boundary
This is a browser simulation only. Battery percentage, storage status, touch response and device behaviour are simulated. No ESP32 connection, wireless transfer or physical hardware telemetry is implemented. Photos and content remain in the browser's existing Manager IndexedDB database.

## Existing features
The Phase 4 branch is based on the Phase 3 preview branch. Existing Manager pages and data stores are preserved; new files are `virtual-mini.css` and `virtual-mini.js`.
