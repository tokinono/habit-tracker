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

let isWeeklyView = false;

const realToday = new Date();
const realTodayYear = realToday.getFullYear();
const realTodayMonth = realToday.getMonth();
const realTodayDate = realToday.getDate();

// ローカルストレージからデータを読み込む
let habits = JSON.parse(localStorage.getItem('habits')) || {};
let weights = JSON.parse(localStorage.getItem('weights')) || {};
let comments = JSON.parse(localStorage.getItem('comments')) || {};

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

    // --- 左側のコンテナ（日付・体重・スタンプ） ---
    const leftContent = document.createElement('div');
    leftContent.classList.add('day-left');

    const headerEl = document.createElement('div');
    headerEl.classList.add('day-header');

    const dateNum = document.createElement('span');
    dateNum.classList.add('date-num');
    dateNum.textContent = day; // 余分な曜日表示を削除し、元に戻しました
    headerEl.appendChild(dateNum);

    if (weights[dateKey]) {
        const weightSpan = document.createElement('span');
        weightSpan.classList.add('day-weight');
        weightSpan.textContent = `${weights[dateKey]}kg`;
        headerEl.appendChild(weightSpan);
    }
    leftContent.appendChild(headerEl);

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

    leftContent.appendChild(stampsGrid);
    dayEl.appendChild(leftContent);

    // --- 右側のコンテナ（コメント欄） ---
    const rightContent = document.createElement('div');
    rightContent.classList.add('day-right');

    const commentBox = document.createElement('textarea');
    commentBox.classList.add('day-comment');
    commentBox.placeholder = "コメント...";
    commentBox.cols = 30; // 約30文字分の幅
    commentBox.rows = 3;  // 3行分の高さ
    commentBox.value = comments[dateKey] || "";

    // コメントが入力・変更されたら保存する処理
    commentBox.addEventListener('change', (e) => {
        comments[dateKey] = e.target.value;
        localStorage.setItem('comments', JSON.stringify(comments));
    });

    rightContent.appendChild(commentBox);
    dayEl.appendChild(rightContent);

    calendarEl.appendChild(dayEl);
}

function renderCalendar() {
    calendarEl.innerHTML = '';
    const weekdaysEl = document.querySelector('.weekdays');

    if (isWeeklyView) {
        monthTitle.textContent = "1週間表示";
        calendarEl.classList.add('weekly-mode'); 
        if (weekdaysEl) weekdaysEl.style.display = 'none'; 
        
        const start = new Date(currentYear, currentMonth, currentDate.getDate());
        start.setDate(start.getDate() - start.getDay()); 

        for (let i = 0; i < 7; i++) {
            const d = new Date(start);
            d.setDate(d.getDate() + i);
            createDayElement(d.getFullYear(), d.getMonth(), d.getDate(), false);
        }
    } else {
        monthTitle.textContent = `${currentYear}年 ${currentMonth + 1}月`;
        calendarEl.classList.remove('weekly-mode'); 
        if (weekdaysEl) weekdaysEl.style.display = 'grid'; 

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
}

// 表示切替ボタンの動作
const toggleBtn = document.getElementById('toggle-btn');
if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
        isWeeklyView = !isWeeklyView;
        renderCalendar();
    });
}

prevMonthBtn.addEventListener('click', () => {
    if (isWeeklyView) {
        currentDate.setDate(currentDate.getDate() - 7);
        currentMonth = currentDate.getMonth();
        currentYear = currentDate.getFullYear();
    } else {
        currentMonth--;
        if (currentMonth < 0) { currentMonth = 11; currentYear--; }
        currentDate.setFullYear(currentYear);
        currentDate.setMonth(currentMonth);
    }
    renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
    if (isWeeklyView) {
        currentDate.setDate(currentDate.getDate() + 7);
        currentMonth = currentDate.getMonth();
        currentYear = currentDate.getFullYear();
    } else {
        currentMonth++;
        if (currentMonth > 11) { currentMonth = 0; currentYear++; }
        currentDate.setFullYear(currentYear);
        currentDate.setMonth(currentMonth);
    }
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