
"use strict";

/* =========================================
   LOKSEWA TAYARI - STUDY CALENDAR
   Complete Replacement
   English AD Calendar Only
   With animation.js integration
========================================= */

const STORAGE_KEY = "loksewa_calendar_tasks_v1";

/* =========================================
   1. DOM ELEMENTS
========================================= */

const calendarGrid = document.getElementById("calendarGrid");
const englishMonth = document.getElementById("englishMonth");
const todayEnglish = document.getElementById("todayEnglish");

const selectedWeekday = document.getElementById("selectedWeekday");
const selectedEnglishDate = document.getElementById("selectedEnglishDate");
const detailEnglishDate = document.getElementById("detailEnglishDate");
const detailWeekday = document.getElementById("detailWeekday");
const selectedDateSummary = document.getElementById("selectedDateSummary");

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");
const taskTime = document.getElementById("taskTime");

const dailyTaskList = document.getElementById("dailyTaskList");
const dailyTaskCount = document.getElementById("dailyTaskCount");

const totalTasksElement = document.getElementById("totalTasks");
const completedTasksElement = document.getElementById("completedTasks");
const upcomingEventsElement = document.getElementById("upcomingEvents");
const upcomingEventsList = document.getElementById("upcomingEventsList");

const previousMonthBtn = document.getElementById("previousMonth");
const nextMonthBtn = document.getElementById("nextMonth");
const goTodayBtn = document.getElementById("goTodayBtn");
const currentYearElement = document.getElementById("currentYear");

const requiredElements = [
    calendarGrid,
    englishMonth,
    todayEnglish,
    selectedWeekday,
    selectedEnglishDate,
    detailEnglishDate,
    selectedDateSummary,
    taskForm,
    taskTitle,
    taskSubject,
    taskTime,
    dailyTaskList,
    dailyTaskCount,
    totalTasksElement,
    completedTasksElement,
    upcomingEventsElement,
    upcomingEventsList,
    previousMonthBtn,
    nextMonthBtn,
    goTodayBtn
];

if (requiredElements.some(element => !element)) {
    console.error("Calendar initialization failed: Missing HTML elements.");
    throw new Error("Calendar HTML structure is incomplete.");
}

/* =========================================
   2. ANIMATION HELPER
========================================= */

function runAnimation(method, element) {
    if (
        window.CalendarAnimations &&
        typeof window.CalendarAnimations[method] === "function"
    ) {
        if (element) {
            window.CalendarAnimations[method](element);
        } else {
            window.CalendarAnimations[method]();
        }
    }
}

/* =========================================
   3. DATE CONFIGURATION
========================================= */

const MONTHS = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

const WEEKDAYS = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
];

/* =========================================
   4. CURRENT DATE
========================================= */

function getToday() {
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );
}

const today = getToday();

let currentMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

let selectedDate = new Date(today);

/* =========================================
   5. DATE HELPER FUNCTIONS
========================================= */

function cloneDate(date) {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );
}

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function sameDate(dateA, dateB) {
    return dateKey(dateA) === dateKey(dateB);
}

function formatFullDate(date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    }).format(date);
}

function formatMonthYear(date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric"
    }).format(date);
}

function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    }).format(date);
}

/* =========================================
   6. LOCAL STORAGE
========================================= */

function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return [];

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) return [];

        return parsed.filter(task => {
            return (
                task &&
                typeof task.id === "string" &&
                typeof task.date === "string" &&
                typeof task.title === "string" &&
                typeof task.subject === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(task.date)
            );
        }).map(task => ({
            ...task,
            completed: Boolean(task.completed),
            time: typeof task.time === "string" ? task.time : ""
        }));

    } catch (error) {
        console.error("Could not load calendar tasks:", error);
        return [];
    }
}

let tasks = loadTasks();

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;

    } catch (error) {
        console.error("Could not save tasks:", error);

        alert(
            "Tasks save हुन सकेन। Browser storage जाँच गर्नुहोस्।"
        );

        return false;
    }
}

/* =========================================
   7. HEADER
========================================= */

function updateTodayHeader() {
    todayEnglish.textContent = formatFullDate(today);

    if (currentYearElement) {
        currentYearElement.textContent = today.getFullYear();
    }
}

function updateMonthHeader() {
    englishMonth.textContent = formatMonthYear(currentMonth);
}

/* =========================================
   8. TASK HELPERS
========================================= */

function getTasksForDate(date) {
    const key = dateKey(date);

    return tasks.filter(task => task.date === key);
}

/* =========================================
   9. RENDER CALENDAR
========================================= */

