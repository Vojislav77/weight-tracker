// Conversion constant
const KG_TO_LBS = 2.20462;

// State
let weightData = [];
let isLbs = false; // default to kg
let isDarkTheme = false; // default to light theme
let weightChart = null;
let goalWeightKg = null; // stored in kg internally
let isUsFormat = false; // default to EU (en-GB) format
let userHeightCm = null; // stored once, not per-entry
let isHeightFtIn = false; // toggle between cm and ft/in height input
let isBMIChart = false; // toggle between weight and BMI chart view

// DOM Elements
const form = document.getElementById('weightForm');
const dateInput = document.getElementById('dateInput');
const dateDisplay = document.getElementById('dateDisplay');
const weightInput = document.getElementById('weightInput');
const unitToggle = document.getElementById('unitToggle');
const themeToggle = document.getElementById('themeToggle');
const currentUnitLabel = document.getElementById('currentUnitLabel');
const historyList = document.getElementById('historyList');
const historyToggle = document.getElementById('historyToggle');
const historyContent = document.getElementById('historyContent');
const ctx = document.getElementById('weightChart').getContext('2d');
const customCalendar = document.getElementById('customCalendar');
const calDays = document.getElementById('calDays');
const calMonthLabel = document.getElementById('calMonthLabel');
const calYearLabel = document.getElementById('calYearLabel');
const calIconBtn = document.getElementById('calIconBtn');

// Stats & Goal Elements
const statsSection = document.getElementById('statsSection');
const statCurrent = document.getElementById('statCurrent');
const statStart = document.getElementById('statStart');
const statChange = document.getElementById('statChange');
const statAverage = document.getElementById('statAverage');
const statMin = document.getElementById('statMin');
const statMax = document.getElementById('statMax');
const goalInput = document.getElementById('goalInput');
const goalUnitLabel = document.getElementById('goalUnitLabel');
const btnSetGoal = document.getElementById('btnSetGoal');
const btnClearGoal = document.getElementById('btnClearGoal');

// Chart empty state
const chartContainer = document.getElementById('chartContainer');
const chartEmptyState = document.getElementById('chartEmptyState');

// Data action buttons
const btnExport = document.getElementById('btnExport');
const btnImport = document.getElementById('btnImport');
const importFileInput = document.getElementById('importFileInput');
const dateFormatToggle = document.getElementById('dateFormatToggle');
if (!dateFormatToggle) console.warn('dateFormatToggle element not found');
const backupReminder = document.getElementById('backupReminder');
const backupReminderDismiss = document.getElementById('backupReminderDismiss');

// BMI Elements
const heightInput = document.getElementById('heightInput');
const heightFtInWrapper = document.getElementById('heightFtInWrapper');
const heightCmWrapper = document.getElementById('heightCmWrapper');
const heightFt = document.getElementById('heightFt');
const heightIn = document.getElementById('heightIn');
const heightUnitLabel = document.getElementById('heightUnitLabel');
const chartToggle = document.getElementById('chartToggle');
const bmiStatCard = document.getElementById('bmiStatCard');
const bmiCategoryCard = document.getElementById('bmiCategoryCard');
const statBMI = document.getElementById('statBMI');
const statBMICategory = document.getElementById('statBMICategory');

// Calendar State
let calViewDate = new Date();
let calSelectedDate = null;

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// ─── Safe Date Helpers (Timezone-safe) ───

