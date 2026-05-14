# ⚖️ Weight Tracker Web App

A sleek, privacy-first progressive web app (PWA) for tracking daily weight. Features a custom calendar, interactive trend charts, unit toggling (kg/lbs), and dark/light themes. All data is stored locally in your browser.

<img width="893" height="1024" alt="wt" src="https://github.com/user-attachments/assets/7dd20c83-047a-4618-8540-6c36dc6f0728" />


## ✨ Features
- 📊 **Interactive Charts**: Visualize your progress with smooth, theme-aware line charts (powered by Chart.js)
- 📅 **Custom Date Picker**: Clean, built-in calendar for easy date selection
- ⚖️ **Unit Conversion**: Toggle between kg and lbs (internally standardized to kg for accuracy)
- 🌓 **Dark/Light Mode**: Modern glassmorphism UI with persistent theme preference
- 💾 **100% Local Storage**: Zero backend, zero tracking. Your data never leaves your device
- 📱 **PWA Ready**: Installable as a standalone app on desktop & mobile
- 🗑️ **Easy Management**: Add, update, or delete entries with a clean history list

## 🛠️ Tech Stack
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Visualization**: [Chart.js](https://www.chartjs.org/)
- **Storage**: Browser `localStorage`
- **Styling**: CSS Variables, Glassmorphism, Responsive Flexbox/Grid
- **Font**: [Outfit](https://fonts.google.com/specimen/Outfit)

## 🚀 Getting Started
1. Clone or download this repository
2. Ensure `Chart.js` is linked in your `index.html` (add this before your closing `</body>` tag):
   
   ```html
   <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
   <script src="app.js" defer></script>

🖥️ Local Use
Download or clone this repository
Open index.html in any modern browser
(Optional) Run a local server for full PWA support: python -m http.server or npx serve

☁️ Live Demo
[Click here to try it live](https://vojislav77.github.io/weight-tracker)

📱 Install as App
Android: Chrome → ⋮ → Add to Home screen
iOS: Safari → Share → Add to Home Screen
Desktop: Click the install icon in your browser's address bar

📖 Usage
Add Entry: Click the date field to open the custom calendar, enter your weight, and click "Save Entry".
Toggle Units: Switch between kg and lbs using the top toggle. The app converts your display automatically while keeping internal data consistent.
Theme: Switch between light and dark modes with the ☀️/🌙 toggle. Your preference is saved.
History: Expand/collapse the history panel. Newest entries appear first. Click "Delete" to remove a specific day.
Persistence: All entries and preferences are automatically saved to your browser's LocalStorage.

🔒 Privacy & Data
This app is completely offline-capable and stores all data locally using localStorage. No accounts, no servers, no analytics, and no data collection. Clearing your browser's site data will remove your entries.

🛣️ Future Enhancements
Service Worker registration for full offline PWA caching
Export data to CSV/JSON backup
Goal setting & progress target lines on chart
Additional metrics tracking (e.g., BMI, body fat %)

📄 License
MIT License - feel free to use, modify, and distribute.

🙌 Credits
Chart visualization powered by Chart.js
UI/UX design inspired by modern glassmorphism principles