function renderCalendar() {
    calendarGrid.innerHTML = "";

    updateMonthHeader();

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const previousMonthLastDay = new Date(
        year,
        month,
        0
    ).getDate();

    for (let index = 0; index < 42; index++) {
        let dayDate;

        if (index < startingDay) {
            const day =
                previousMonthLastDay - startingDay + index + 1;

            dayDate = new Date(year, month - 1, day);

        } else if (index >= startingDay + totalDays) {
            const day =
                index - startingDay - totalDays + 1;

            dayDate = new Date(year, month + 1, day);

        } else {
            const day = index - startingDay + 1;
            dayDate = new Date(year, month, day);
        }

        createCalendarDay(dayDate, month);
    }

    runAnimation("animateCalendar");
}

/* =========================================
   10. CREATE CALENDAR DAY
========================================= */

function createCalendarDay(date, visibleMonth) {
    const cell = document.createElement("button");

    cell.type = "button";
    cell.className = "calendar-day";

    const isCurrentMonth = date.getMonth() === visibleMonth;
    const isToday = sameDate(date, today);
    const isSelected = sameDate(date, selectedDate);

    if (!isCurrentMonth) cell.classList.add("other-month");
    if (isToday) cell.classList.add("today");
    if (isSelected) cell.classList.add("selected");

    cell.setAttribute("aria-label", formatFullDate(date));
    cell.setAttribute("aria-pressed", String(isSelected));

    const englishDay = document.createElement("span");

    englishDay.className = "day-english";
    englishDay.textContent = date.getDate();

    cell.appendChild(englishDay);

    const dayTasks = getTasksForDate(date);

    if (dayTasks.length > 0) {
        const eventContainer = document.createElement("div");

        eventContainer.className = "day-events";

        dayTasks.slice(0, 2).forEach(task => {
            const badge = document.createElement("span");

            badge.className = "day-event task";
            badge.textContent = task.title;
            badge.title = task.title;

            eventContainer.appendChild(badge);
        });

        if (dayTasks.length > 2) {
            const more = document.createElement("span");

            more.className = "day-event";
            more.textContent = `+${dayTasks.length - 2} more`;

            eventContainer.appendChild(more);
        }

        cell.appendChild(eventContainer);
    }

    cell.addEventListener("click", () => {
        selectDate(date);
    });

    calendarGrid.appendChild(cell);
}

/* =========================================
   11. SELECT DATE
========================================= */

function selectDate(date) {
    selectedDate = cloneDate(date);

    currentMonth = new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );

    renderCalendar();
    renderSelectedDate();
    renderDailyTasks();
    updateSummary();

    runAnimation("animatePanel", selectedDateSummary);
}

/* =========================================
   12. SELECTED DATE DETAILS
========================================= */

function renderSelectedDate() {
    const weekday = WEEKDAYS[selectedDate.getDay()];
    const english = formatFullDate(selectedDate);

    selectedWeekday.textContent = weekday;
    selectedEnglishDate.textContent = english;
    detailEnglishDate.textContent = english;

    if (detailWeekday) {
        detailWeekday.textContent = weekday;
    }

    selectedDateSummary.textContent =
        `${selectedDate.getDate()} ${MONTHS[selectedDate.getMonth()]}`;
}

/* =========================================
   13. ADD TASK
========================================= */

function addTask(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const subject = taskSubject.value;
    const time = taskTime.value;

    if (!title || !subject) {
        alert("Please enter a task name and select a subject.");
        return;
    }

    const newTask = {
        id: crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,

        date: dateKey(selectedDate),
        title,
        subject,
        time: time || "",
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    if (!saveTasks()) {
        tasks.pop();
        return;
    }

    taskForm.reset();

    renderCalendar();
    renderDailyTasks();
    updateSummary();

    runAnimation("animateTasks");
}

/* =========================================
   14. TOGGLE TASK COMPLETION
========================================= */

function toggleTask(taskId) {
    const task = tasks.find(item => item.id === taskId);

    if (!task) return;

    const previousStatus = task.completed;

    task.completed = !task.completed;

    if (!saveTasks()) {
        task.completed = previousStatus;
        return;
    }

    renderCalendar();
    renderDailyTasks();
    updateSummary();

    runAnimation("animateTasks");
}

/* =========================================
   15. DELETE TASK
========================================= */

function deleteTask(taskId) {
    const confirmed = confirm(
        "Are you sure you want to delete this study task?"
    );

    if (!confirmed) return;

    const previousTasks = [...tasks];

    tasks = tasks.filter(task => task.id !== taskId);

    if (!saveTasks()) {
        tasks = previousTasks;
        return;
    }

    renderCalendar();
    renderDailyTasks();
    updateSummary();

    runAnimation("animateTasks");
}

/* =========================================
   16. RENDER DAILY TASKS
========================================= */

function renderDailyTasks() {
    dailyTaskList.innerHTML = "";

    const selectedTasks = getTasksForDate(selectedDate);

    dailyTaskCount.textContent = selectedTasks.length;

    if (selectedTasks.length === 0) {
        const empty = document.createElement("div");

        empty.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "📝";

        const message = document.createElement("p");
        message.textContent = "No tasks planned yet.";

        const description = document.createElement("span");
        description.textContent = "Add a study task for this date.";

        empty.append(icon, message, description);
        dailyTaskList.appendChild(empty);

        return;
    }

    selectedTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            `Mark ${task.title} as completed`
        );

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const information = document.createElement("div");
        information.className = "task-information";

        if (task.completed) {
            information.classList.add("completed");
        }

        const title = document.createElement("h4");
        title.textContent = task.title;

        const details = document.createElement("p");

        const timeText = task.time
            ? ` • ${formatTime(task.time)}`
            : "";

        details.textContent = `${task.subject}${timeText}`;

        information.append(title, details);

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-task-btn";
        deleteButton.textContent = "×";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${task.title}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        item.append(checkbox, information, deleteButton);

        dailyTaskList.appendChild(item);
    });

    runAnimation("animateTasks");
}