function getLocalDateString(date) {
    // Returns YYYY-MM-DD in local timezone (avoids UTC shift bug)
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseLocalDate(dateStr) {
    // Parses YYYY-MM-DD as local date (no timezone shift)
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function getDateLocale() {
    return isUsFormat ? 'en-US' : 'en-GB';
}

// ─── Height Conversion Helpers ───

function cmToFtIn(cm) {
    if (!cm || cm <= 0) return { ft: 0, inches: 0 };
    const totalInches = cm / 2.54;
    const ft = Math.floor(totalInches / 12);
    const inches = parseFloat((totalInches % 12).toFixed(1));
    return { ft, inches };
}

function ftInToCm(ft, inches) {
    const totalInches = (ft * 12) + inches;
    return parseFloat((totalInches * 2.54).toFixed(1));
}

function updateHeightInputVisibility() {
    if (isHeightFtIn) {
        heightCmWrapper.style.display = 'none';
        heightFtInWrapper.style.display = 'block';
        heightUnitLabel.textContent = "(ft'in\")";
        if (userHeightCm) {
            const { ft, inches } = cmToFtIn(userHeightCm);
            if (heightFt) heightFt.value = ft;
            if (heightIn) heightIn.value = inches;
        }
    } else {
        heightCmWrapper.style.display = 'block';
        heightFtInWrapper.style.display = 'none';
        heightUnitLabel.textContent = '(cm)';
        if (userHeightCm && heightInput) heightInput.value = userHeightCm;
    }
}

function getHeightFromInputs() {
    if (isHeightFtIn) {
        const ft = parseFloat(heightFt.value) || 0;
        const inches = parseFloat(heightIn.value) || 0;
        return ftInToCm(ft, inches);
    } else {
        return parseFloat(heightInput.value) || 0;
    }
}

// ─── BMI Helpers ───

function calculateBMI(weightKg, heightCm) {
    if (!heightCm || heightCm <= 0) return null;
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
}

function getBMICategory(bmi) {
    if (bmi < 18.5) return { label: 'Underweight', class: 'bmi-underweight', color: isDarkTheme ? '#60CDFF' : '#0067C0' };
    if (bmi < 25) return { label: 'Normal', class: 'bmi-normal', color: isDarkTheme ? '#38D3B7' : '#0F7B6C' };
    if (bmi < 30) return { label: 'Overweight', class: 'bmi-overweight', color: isDarkTheme ? '#F5B74F' : '#A35E0B' };
    return { label: 'Obese', class: 'bmi-obese', color: isDarkTheme ? '#FF7B72' : '#C42B1C' };
}

function formatBMI(bmi) {
    if (bmi === null || isNaN(bmi)) return '--';
    return bmi.toFixed(1);
}

function getBMIChartBands(heightCm, isDark) {
    if (!heightCm) return [];
    const heightM = heightCm / 100;
    // BMI bands: 18.5, 25, 30
    const bands = [
        { bmi: 18.5, label: 'Underweight', color: isDark ? 'rgba(59,130,246,0.08)' : 'rgba(59,130,246,0.06)' },
        { bmi: 25, label: 'Normal', color: isDark ? 'rgba(16,185,129,0.08)' : 'rgba(16,185,129,0.06)' },
        { bmi: 30, label: 'Overweight', color: isDark ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.06)' }
    ];
    return bands.map(b => ({
        yMin: b.bmi,
        yMax: b.bmi + 0.1, // thin line
        backgroundColor: b.color,
        borderColor: b.bmi === 25 ? (isDark ? 'rgba(16,185,129,0.3)' : 'rgba(16,185,129,0.2)') : 'transparent',
        borderWidth: b.bmi === 25 ? 1 : 0,
        label: { display: false }
    }));
}

function formatDisplayDate(dateStr) {
    const d = parseLocalDate(dateStr);
    const locale = getDateLocale();
    if (isUsFormat) {
        return d.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Calendar ───

function renderCalendar() {
    const euWeekdays = ['Mo','Tu','We','Th','Fr','Sa','Su'];
    const usWeekdays = ['Su','Mo','Tu','We','Th','Fr','Sa'];
    const weekdays = isUsFormat ? usWeekdays : euWeekdays;
    for (let i = 0; i < 7; i++) {
        const wd = document.getElementById('calWd' + i);
        if (wd) wd.textContent = weekdays[i];
    }
    const year = calViewDate.getFullYear();
    const month = calViewDate.getMonth();
    calMonthLabel.textContent = MONTHS[month];
    calYearLabel.textContent = year;

    const firstDay = isUsFormat ? new Date(year, month, 1).getDay() : (new Date(year, month, 1).getDay() + 6) % 7; // Sunday-first for US, Monday-first for EU
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const todayStr = getLocalDateString(today);

    calDays.innerHTML = '';
    calDays.setAttribute('role', 'grid');

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-day empty';
        empty.setAttribute('role', 'gridcell');
        empty.setAttribute('aria-hidden', 'true');
        calDays.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        cell.className = 'cal-day';
        cell.textContent = d;
        cell.setAttribute('role', 'button');
        cell.setAttribute('tabindex', '0');

        const cellDate = new Date(year, month, d);
        const cellStr = getLocalDateString(cellDate);
        cell.setAttribute('aria-label', cellDate.toLocaleDateString(getDateLocale(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

        if (todayStr === cellStr) {
            cell.classList.add('today');
            cell.setAttribute('aria-label', cell.getAttribute('aria-label') + ' (today)');
        }
        if (calSelectedDate === cellStr) {
            cell.classList.add('selected');
            cell.setAttribute('aria-selected', 'true');
        } else {
            cell.setAttribute('aria-selected', 'false');
        }

        // Click handler
        cell.addEventListener('click', () => selectDate(cellStr));

        // Keyboard handler for accessibility
        cell.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectDate(cellStr);
            }
        });

        calDays.appendChild(cell);
    }
}

function selectDate(dateStr) {
    calSelectedDate = dateStr;
    dateInput.value = dateStr;
    dateDisplay.value = formatDisplayDate(dateStr);
    closeCalendar();
    renderCalendar();
}

function openCalendar() {
    const rect = dateDisplay.getBoundingClientRect();
    const scrollY = window.scrollY || window.pageYOffset;
    const scrollX = window.scrollX || window.pageXOffset;
    const calWidth = 296;
    const maxLeft = Math.max(12, window.innerWidth - calWidth - 12);
    const desiredLeft = Math.min(rect.left + scrollX, maxLeft + scrollX);
    customCalendar.style.top = (rect.bottom + scrollY + 6) + 'px';
    customCalendar.style.left = desiredLeft + 'px';
    customCalendar.classList.add('open');
    dateDisplay.classList.add('open');
    renderCalendar();
}

function closeCalendar() {
    customCalendar.classList.remove('open');
    dateDisplay.classList.remove('open');
}

function toggleCalendar(e) {
    e.stopPropagation();
    if (customCalendar.classList.contains('open')) {
        closeCalendar();
    } else {
        openCalendar();
    }
}

dateDisplay.addEventListener('click', toggleCalendar);

calIconBtn.addEventListener('click', toggleCalendar);
calIconBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCalendar(e);
    }
});

