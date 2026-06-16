# Weight Tracker

A responsive, privacy-focused Progressive Web Application (PWA) designed to help users log their daily weight, monitor their Body Mass Index (BMI), and track their health journeys through interactive data visualization. Built entirely with vanilla web technologies, this application runs entirely client-side, ensuring user data never leaves their device.

<img width="831" height="1174" alt="wt" src="https://github.com/user-attachments/assets/0272cdd5-5cbf-4d27-8ac0-1e587a2eed7f" />


Live Demo

[Click here to try it live](https://vojislav77.github.io/weight-tracker)

## Features

### Data Tracking and Statistics
* **Weight Logging:** Add or overwrite weight logs for any selected date with internal conversion fallback logic.
* **Comprehensive Metrics:** Displays a dynamic summary grid showing current, starting, net change, average, minimum, and maximum recorded weights.
* **Integrated BMI Calculator:** Calculates real-time BMI and dynamically categorizes health status (Underweight, Normal, Overweight, Obese) when height data is provided.
* **Target Management:** Set, track, and clear personalized weight goals.

### Interactive Visualizations
* **Dynamic Charting:** Features a robust line chart powered by Chart.js mapping weight or BMI trends over time.
* **Visual Guides:** Automatically renders customizable threshold reference lines for health bands in BMI mode and custom target goal lines in weight mode.
* **Adaptive Themes:** Fully optimized rendering configurations for both light and dark display modes.

### Localization and Customization
* **Regional Toggle:** Switch seamlessly between Metric (kg, cm, Monday-first calendar) and Imperial/US (lbs, ft/in, Sunday-first calendar) standards.
* **Timezone-Safe Calendar:** A custom-built, accessible inline calendar picker designed to bypass traditional browser UTC date shift issues.
* **Collapsible UI:** Content sections (History, Statistics) can be collapsed to optimize layout readability on smaller devices.

### Privacy and Portability
* **Local Storage Integration:** Saves preferences and data entries directly within the browser cache, operating fully without external databases or tracking scripts.
* **Data Portability:** Features safe import and export protocols via JSON files, allowing manual data backup and restoration.
* **Offline Functionality:** Service Worker registration enables Progressive Web App functionality, allowing installation on desktop or mobile environments with full offline functionality.

## File Architecture

* `index.html` - The structural markup optimized for web accessibility (ARIA roles) and a responsive view layout.
* `app.js` - Core application script governing data management, application states, Chart.js initialization, operational math, and domestic DOM handling.
* `styles.css` - UI layout styles containing the custom variable frameworks governing the light and dark application themes.

## Getting Started

### Prerequisites
To run or develop this application locally, you only need a modern web browser. No server environment, runtime packages (Node.js), or compiler installs are necessary.

### Installation

1. Clone the repository to your local machine:
   ```bash
   git clone [https://github.com/your-username/weight-tracker.git](https://github.com/your-username/weight-tracker.git)
2. Navigate into the project directory:
   cd weight-tracker
3. Open index.html directly in any web browser, or serve it using a local development server plugin (e.g., Live Server in VS Code) to test Service Worker behaviors.

## Dependencies

    Chart.js - Integrated via CDN for canvas-based responsive plotting.

    Google Fonts - Imports the 'Outfit' sans-serif typography package.

## License

Distributed under the MIT License. See LICENSE for more information.
