# Weight Tracker

A clean, privacy-friendly weight tracking app. Log your weight, height, and goal, and watch your progress on an interactive chart with BMI bands — all data stays on your device.
Built as a progressive web app (PWA) and also packaged as a Linux desktop app (AppImage + RPM).

<img width="831" height="1174" alt="wt" src="https://github.com/user-attachments/assets/0272cdd5-5cbf-4d27-8ac0-1e587a2eed7f" />

Live Demo

[Click here to try it live](https://vojislav77.github.io/weight-tracker)

## Features

- Add / delete weight entries with a custom date picker (EU and US formats, mobile swipe support)
- Unit toggles: kg ↔ lbs, height in cm ↔ ft/in
- Statistics: current, start, change, average, min, max
- BMI calculation with category badges (underweight / normal / overweight / obese)
- Progress chart with weight or BMI view, goal line, and BMI reference bands
- Light / dark theme
- Export / Import JSON backup
- Offline support via service worker (Chart.js bundled locally)
- Dismissible backup reminder
- Installable PWA
- Linux desktop builds (AppImage, RPM)

## Tech Stack

- Vanilla HTML / CSS / JS (no framework, no build step)
- Chart.js for the progress chart
- Service worker for offline caching
- LocalStorage for data persistence
- Electron + electron-builder for the desktop packages

## Recent Changes

- **Cleaned up `index.html`** — removed leftover injected AdGuard scripts that were accidentally copied into the page.
- **Fixed BMI tooltip bug** — tooltips in BMI chart mode no longer show the weight unit (kg/lbs) on BMI values.
- **Better offline support** — Chart.js is now cached by the service worker and bundled locally in the desktop build, so charts work with no network.
- **Fresh caching strategy** — the service worker now uses stale-while-revalidate and a bumped cache version, so app updates are picked up automatically instead of serving stale files forever.
- **XSS-hardened history list** — entries are rendered with safe DOM APIs instead of `innerHTML`.
- **Backup reminder** — a small, dismissible note appears (only when you have data) if you haven't exported in 7+ days; exporting hides it.
- **Desktop packages** — added AppImage and RPM builds wrapping the app in Electron (localStorage persists via a secure `app://` origin).

## Usage (browser)

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Desktop packages

- **AppImage** — `Weight Tracker-1.0.0.AppImage`: self-contained, just run it.
- **RPM** — `weight-tracker-1.0.0-1.fc44.x86_64.rpm` (Fedora/RHEL):

```sh
sudo dnf install ./weight-tracker-1.0.0-1.fc44.x86_64.rpm
```

Uninstall:

```sh
sudo dnf remove weight-tracker
```

### Build the desktop packages from source

```sh
npm install
npm run dist   # produces AppImage + rpm in dist/
```

Note: building the RPM relies on `rpmbuild` (from `rpm-build`) on Fedora.

## Data & Privacy

All data is stored locally in your browser's `localStorage` (or the app's user data directory for the desktop builds). There are no accounts and no servers. Use **Export Data** to create a JSON backup.

## Author

Vojislav Korać

Vibe coded with ❤