customCalendar.addEventListener('click', (e) => e.stopPropagation());

document.addEventListener('click', closeCalendar);

document.getElementById('calPrevMonth').addEventListener('click', () => {
    calViewDate.setMonth(calViewDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById('calNextMonth').addEventListener('click', () => {
    calViewDate.setMonth(calViewDate.getMonth() + 1);
    renderCalendar();
});

// ─── Initialize App ───

function init() {
    // Set today's date as default (timezone-safe)
    const today = new Date();
    const todayStr = getLocalDateString(today);
    calSelectedDate = todayStr;
    dateInput.value = todayStr;
    dateDisplay.value = today.toLocaleDateString(getDateLocale(), isUsFormat ? { month: 'short', day: 'numeric', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' });
    calViewDate = new Date(today.getFullYear(), today.getMonth(), 1);

    // Load data from LocalStorage with error handling
    try {
        const storedData = localStorage.getItem('weightData');
        if (storedData) {
            const parsed = JSON.parse(storedData);
            if (Array.isArray(parsed)) {
                weightData = parsed;
                // Validate entries have required fields
                weightData = weightData.filter(entry => 
                    entry && typeof entry.date === 'string' && typeof entry.weightInKg === 'number'
                );
                // Sort by date ascending
                weightData.sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
            }
        }
    } catch (e) {
        console.warn('Failed to load weight data from localStorage:', e);
        weightData = [];
    }

    // Load date format preference
    try {
        const storedFormat = localStorage.getItem('isUsFormat');
        if (storedFormat !== null) {
            isUsFormat = storedFormat === 'true';
            if (dateFormatToggle) dateFormatToggle.checked = isUsFormat;
        }
    } catch (e) {
        console.warn('Failed to load date format preference:', e);
    }

    // Load height unit preference
    try {
        const storedHeightUnit = localStorage.getItem('isHeightFtIn');
        if (storedHeightUnit !== null) {
            isHeightFtIn = storedHeightUnit === 'true';
        }
    } catch (e) {
        console.warn('Failed to load height unit preference:', e);
    }

    // Load height
    try {
        const storedHeight = localStorage.getItem('userHeightCm');
        if (storedHeight !== null) {
            userHeightCm = parseFloat(storedHeight);
            if (isNaN(userHeightCm) || userHeightCm <= 0) userHeightCm = null;
        }
    } catch (e) {
        console.warn('Failed to load height:', e);
    }

    // Load chart view preference
    try {
        const storedChart = localStorage.getItem('isBMIChart');
        if (storedChart !== null) {
            isBMIChart = storedChart === 'true';
            if (chartToggle) chartToggle.checked = isBMIChart;
        }
    } catch (e) {
        console.warn('Failed to load chart view preference:', e);
    }

    // Load goal weight
    try {
        const storedGoal = localStorage.getItem('goalWeightKg');
        if (storedGoal !== null) {
            goalWeightKg = parseFloat(storedGoal);
            if (isNaN(goalWeightKg) || goalWeightKg <= 0) goalWeightKg = null;
        }
    } catch (e) {
        console.warn('Failed to load goal weight:', e);
    }

    // Load user preference for unit
    try {
        const storedUnit = localStorage.getItem('isLbs');
        if (storedUnit !== null) {
            isLbs = storedUnit === 'true';
            unitToggle.checked = isLbs;
        }
    } catch (e) {
        console.warn('Failed to save unit preference:', e);
    }
    // Explicitly set weight label on init
    const initUnitText = isLbs ? 'lbs' : 'kg';
    if (currentUnitLabel) currentUnitLabel.textContent = initUnitText;

    // Load user preference for theme
    try {
        const storedTheme = localStorage.getItem('isDarkTheme');
        if (storedTheme !== null) {
            isDarkTheme = storedTheme === 'true';
        }
    } catch (e) {
        console.warn('Failed to load theme preference:', e);
    }
    themeToggle.checked = isDarkTheme;
    applyTheme();

    updateHeightInputVisibility();
    updateUI();
}

// ─── Event Listeners ───

themeToggle.addEventListener('change', (e) => {
    isDarkTheme = e.target.checked;
    try {
        localStorage.setItem('isDarkTheme', isDarkTheme);
    } catch (e) {
        console.warn('Failed to save theme preference:', e);
    }
    applyTheme();
    const unitText = isLbs ? 'lbs' : 'kg';
    if (weightData.length > 0) updateStats(unitText);
    renderChart(unitText);
});

unitToggle.addEventListener('change', (e) => {
    isLbs = e.target.checked;
    try {
        localStorage.setItem('isLbs', isLbs);
    } catch (e) {
        console.warn('Failed to save unit preference:', e);
    }
    // Explicitly update weight label
    const unitText = isLbs ? 'lbs' : 'kg';
    if (currentUnitLabel) currentUnitLabel.textContent = unitText;
    updateUI();
});

historyToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
        historyContent.classList.remove('collapsed');
    } else {
        historyContent.classList.add('collapsed');
    }
});

const statsToggle = document.getElementById('statsToggle');
const statsContent = document.getElementById('statsContent');

statsToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
        statsContent.classList.remove('collapsed');
    } else {
        statsContent.classList.add('collapsed');
    }
});