/* =========================================
   17. UPCOMING EVENTS
========================================= */

function renderUpcomingEvents() {
    upcomingEventsList.innerHTML = "";

    const upcoming = tasks
        .filter(task => {
            const taskDate = new Date(`${task.date}T00:00:00`);

            return taskDate >= today && !task.completed;
        })
        .sort((a, b) => {
            const dateA = `${a.date} ${a.time || "00:00"}`;
            const dateB = `${b.date} ${b.time || "00:00"}`;

            return dateA.localeCompare(dateB);
        })
        .slice(0, 5);

    if (upcoming.length === 0) {
        const empty = document.createElement("div");

        empty.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "📆";

        const message = document.createElement("p");
        message.textContent = "No upcoming events.";

        const description = document.createElement("span");
        description.textContent =
            "Your pending study tasks will appear here.";

        empty.append(icon, message, description);
        upcomingEventsList.appendChild(empty);

        return;
    }

    upcoming.forEach(task => {
        const item = document.createElement("div");

        item.className = "event-item";
        item.tabIndex = 0;
        item.setAttribute("role", "button");

        item.setAttribute(
            "aria-label",
            `Open task ${task.title}`
        );

        const taskDate = new Date(`${task.date}T00:00:00`);

        const dateBox = document.createElement("div");
        dateBox.className = "event-date";

        const day = document.createElement("strong");
        day.textContent = taskDate.getDate();

        const month = document.createElement("span");
        month.textContent =
            MONTHS[taskDate.getMonth()].slice(0, 3).toUpperCase();

        dateBox.append(day, month);

        const information = document.createElement("div");
        information.className = "event-information";

        const title = document.createElement("h4");
        title.textContent = task.title;

        const details = document.createElement("p");

        const timeText = task.time
            ? ` • ${formatTime(task.time)}`
            : "";

        details.textContent = `${task.subject}${timeText}`;

        information.append(title, details);
        item.append(dateBox, information);

        const openTaskDate = () => selectDate(taskDate);

        item.addEventListener("click", openTaskDate);

        item.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openTaskDate();
            }
        });

        upcomingEventsList.appendChild(item);
    });

    runAnimation("animateTasks");
}

/* =========================================
   18. SUMMARY COUNTERS
========================================= */

function updateSummary() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const upcoming = tasks.filter(task => {
        const taskDate = new Date(`${task.date}T00:00:00`);

        return taskDate >= today && !task.completed;
    }).length;

    totalTasksElement.textContent = total;
    completedTasksElement.textContent = completed;
    upcomingEventsElement.textContent = upcoming;

    renderUpcomingEvents();

    runAnimation("animateTasks");
}

/* =========================================
   19. MONTH NAVIGATION
========================================= */

function changeMonth(amount) {
    currentMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + amount,
        1
    );

    const selectedDay = selectedDate.getDate();

    const lastDayOfNewMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + 1,
        0
    ).getDate();

    selectedDate = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        Math.min(selectedDay, lastDayOfNewMonth)
    );

    renderCalendar();
    renderSelectedDate();
    renderDailyTasks();
    updateSummary();
}

function goToToday() {
    currentMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    selectedDate = cloneDate(today);

    renderCalendar();
    renderSelectedDate();
    renderDailyTasks();
    updateSummary();
}

/* =========================================
   20. EVENT LISTENERS
========================================= */

previousMonthBtn.addEventListener("click", () => {
    changeMonth(-1);
});

nextMonthBtn.addEventListener("click", () => {
    changeMonth(1);
});

goTodayBtn.addEventListener("click", () => {
    goToToday();
});

taskForm.addEventListener("submit", addTask);

/* =========================================
   21. INITIALIZE CALENDAR
========================================= */

function initializeCalendar() {
    updateTodayHeader();

    renderCalendar();
    renderSelectedDate();
    renderDailyTasks();
    updateSummary();

    console.log(
        "LokSewa Tayari Calendar initialized successfully."
    );
}

initializeCalendar();
