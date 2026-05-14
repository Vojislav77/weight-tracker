// Conversion constant
const KG_TO_LBS = 2.20462;

// State
let weightData = [];
let isLbs = false; // default to kg
let isDarkTheme = false; // default to light theme
let weightChart = null;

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

// Calendar State
let calViewDate = new Date();
let calSelectedDate = null;

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function renderCalendar() {
    const year = calViewDate.getFullYear();
    const month = calViewDate.getMonth();
    calMonthLabel.textContent = MONTHS[month];
    calYearLabel.textContent = year;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    calDays.innerHTML = '';

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-day empty';
        calDays.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        cell.className = 'cal-day';
        cell.textContent = d;

        const cellDate = new Date(year, month, d);
        const cellStr = cellDate.toISOString().split('T')[0];

        if (today.getFullYear() === year && today.getMonth() === month && today.getDate() === d) {
            cell.classList.add('today');
        }
        if (calSelectedDate === cellStr) {
            cell.classList.add('selected');
        }

        cell.addEventListener('click', () => {
            calSelectedDate = cellStr;
            dateInput.value = cellStr;
            // Format for display
            const displayDate = cellDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
            dateDisplay.value = displayDate;
            customCalendar.classList.remove('open');
            dateDisplay.classList.remove('open');
            renderCalendar();
        });

        calDays.appendChild(cell);
    }
}

function openCalendar() {
    const rect = dateDisplay.getBoundingClientRect();
    const scrollY = window.scrollY || window.pageYOffset;
    const scrollX = window.scrollX || window.pageXOffset;
    customCalendar.style.top = (rect.bottom + scrollY + 8) + 'px';
    customCalendar.style.left = (rect.left + scrollX) + 'px';
    customCalendar.classList.add('open');
    dateDisplay.classList.add('open');
    renderCalendar();
}

function closeCalendar() {
    customCalendar.classList.remove('open');
    dateDisplay.classList.remove('open');
}

dateDisplay.addEventListener('click', (e) => {
    e.stopPropagation();
    if (customCalendar.classList.contains('open')) {
        closeCalendar();
    } else {
        openCalendar();
    }
});

calIconBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (customCalendar.classList.contains('open')) {
        closeCalendar();
    } else {
        openCalendar();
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

// Initialize App
function init() {
    // Set today's date as default
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    calSelectedDate = todayStr;
    dateInput.value = todayStr;
    dateDisplay.value = today.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    calViewDate = new Date(today.getFullYear(), today.getMonth(), 1);

    // Load data from LocalStorage
    const storedData = localStorage.getItem('weightData');
    if (storedData) {
        weightData = JSON.parse(storedData);
        // Sort by date ascending
        weightData.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    // Load user preference for unit
    const storedUnit = localStorage.getItem('isLbs');
    if (storedUnit !== null) {
        isLbs = storedUnit === 'true';
        unitToggle.checked = isLbs;
    }

    // Load user preference for theme
    const storedTheme = localStorage.getItem('isDarkTheme');
    if (storedTheme !== null) {
        isDarkTheme = storedTheme === 'true';
    }
    themeToggle.checked = isDarkTheme;
    applyTheme();

    updateUI();
}

// Event Listeners
themeToggle.addEventListener('change', (e) => {
    isDarkTheme = e.target.checked;
    localStorage.setItem('isDarkTheme', isDarkTheme);
    applyTheme();
    renderChart(isLbs ? 'lbs' : 'kg');
});

unitToggle.addEventListener('change', (e) => {
    isLbs = e.target.checked;
    localStorage.setItem('isLbs', isLbs);
    updateUI();
});

historyToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
        historyContent.classList.remove('collapsed');
    } else {
        historyContent.classList.add('collapsed');
    }
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const date = dateInput.value;
    const rawWeight = parseFloat(weightInput.value);
    
    if (!date || isNaN(rawWeight)) return;

    // Store everything in KG internally
    const weightInKg = isLbs ? rawWeight / KG_TO_LBS : rawWeight;

    // Check if date already exists and update, or add new
    const existingIndex = weightData.findIndex(entry => entry.date === date);
    if (existingIndex >= 0) {
        weightData[existingIndex].weightInKg = weightInKg;
    } else {
        weightData.push({ date, weightInKg });
    }

    // Re-sort
    weightData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    saveData();
    updateUI();
    
    // Clear input
    weightInput.value = '';
    // Reset date to today
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    calSelectedDate = todayStr;
    dateInput.value = todayStr;
    dateDisplay.value = today.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
});

// Helper functions
function saveData() {
    localStorage.setItem('weightData', JSON.stringify(weightData));
}

function deleteEntry(date) {
    weightData = weightData.filter(entry => entry.date !== date);
    saveData();
    updateUI();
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
}

// UI Updates
function updateUI() {
    const unitText = isLbs ? 'lbs' : 'kg';
    currentUnitLabel.textContent = unitText;
    
    renderHistory(unitText);
    renderChart(unitText);
}

function renderHistory(unitText) {
    historyList.innerHTML = '';
    
    if (weightData.length === 0) {
        historyList.innerHTML = '<p style="text-align:center; color: var(--text-muted); padding: 1rem;">No entries yet. Start tracking!</p>';
        return;
    }

    // Show newest first in history
    const reversedData = [...weightData].reverse();

    reversedData.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'history-item';
        
        // Format date nicely
        const dateObj = new Date(entry.date);
        const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        
        div.innerHTML = `
            <span class="history-date">${dateStr}</span>
            <span class="history-weight">${getDisplayWeight(entry.weightInKg)} ${unitText}</span>
            <button class="btn-delete" onclick="deleteEntry('${entry.date}')">Delete</button>
        `;
        historyList.appendChild(div);
    });
}

function renderChart(unitText) {
    const labels = weightData.map(entry => {
        const d = new Date(entry.date);
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    });
    
    const dataPoints = weightData.map(entry => parseFloat(getDisplayWeight(entry.weightInKg)));

    if (weightChart) {
        weightChart.destroy();
    }

    // Theme specific colors for the chart
    const tooltipBg = isDarkTheme ? 'rgba(30, 30, 46, 0.9)' : 'rgba(255, 255, 255, 0.9)';
    const textColor = isDarkTheme ? '#e0e0e0' : '#334e68';
    const gridColor = isDarkTheme ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    const pointBorderColor = isDarkTheme ? '#121212' : '#ffffff';

    // Chart.js Configuration
    weightChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `Weight (${unitText})`,
                data: dataPoints,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderWidth: 3,
                pointBackgroundColor: '#06b6d4',
                pointBorderColor: pointBorderColor,
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#06b6d4',
                pointRadius: 5,
                pointHoverRadius: 7,
                fill: true,
                tension: 0.4 // smooth curves
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: tooltipBg,
                    titleColor: textColor,
                    bodyColor: textColor,
                    borderColor: 'rgba(16, 185, 129, 0.5)',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y} ${unitText}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: "'Outfit', sans-serif"
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: "'Outfit', sans-serif"
                        }
                    }
                }
            }
        }
    });
}

// Start app
init();