// Date format toggle
dateFormatToggle.addEventListener('change', (e) => {
    isUsFormat = e.target.checked;
    // Also toggle height unit: EU = cm, US = ft/in
    isHeightFtIn = isUsFormat;
    try {
        localStorage.setItem('isUsFormat', isUsFormat);
        localStorage.setItem('isHeightFtIn', isHeightFtIn);
    } catch (err) {
        console.warn('Failed to save format preferences:', err);
    }
    // Update current date display immediately
    if (dateInput.value) {
        dateDisplay.value = formatDisplayDate(dateInput.value);
    }
    // Re-render calendar with correct first day
    renderCalendar();
    // Update height input visibility
    updateHeightInputVisibility();
    // Refresh all UI
    updateUI();
});

// Chart view toggle (Weight / BMI)
if (chartToggle) {
    chartToggle.addEventListener('change', (e) => {
        isBMIChart = e.target.checked;
        try {
            localStorage.setItem('isBMIChart', isBMIChart);
        } catch (err) {
            console.warn('Failed to save chart view preference:', err);
        }
        updateUI();
    });
}

// Height input listeners for ft/in mode
if (heightFt && heightIn) {
    const updateCmFromFtIn = () => {
        const ft = parseFloat(heightFt.value) || 0;
        const inches = parseFloat(heightIn.value) || 0;
        const cm = ftInToCm(ft, inches);
        if (heightInput) heightInput.value = cm;
    };
    heightFt.addEventListener('input', updateCmFromFtIn);
    heightIn.addEventListener('input', updateCmFromFtIn);
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const date = dateInput.value;
    const rawWeight = parseFloat(weightInput.value);
    const rawHeight = getHeightFromInputs();

    if (!date || isNaN(rawWeight)) return;

    // Save height if provided (one-time setup)
    if (rawHeight > 0) {
        userHeightCm = rawHeight;
        try {
            localStorage.setItem('userHeightCm', userHeightCm);
        } catch (e) {
            console.warn('Failed to save height:', e);
        }
    }

    // Validation: reasonable weight range
    const minWeight = isLbs ? 2.2 : 1;   // ~1kg or ~2.2lbs
    const maxWeight = isLbs ? 1102 : 500; // ~500kg or ~1102lbs

    if (rawWeight < minWeight || rawWeight > maxWeight) {
        alert(`Please enter a realistic weight between ${minWeight} and ${maxWeight} ${isLbs ? 'lbs' : 'kg'}.`);
        return;
    }

    // Store everything in KG internally
    const weightInKg = isLbs ? rawWeight / KG_TO_LBS : rawWeight;

    // Check if date already exists
    const existingIndex = weightData.findIndex(entry => entry.date === date);
    if (existingIndex >= 0) {
        const existingWeight = weightData[existingIndex].weightInKg;
        const displayExisting = getDisplayWeight(existingWeight);
        const displayNew = getDisplayWeight(weightInKg);
        if (!confirm(`An entry for ${formatDisplayDate(date)} already exists (${displayExisting} ${isLbs ? 'lbs' : 'kg'}). Do you want to overwrite it with ${displayNew} ${isLbs ? 'lbs' : 'kg'}?`)) {
            return;
        }
        weightData[existingIndex].weightInKg = weightInKg;
    } else {
        weightData.push({ date, weightInKg });
    }

    // Re-sort
    weightData.sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));

    saveData();
    updateUI();

    // Clear input
    weightInput.value = '';
    // Reset date to today
    const today = new Date();
    const todayStr = getLocalDateString(today);
    calSelectedDate = todayStr;
    dateInput.value = todayStr;
    dateDisplay.value = today.toLocaleDateString(getDateLocale(), isUsFormat ? { month: 'short', day: 'numeric', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' });
});

