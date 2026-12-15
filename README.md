# Weight Tracker

A modern Windows 11 Fluent-styled, privacy-friendly weight and BMI tracker for desktop and web. Log your weight, height, and goal, and follow your progress on an interactive chart with BMI reference bands — all data stays locally on your device.

![Weight Tracker](wt.png)

## Live Demo

[Click here to try it live](https://vojislav77.github.io/weight-tracker)

## Features

- **Windows 11 Fluent 2 UI**: Mica ambient backdrop, rounded Acrylic header, layered hairline cards, segmented pill controls, native-style toggles, and Light / Dark themes
- **Entry Logging**: Add or delete weight entries with a custom Acrylic calendar flyout (EU Monday-first & US Sunday-first formats, keyboard navigation, mobile swipe)
- **Units & Formats**: Instant switching between `kg` ↔ `lbs`, height in `cm` ↔ `ft'in"`, and `EU` ↔ `US` date formats
- **Statistics & Goals**: Current, Start, Change, Average, Min, Max, Goal Weight line on chart, and live BMI with category indicator (Underweight / Normal / Overweight / Obese)
- **Interactive Chart**: Smooth Chart.js progress chart with Weight and BMI views, goal line, and BMI reference lines
- **Backup & Portability**: Export and import JSON backups, plus a dismissible 7-day backup reminder InfoBar
- **Desktop & PWA**: Available as a Windows Portable `.exe` (v2.0.0), Linux AppImage & RPM (v1.0.0), or installable offline-capable PWA

## What's New in v2.0.0

- **Windows 11 Fluent 2 Redesign**: Nordic Spruce & Mica theme with matching rounded Acrylic header, WinUI 3 bottom-accented inputs, segmented controls, and Light/Dark modes
- **Modern App Icon**: New squircle Fluent icon (`icon.svg`, `icon.png`, and multi-size `icon.ico`)
- **Windows Portable Build**: Standalone `Weight-Tracker-Portable.exe` packaged with Electron + `electron-builder`, plus one-click `Start Weight Tracker.bat` launcher
- **First-Launch Fit**: Sized (`900×920`) and spaced so the entire first-launch workspace fits cleanly without scrolling
- **PWA Cache Update**: Service worker bumped to `weight-tracker-v3`

## Desktop Packages

### Windows (v2.0.0 — Portable)

- **Portable `.exe`**: Run `release\Weight-Tracker-Portable.exe` directly — no installation required.
- **Quick Launcher**: Double-click `Start Weight Tracker.bat` (launches the portable `.exe` if present, or installs dependencies and runs `npm start`).

Build the Windows portable `.exe` from source:

```powershell
npm install
npm run build:portable
```

Output: `release\Weight-Tracker-Portable.exe`

### Linux (v1.0.0 — Previous Release)

The earlier v1.0.0 desktop release is available in GitHub Releases as:

- **AppImage** — `Weight Tracker-1.0.0.AppImage`: self-contained, mark executable and run.
- **RPM** — `weight-tracker-1.0.0-1.fc44.x86_64.rpm` (Fedora/RHEL):

```sh
sudo dnf install ./weight-tracker-1.0.0-1.fc44.x86_64.rpm
```

Uninstall:

```sh
sudo dnf remove weight-tracker
```

## Usage (Browser)

Open `index.html` directly in a browser, or serve the folder locally:

```sh
python -m http.server 8000
```

## Tech Stack

- Vanilla HTML, CSS, and JavaScript (no frontend framework or bundler)
- Chart.js for progress and BMI visualization
- Electron + `electron-builder` for desktop packages
- Service Worker (`sw.js`) and Web App Manifest (`manifest.json`) for offline PWA caching
- LocalStorage for local-only data persistence

## Data & Privacy

All data is stored locally on your device (`localStorage` in browser or Electron's user data directory). There are no accounts, servers, or telemetry. Use **Export Data** to create a JSON backup at any time.

## Author

Vojislav Korać

Vibe Code with ♥
