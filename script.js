const calendarEl = document.getElementById('calendar');
const monthTitle = document.getElementById('month-title');
const weightInput = document.getElementById('weight-input');
const saveWeightBtn = document.getElementById('save-weight');
const weightDisplay = document.getElementById('weight-display');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');

let currentDate = new Date();
let currentYear = currentDate.getFullYear();
let currentMonth = currentDate.getMonth();

const realToday = new Date();
const realTodayYear = realToday.getFullYear();
const realTodayMonth = realToday.getMonth();
const realTodayDate = realToday.getDate();

let habits = JSON.parse(localStorage.getItem('habits')) || {};
let weights = JSON.parse(localStorage.getItem('weights')) || {};

const todayKey = `${realTodayYear}-${realTodayMonth + 1}-${realTodayDate}`;

function createDayElement(year, month, day, isOtherMonth) {
    const dateKey = `${year}-${month + 1}-${day}`;
    const dayEl = document.createElement('div');
    dayEl.classList.add('day');

    if (isOtherMonth) {
        dayEl.classList.add('other-month');
    } else {
        if (year < realTodayYear || (year === realTodayYear && month < realTodayMonth) || (year === realTodayYear && month === realTodayMonth && day < realTodayDate)) {
            dayEl.classList.add('past');
        } else if (year === realTodayYear && month === realTodayMonth && day === realTodayDate) {
            dayEl.classList.add('today');
        } else {
            dayEl.classList.add('future');
        }
    }

    const headerEl = document.createElement('div');
    headerEl.classList.add('day-header');

    const dateNum = document.createElement('span');
    dateNum.classList.add('date-num');
    dateNum.textContent = day;
    headerEl.appendChild(dateNum);

    if (weights[dateKey]) {
        const weightSpan = document.createElement('span');
        weightSpan.classList.add('day-weight');
        weightSpan.textContent = `${weights[dateKey]}kg`;
        headerEl.appendChild(weightSpan);
    }
    dayEl.appendChild(headerEl);

    const stampsGrid = document.createElement('div');
    stampsGrid.classList.add('stamps-grid');

    let dayHabits = habits[dateKey] || [false, false, false, false];

    for (let j = 0; j < 4; j++) {
        const stampEl = document.createElement('div');
        stampEl.classList.add('stamp', `stamp-${j}`);
        
        if (dayHabits[j]) {
            stampEl.classList.add('active');
        }

        stampEl.addEventListener('click', () => {
            dayHabits[j] = !dayHabits[j];
            habits[dateKey] = dayHabits;
            localStorage.setItem('habits', JSON.stringify(habits));
            stampEl.classList.toggle('active');
        });
        
        stampsGrid.appendChild(stampEl);
    }

    dayEl.appendChild(stampsGrid);
    calendarEl.appendChild(dayEl);
}

function renderCalendar() {
    calendarEl.innerHTML = '';
    monthTitle.textContent = `${currentYear}年 ${currentMonth + 1}月`;

    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

    for (let x = firstDayIndex; x > 0; x--) {
        const pDay = prevMonthDays - x + 1;
        let pYear = currentYear;
        let pMonth = currentMonth - 1;
        if (pMonth < 0) { pMonth = 11; pYear--; }
        createDayElement(pYear, pMonth, pDay, true);
    }

    for (let i = 1; i <= daysInMonth; i++) {
        createDayElement(currentYear, currentMonth, i, false);
    }

    const totalCells = firstDayIndex + daysInMonth;
    const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    
    for (let j = 1; j <= remainingCells; j++) {
        let nYear = currentYear;
        let nMonth = currentMonth + 1;
        if (nMonth > 11) { nMonth = 0; nYear++; }
        createDayElement(nYear, nMonth, j, true);
    }
}

prevMonthBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar();
});

if (weights[todayKey]) {
    weightDisplay.textContent = `今日の記録: ${weights[todayKey]} kg`;
}

saveWeightBtn.addEventListener('click', () => {
    const val = weightInput.value;
    if (val) {
        weights[todayKey] = val;
        localStorage.setItem('weights', JSON.stringify(weights));
        weightDisplay.textContent = `今日の記録: ${val} kg`;
        weightInput.value = '';
        renderCalendar();
    }
});

renderCalendar();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(err => {
            console.log('Service Worker failed:', err);
        });
    });
}