// Goal handlers
btnSetGoal.addEventListener('click', () => {
    const rawGoal = parseFloat(goalInput.value);
    if (isNaN(rawGoal) || rawGoal <= 0) {
        alert('Please enter a valid goal weight.');
        return;
    }
    const minGoal = isLbs ? 2.2 : 1;
    const maxGoal = isLbs ? 1102 : 500;
    if (rawGoal < minGoal || rawGoal > maxGoal) {
        alert(`Please enter a realistic goal weight between ${minGoal} and ${maxGoal} ${isLbs ? 'lbs' : 'kg'}.`);
        return;
    }
    goalWeightKg = isLbs ? rawGoal / KG_TO_LBS : rawGoal;
    try {
        localStorage.setItem('goalWeightKg', goalWeightKg);
    } catch (e) {
        console.warn('Failed to save goal:', e);
    }
    updateUI();
});

btnClearGoal.addEventListener('click', () => {
    goalWeightKg = null;
    goalInput.value = '';
    try {
        localStorage.removeItem('goalWeightKg');
    } catch (e) {
        console.warn('Failed to clear goal:', e);
    }
    updateUI();
});

// Export / Import handlers
btnExport.addEventListener('click', () => {
    if (weightData.length === 0) {
        alert('No data to export yet.');
        return;
    }
    const exportObj = {
        version: 1,
        exportDate: new Date().toISOString(),
        unit: 'kg',
        goalWeightKg: goalWeightKg,
        entries: weightData
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weight-tracker-backup-${getLocalDateString(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    try {
        localStorage.setItem('lastBackupDate', getLocalDateString(new Date()));
    } catch (e) {
        console.warn('Failed to save last backup date:', e);
    }
    updateBackupReminder();
});

backupReminderDismiss.addEventListener('click', () => {
    try {
        localStorage.setItem('backupReminderDismissedAt', getLocalDateString(new Date()));
    } catch (e) {
        console.warn('Failed to save reminder dismissal:', e);
    }
    updateBackupReminder();
});

btnImport.addEventListener('click', () => {
    importFileInput.click();
});

importFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const imported = JSON.parse(event.target.result);

            // Validate structure
            if (!imported.entries || !Array.isArray(imported.entries)) {
                throw new Error('Invalid file format: missing entries array');
            }

            // Validate each entry
            const validEntries = imported.entries.filter(entry => 
                entry && typeof entry.date === 'string' && typeof entry.weightInKg === 'number'
            );

            if (validEntries.length === 0) {
                throw new Error('No valid weight entries found in file');
            }

            if (confirm(`Import ${validEntries.length} entries? This will ${imported.entries.length !== validEntries.length ? 'skip ' + (imported.entries.length - validEntries.length) + ' invalid entries and ' : ''}merge with existing data.`)) {
                // Merge: add new entries, update existing dates
                validEntries.forEach(newEntry => {
                    const existingIndex = weightData.findIndex(e => e.date === newEntry.date);
                    if (existingIndex >= 0) {
                        weightData[existingIndex].weightInKg = newEntry.weightInKg;
                    } else {
                        weightData.push(newEntry);
                    }
                });

                // Import goal if present
                if (typeof imported.goalWeightKg === 'number' && imported.goalWeightKg > 0) {
                    goalWeightKg = imported.goalWeightKg;
                    try {
                        localStorage.setItem('goalWeightKg', goalWeightKg);
                    } catch (e) {
                        console.warn('Failed to save imported goal:', e);
                    }
                }

                weightData.sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
                saveData();
                updateUI();
                alert(`Successfully imported ${validEntries.length} entries!`);
            }
        } catch (err) {
            alert('Failed to import file: ' + err.message);
        }
        importFileInput.value = ''; // Reset so same file can be selected again
    };
    reader.onerror = () => {
        alert('Failed to read file.');
        importFileInput.value = '';
    };
    reader.readAsText(file);
});

// ─── Event Delegation for History Delete Buttons ───

historyList.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.btn-delete');
    if (deleteBtn) {
        const date = deleteBtn.dataset.date;
        if (date && confirm(`Delete entry for ${formatDisplayDate(date)}?`)) {
            deleteEntry(date);
        }
    }
});

// ─── Helper functions ───

function saveData() {
    try {
        localStorage.setItem('weightData', JSON.stringify(weightData));
    } catch (e) {
        console.warn('Failed to save weight data:', e);
        alert('Warning: Could not save data. LocalStorage may be full or disabled.');
    }
}

function deleteEntry(date) {
    weightData = weightData.filter(entry => entry.date !== date);
    saveData();
    updateUI();
}

// ─── Backup Reminder ───

const BACKUP_REMINDER_DAYS = 7;

function shouldShowBackupReminder() {
    if (weightData.length === 0) return false;
    const lastBackup = localStorage.getItem('lastBackupDate');
    if (lastBackup) {
        const daysSince = (Date.now() - parseLocalDate(lastBackup).getTime()) / 86400000;
        if (daysSince < BACKUP_REMINDER_DAYS) return false;
    }
    const dismissedAt = localStorage.getItem('backupReminderDismissedAt');
    if (dismissedAt) {
        const daysSinceDismiss = (Date.now() - parseLocalDate(dismissedAt).getTime()) / 86400000;
        if (daysSinceDismiss < BACKUP_REMINDER_DAYS) return false;
    }
    return true;
}

function updateBackupReminder() {
    if (!backupReminder) return;
    backupReminder.style.display = shouldShowBackupReminder() ? 'flex' : 'none';
}

function getDisplayWeight(weightInKg) {
    if (isLbs) {
        return (weightInKg * KG_TO_LBS).toFixed(1);
    }
    return weightInKg.toFixed(1);
}

function applyTheme() {
    if (isDarkTheme) {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
    if (window.weightTrackerApi && typeof window.weightTrackerApi.setThemeBackground === 'function') {
        window.weightTrackerApi.setThemeBackground(isDarkTheme ? 'dark' : 'light');
    }
}

// ─── UI Updates ───

function updateUI() {
    const unitText = isLbs ? 'lbs' : 'kg';
    currentUnitLabel.textContent = unitText;
    goalUnitLabel.textContent = unitText;

    // Update goal input placeholder to match unit
    goalInput.placeholder = isLbs ? 'e.g. 154.3' : 'e.g. 70.0';

    // Show/hide stats section
    if (weightData.length > 0) {
        statsSection.style.display = 'block';
        updateStats(unitText);
    } else {
        statsSection.style.display = 'none';
    }

    // Update goal buttons visibility
    if (goalWeightKg !== null) {
        btnSetGoal.style.display = 'none';
        btnClearGoal.style.display = 'inline-block';
        goalInput.value = getDisplayWeight(goalWeightKg);
    } else {
        btnSetGoal.style.display = 'inline-block';
        btnClearGoal.style.display = 'none';
    }

    renderHistory(unitText);
    renderChart(unitText);
    updateBackupReminder();
}

function updateStats(unitText) {
    if (weightData.length === 0) return;

    const weights = weightData.map(e => e.weightInKg);
    const current = weights[weights.length - 1];
    const start = weights[0];
    const change = current - start;
    const average = weights.reduce((a, b) => a + b, 0) / weights.length;
    const min = Math.min(...weights);
    const max = Math.max(...weights);

    statCurrent.textContent = `${getDisplayWeight(current)} ${unitText}`;
    statStart.textContent = `${getDisplayWeight(start)} ${unitText}`;

    const changeDisplay = getDisplayWeight(Math.abs(change));
    const changeSymbol = change < 0 ? '−' : '+';
    statChange.textContent = `${changeSymbol}${changeDisplay} ${unitText}`;
    statChange.className = 'stat-value ' + (change <= 0 ? 'positive' : 'negative');

    statAverage.textContent = `${getDisplayWeight(average)} ${unitText}`;
    statMin.textContent = `${getDisplayWeight(min)} ${unitText}`;
    statMax.textContent = `${getDisplayWeight(max)} ${unitText}`;

    // BMI stats
    if (userHeightCm) {
        const currentBMI = calculateBMI(current, userHeightCm);
        if (currentBMI !== null) {
            bmiStatCard.style.display = 'block';
            bmiCategoryCard.style.display = 'block';
            statBMI.textContent = formatBMI(currentBMI);
            const cat = getBMICategory(currentBMI);
            statBMICategory.textContent = cat.label;
            statBMICategory.className = 'stat-value';
            statBMICategory.style.color = cat.color;
        }
    } else {
        bmiStatCard.style.display = 'none';
        bmiCategoryCard.style.display = 'none';
    }
}

function renderHistory(unitText) {
    historyList.innerHTML = '';

    if (weightData.length === 0) {
        const empty = document.createElement('p');
        empty.style.cssText = 'text-align:center; color: var(--text-muted); padding: 1rem;';
        empty.textContent = 'No entries yet. Start tracking!';
        historyList.appendChild(empty);
        return;
    }

    // Show newest first in history
    const reversedData = [...weightData].reverse();

    reversedData.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'history-item';

        const dateStr = formatDisplayDate(entry.date);

        const dateSpan = document.createElement('span');
        dateSpan.className = 'history-date';
        dateSpan.textContent = dateStr;

        const weightSpan = document.createElement('span');
        weightSpan.className = 'history-weight';
        weightSpan.textContent = `${getDisplayWeight(entry.weightInKg)} ${unitText}`;

        if (userHeightCm) {
            const bmi = calculateBMI(entry.weightInKg, userHeightCm);
            if (bmi !== null) {
                const cat = getBMICategory(bmi);
                const bmiBadge = document.createElement('span');
                bmiBadge.className = `bmi-badge ${cat.class}`;
                bmiBadge.textContent = formatBMI(bmi);
                weightSpan.appendChild(bmiBadge);
            }
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.dataset.date = entry.date;
        deleteBtn.setAttribute('aria-label', `Delete entry for ${dateStr}`);
        deleteBtn.textContent = 'Delete';

        div.appendChild(dateSpan);
        div.appendChild(weightSpan);
        div.appendChild(deleteBtn);
        historyList.appendChild(div);
    });
}

function renderChart(unitText) {
    // Toggle between chart and empty state
    if (weightData.length === 0) {
        chartContainer.style.display = 'none';
        chartEmptyState.style.display = 'flex';
        return;
    }

    chartContainer.style.display = 'block';
    chartEmptyState.style.display = 'none';

    const labels = weightData.map(entry => {
        const d = parseLocalDate(entry.date);
        return d.toLocaleDateString(getDateLocale(), isUsFormat ? { month: 'short', day: 'numeric' } : { day: 'numeric', month: 'short' });
    });

    // Determine data points: weight or BMI
    let dataPoints, yAxisLabel, chartTitle;
    if (isBMIChart && userHeightCm) {
        dataPoints = weightData.map(entry => {
            const bmi = calculateBMI(entry.weightInKg, userHeightCm);
            return bmi !== null ? parseFloat(bmi.toFixed(1)) : null;
        });
        yAxisLabel = 'BMI';
        chartTitle = 'BMI';
    } else {
        dataPoints = weightData.map(entry => parseFloat(getDisplayWeight(entry.weightInKg)));
        yAxisLabel = `Weight (${unitText})`;
        chartTitle = `Weight (${unitText})`;
    }

    // Theme specific colors for the chart (Windows 11 Fluent Nordic Spruce)
    const chartFont = "'Segoe UI Variable', 'Segoe UI', 'Inter', system-ui, sans-serif";
    const accentColor = isDarkTheme ? '#38D3B7' : '#0F7B6C';
    const tooltipBg = isDarkTheme ? 'rgba(38, 42, 46, 0.96)' : 'rgba(255, 255, 255, 0.96)';
    const tooltipBorder = isDarkTheme ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 30, 0.10)';
    const textColor = isDarkTheme ? '#B4BFC8' : '#4D5B66';
    const tooltipTitleColor = isDarkTheme ? '#F3F6F8' : '#172026';
    const gridColor = isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 30, 0.06)';
    const pointBorderColor = isDarkTheme ? '#262A2E' : '#FFFFFF';

    const areaGradient = ctx.createLinearGradient(0, 0, 0, 280);
    areaGradient.addColorStop(0, isDarkTheme ? 'rgba(56, 211, 183, 0.24)' : 'rgba(15, 123, 108, 0.18)');
    areaGradient.addColorStop(1, isDarkTheme ? 'rgba(56, 211, 183, 0.0)' : 'rgba(15, 123, 108, 0.0)');

    const datasets = [{
        label: chartTitle,
        data: dataPoints,
        borderColor: accentColor,
        backgroundColor: areaGradient,
        borderWidth: 2.5,
        pointBackgroundColor: accentColor,
        pointBorderColor: pointBorderColor,
        pointBorderWidth: 2,
        pointHoverBackgroundColor: pointBorderColor,
        pointHoverBorderColor: accentColor,
        pointHoverBorderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.35
    }];

    // Add BMI reference lines when in BMI mode
    if (isBMIChart && userHeightCm) {
        const refLines = [
            { bmi: 18.5, color: isDarkTheme ? '#60CDFF' : '#0067C0', label: 'Underweight' },
            { bmi: 25, color: accentColor, label: 'Normal max' },
            { bmi: 30, color: isDarkTheme ? '#F5B74F' : '#C87A19', label: 'Overweight max' }
        ];
        refLines.forEach(ref => {
            datasets.push({
                label: ref.label,
                data: weightData.map(() => ref.bmi),
                borderColor: ref.color,
                borderWidth: 1,
                borderDash: [4, 4],
                pointRadius: 0,
                pointHoverRadius: 0,
                fill: false,
                tension: 0,
                order: 2
            });
        });
    }

    // Add goal line if set (weight mode only, or BMI goal if we calculated it)
    if (goalWeightKg !== null) {
        let goalValue;
        if (isBMIChart && userHeightCm) {
            goalValue = parseFloat(calculateBMI(goalWeightKg, userHeightCm).toFixed(1));
        } else {
            goalValue = parseFloat(getDisplayWeight(goalWeightKg));
        }
        datasets.push({
            label: isBMIChart && userHeightCm ? 'Goal BMI' : `Goal (${unitText})`,
            data: weightData.map(() => goalValue),
            borderColor: isDarkTheme ? '#F5B74F' : '#C87A19',
            borderWidth: 2,
            borderDash: [6, 4],
            pointRadius: 0,
            pointHoverRadius: 0,
            fill: false,
            tension: 0,
            order: 1
        });
    }

    const showLegend = goalWeightKg !== null || (isBMIChart && userHeightCm);

    if (weightChart) {
        // Efficient update: just update data instead of destroying
        weightChart.data.labels = labels;
        weightChart.data.datasets = datasets;
        weightChart.options.plugins.legend.display = showLegend;
        weightChart.options.plugins.legend.labels.color = textColor;
        weightChart.options.plugins.tooltip.backgroundColor = tooltipBg;
        weightChart.options.plugins.tooltip.borderColor = tooltipBorder;
        weightChart.options.plugins.tooltip.titleColor = tooltipTitleColor;
        weightChart.options.plugins.tooltip.bodyColor = textColor;
        weightChart.options.scales.y.title.text = yAxisLabel;
        weightChart.options.scales.y.title.color = textColor;
        weightChart.options.scales.y.grid.color = gridColor;
        weightChart.options.scales.y.ticks.color = textColor;
        weightChart.options.scales.x.ticks.color = textColor;
        weightChart.update('none'); // 'none' mode for performance
    } else {
        // Chart.js Configuration
        weightChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: showLegend,
                        labels: {
                            color: textColor,
                            font: { family: chartFont, size: 12 },
                            usePointStyle: true,
                            filter: function(item) {
                                // Hide BMI reference lines from legend to keep it clean
                                if (isBMIChart && userHeightCm) {
                                    return !item.text.includes('Underweight') && 
                                           !item.text.includes('Normal max') && 
                                           !item.text.includes('Overweight max');
                                }
                                return true;
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: tooltipBg,
                        titleColor: tooltipTitleColor,
                        bodyColor: textColor,
                        borderColor: tooltipBorder,
                        borderWidth: 1,
                        cornerRadius: 8,
                        padding: 10,
                        displayColors: false,
                        titleFont: { family: chartFont, weight: '600', size: 13 },
                        bodyFont: { family: chartFont, size: 13 },
                        callbacks: {
                            label: function(context) {
                                const label = context.dataset.label;
                                const isBmiLine = label.includes('BMI') || label === 'Underweight' || label === 'Normal max' || label === 'Overweight max';
                                return `${label}: ${context.parsed.y}${isBmiLine ? '' : ` ${unitText}`}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        border: { display: false },
                        title: {
                            display: true,
                            text: yAxisLabel,
                            color: textColor,
                            font: {
                                family: chartFont,
                                size: 12,
                                weight: '500'
                            }
                        },
                        grid: {
                            color: gridColor
                        },
                        ticks: {
                            color: textColor,
                            font: {
                                family: chartFont,
                                size: 12
                            }
                        }
                    },
                    x: {
                        border: { display: false },
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: textColor,
                            font: {
                                family: chartFont,
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }
}

// ─── Touch Swipe for Calendar (Mobile) ───

let touchStartX = 0;
let touchEndX = 0;

customCalendar.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

customCalendar.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left -> next month
            calViewDate.setMonth(calViewDate.getMonth() + 1);
        } else {
            // Swipe right -> previous month
            calViewDate.setMonth(calViewDate.getMonth() - 1);
        }
        renderCalendar();
    }
}

// ─── Service Worker Registration (PWA, web only) ───

const isElectronApp = Boolean(window.weightTrackerApi && window.weightTrackerApi.isElectron);
const isHttpOrigin = window.location.protocol === 'https:' || window.location.protocol === 'http:';

if ('serviceWorker' in navigator && !isElectronApp && isHttpOrigin) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => {
            console.log('ServiceWorker registration failed:', err);
        });
    });
}

// Start app
init();
