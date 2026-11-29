
"use strict";

/* =========================================================
   LOKSEWA TAYARI
   COMPLETE DASHBOARD SCRIPT
   Version: 5.0

   Features:
   - Dashboard statistics
   - NRB and Nayab Subba chapter tracking
   - Weekly study routine
   - Study timer and session tracking
   - Performance charts
   - Profile management
   - Settings and themes
   - Import / Export
   - LocalStorage persistence
========================================================= */


/* =========================================================
   1. CONFIGURATION
========================================================= */

const STORAGE_KEY = "loksewa_tayari_dashboard_v1";

const DEFAULT_PROFILE_IMAGE = "assets/images/sajankhadka.jpg";

const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

const NRB_CHAPTERS = [
    "Accounting (लेखा)",
    "Information Technology (सूचना प्रविधि)",
    "Management (व्यवस्थापन)",
    "Constitution and Banking Laws (संविधान तथा बैंकिङ कानून)",
    "Banking (बैंकिङ)",
    "Economics (अर्थशास्त्र)",
    "Mathematics (गणित)"
];

const NAYAB_CHAPTERS = [
    "Constitutional System (संवैधानिक व्यवस्था)",
    "Public Administration (सार्वजनिक प्रशासन)",
    "Governance System (शासन प्रणाली)",
    "Public Management (सार्वजनिक व्यवस्थापन)",
    "General Knowledge (सामान्य ज्ञान)",
    "IQ and General Mathematics (बौद्धिक परीक्षण तथा गणित)"
];

const DEFAULT_ACTIVITIES = [
    {
        id: "morning-revision",
        name: "Morning Revision"
    },
    {
        id: "nrb-preparation",
        name: "NRB Preparation"
    },
    {
        id: "mathematics-practice",
        name: "Mathematics / IQ Practice"
    },
    {
        id: "nayab-subba",
        name: "Nayab Subba Preparation"
    },
    {
        id: "current-affairs",
        name: "Current Affairs"
    },
    {
        id: "evening-revision",
        name: "Evening Revision"
    }
];

const DEFAULT_SETTINGS = {
    theme: "light",
    accentColor: "#5479ed",
    fontSize: "medium",
    animations: true,
    notifications: false,
    dailyGoal: 8,
    defaultSubject: "NRB Assistant"
};


/* =========================================================
   2. DOM HELPERS
========================================================= */

const $ = (id) => document.getElementById(id);

const getAll = (selector) => {
    return Array.from(document.querySelectorAll(selector));
};

function safeText(element, value) {
    if (element) {
        element.textContent = value;
    }
}

function showModal(modal) {
    if (!modal) return;

    modal.style.display = "flex";
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
}

function hideModal(modal) {
    if (!modal) return;

    modal.classList.remove("active");
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
}

function closeAllModals() {
    getAll(".modal").forEach(hideModal);
}

function notify(message) {
    let toast = $("dashboardToast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "dashboardToast";

        Object.assign(toast.style, {
            position: "fixed",
            bottom: "25px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#202938",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "600",
            zIndex: "99999",
            boxShadow: "0 5px 20px rgba(0,0,0,.2)",
            opacity: "0",
            transition: "opacity .2s ease",
            pointerEvents: "none",
            maxWidth: "90%",
            textAlign: "center"
        });

        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = "1";

    clearTimeout(notify.timeout);

    notify.timeout = setTimeout(() => {
        toast.style.opacity = "0";
    }, 2500);
}


/* =========================================================
   3. DEFAULT DATA
========================================================= */

function createDefaultRoutine() {
    const routine = {};

    DEFAULT_ACTIVITIES.forEach(activity => {
        routine[activity.id] = Array(7).fill(false);
    });

    return routine;
}

function createDefaultData() {
    return {
        version: 5,

        studentName: "Sajan Khadka",

        profileImage: DEFAULT_PROFILE_IMAGE,

        profileEmail: "",

        examGoal: "NRB Assistant Level 4",

        nrb: Array(NRB_CHAPTERS.length).fill(false),

        nayab: Array(NAYAB_CHAPTERS.length).fill(false),

        activities: DEFAULT_ACTIVITIES.map(activity => ({
            ...activity
        })),

        routine: createDefaultRoutine(),

        studySessions: [],

        settings: {
            ...DEFAULT_SETTINGS
        }
    };
}


/* =========================================================
   4. DATA NORMALIZATION
========================================================= */

function normalizeData(data) {
    const defaults = createDefaultData();

    if (!data || typeof data !== "object") {
        return defaults;
    }

    const normalized = {
        ...defaults,
        ...data
    };

    normalized.studentName =
        typeof data.studentName === "string" && data.studentName.trim()
            ? data.studentName.trim()
            : defaults.studentName;

    normalized.profileImage =
        typeof data.profileImage === "string"
            ? data.profileImage
            : DEFAULT_PROFILE_IMAGE;

    normalized.profileEmail =
        typeof data.profileEmail === "string"
            ? data.profileEmail
            : "";

    normalized.examGoal =
        typeof data.examGoal === "string"
            ? data.examGoal
            : defaults.examGoal;

    normalized.nrb = Array.from(
        { length: NRB_CHAPTERS.length },
        (_, index) => Boolean(data.nrb?.[index])
    );

    normalized.nayab = Array.from(
        { length: NAYAB_CHAPTERS.length },
        (_, index) => Boolean(data.nayab?.[index])
    );

    normalized.activities = Array.isArray(data.activities)
        ? data.activities
            .filter(activity =>
                activity &&
                typeof activity.id === "string" &&
                typeof activity.name === "string"
            )
            .map(activity => ({
                id: activity.id,
                name: activity.name
            }))
        : defaults.activities.map(activity => ({ ...activity }));

    if (normalized.activities.length === 0) {
        normalized.activities = defaults.activities.map(activity => ({
            ...activity
        }));
    }

    normalized.routine =
        data.routine && typeof data.routine === "object"
            ? data.routine
            : {};

    normalized.activities.forEach(activity => {
        const existing = normalized.routine[activity.id];

        normalized.routine[activity.id] = Array.from(
            { length: 7 },
            (_, index) => Boolean(existing?.[index])
        );
    });

    normalized.studySessions = Array.isArray(data.studySessions)
        ? data.studySessions.filter(session =>
            session &&
            typeof session.date === "string" &&
            Number.isFinite(Number(session.seconds))
        ).map(session => ({
            date: session.date,
            subject: String(session.subject || "General Study"),
            seconds: Math.max(0, Number(session.seconds)),
            createdAt: session.createdAt || session.date
        }))
        : [];

    normalized.settings = {
        ...DEFAULT_SETTINGS,
        ...(data.settings || {})
    };

    if (data.dailyGoal && !data.settings?.dailyGoal) {
        normalized.settings.dailyGoal = Number(data.dailyGoal) || 8;
    }

    return normalized;
}


/* =========================================================
   5. LOAD AND SAVE DATA
========================================================= */

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return createDefaultData();
        }

        return normalizeData(JSON.parse(saved));

    } catch (error) {
        console.error("Could not load dashboard data:", error);
        return createDefaultData();
    }
}

let dashboardData = loadData();

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(dashboardData)
        );

        return true;

    } catch (error) {
        console.error("Could not save dashboard data:", error);

        notify("Unable to save data. Browser storage may be full.");

        return false;
    }
}


/* =========================================================
   6. DATE AND TIME HELPERS
========================================================= */

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getStartOfWeek(date = new Date()) {
    const start = new Date(date);

    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());

    return start;
}

function formatHours(seconds) {
    return (seconds / 3600).toFixed(1);
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(remainingSeconds).padStart(2, "0")
    ].join(":");
}

function getTotalStudySeconds() {
    return dashboardData.studySessions.reduce(
        (total, session) => total + session.seconds,
        0
    );
}

function getTodayStudySeconds() {
    const today = getLocalDateKey();

    return dashboardData.studySessions
        .filter(session => session.date === today)
        .reduce((total, session) => total + session.seconds, 0);
}

function getWeeklyStudySeconds() {
    const start = getStartOfWeek();
    const end = new Date(start);

    end.setDate(end.getDate() + 7);

    return dashboardData.studySessions
        .filter(session => {
            const date = new Date(session.date + "T00:00:00");

            return date >= start && date < end;
        })
        .reduce((total, session) => total + session.seconds, 0);
}


/* =========================================================
   7. GREETING, DATE AND CLOCK
========================================================= */

function updateDateTime() {
    const now = new Date();
    const hour = now.getHours();

    let greeting = "Good Evening";

    if (hour < 12) {
        greeting = "Good Morning";
    } else if (hour < 17) {
        greeting = "Good Afternoon";
    }

    safeText($("greeting"), greeting);

    safeText(
        $("currentDate"),
        now.toLocaleDateString("en-NP", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        })
    );

    safeText(
        $("currentTime"),
        now.toLocaleTimeString("en-NP", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        })
    );

    safeText($("footerYear"), now.getFullYear());
    safeText($("aboutYear"), now.getFullYear());
}


/* =========================================================
   8. PROFILE DISPLAY
========================================================= */

function renderProfile() {
    const name = dashboardData.studentName || "Student";

    safeText($("studentName"), name);

    const imageElements = [
        $("profilePreview"),
        $("profileModalPreview")
    ].filter(Boolean);

    imageElements.forEach(image => {
        image.onerror = function () {
            this.onerror = null;
            this.src = DEFAULT_PROFILE_IMAGE;

            if (this.id === "profilePreview") {
                const initial = $("profileInitial");

                if (initial) {
                    initial.style.display = "flex";
                    initial.textContent = name.charAt(0).toUpperCase();
                }
            }
        };

        image.src = dashboardData.profileImage || DEFAULT_PROFILE_IMAGE;
    });

    const initial = $("profileInitial");

    if (initial) {
        initial.textContent = name.charAt(0).toUpperCase();
        initial.style.display = "none";
    }

    if ($("profileNameInput")) {
        $("profileNameInput").value = name;
    }

    if ($("profileEmailInput")) {
        $("profileEmailInput").value = dashboardData.profileEmail || "";
    }

    if ($("profileExamInput")) {
        $("profileExamInput").value = dashboardData.examGoal || "";
    }

    if ($("profileGoalInput")) {
        $("profileGoalInput").value =
            dashboardData.settings.dailyGoal || 8;
    }
}


/* =========================================================
   9. CHAPTER TRACKING
========================================================= */

let nrbChartInstance = null;
let nayabChartInstance = null;

function renderChapterList(container, chapters, progress, type) {
    if (!container) return;

    container.innerHTML = "";

    chapters.forEach((chapter, index) => {
        const completed = Boolean(progress[index]);

        const item = document.createElement("div");

        item.className = `chapter-item ${completed ? "completed" : ""}`;

        item.dataset.type = type;
        item.dataset.index = index;

        item.setAttribute("role", "button");
        item.setAttribute("tabindex", "0");
        item.setAttribute(
            "aria-pressed",
            completed ? "true" : "false"
        );

        const name = document.createElement("span");
        name.className = "chapter-name";
        name.textContent = chapter;

        const status = document.createElement("span");
        status.className = "chapter-status";
        status.textContent = completed ? "✓" : "○";

        item.append(name, status);

        container.appendChild(item);
    });
}

function createDonutChart(canvasId, completed, total, existingChart) {
    const canvas = $(canvasId);

    if (!canvas || typeof Chart === "undefined") {
        return existingChart;
    }

    if (existingChart) {
        existingChart.destroy();
    }

    const remaining = Math.max(0, total - completed);

    return new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: ["Completed", "Remaining"],

            datasets: [{
                data: [completed, remaining],

                backgroundColor: [
                    "#5479ed",
                    "#e8edf5"
                ],

                borderWidth: 0,
                hoverOffset: 5
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            cutout: "72%",

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    enabled: true
                }
            }
        }
    });
}

function renderChapters() {
    const nrbCompleted = dashboardData.nrb.filter(Boolean).length;
    const nayabCompleted = dashboardData.nayab.filter(Boolean).length;

    const nrbTotal = NRB_CHAPTERS.length;
    const nayabTotal = NAYAB_CHAPTERS.length;

    const nrbPercent = Math.round(
        (nrbCompleted / nrbTotal) * 100
    );

    const nayabPercent = Math.round(
        (nayabCompleted / nayabTotal) * 100
    );

    safeText(
        $("nrbCount"),
        `${nrbCompleted}/${nrbTotal}`
    );

    safeText(
        $("nrbPercent"),
        `${nrbPercent}%`
    );

    safeText(
        $("nayabCount"),
        `${nayabCompleted}/${nayabTotal}`
    );

    safeText(
        $("nayabPercent"),
        `${nayabPercent}%`
    );

    renderChapterList(
        $("nrbChapterList"),
        NRB_CHAPTERS,
        dashboardData.nrb,
        "nrb"
    );

    renderChapterList(
        $("nayabChapterList"),
        NAYAB_CHAPTERS,
        dashboardData.nayab,
        "nayab"
    );

    nrbChartInstance = createDonutChart(
        "nrbChart",
        nrbCompleted,
        nrbTotal,
        nrbChartInstance
    );

    nayabChartInstance = createDonutChart(
        "nayabChart",
        nayabCompleted,
        nayabTotal,
        nayabChartInstance
    );
}

function toggleChapter(type, index) {
    const chapters = type === "nrb"
        ? dashboardData.nrb
        : dashboardData.nayab;

    if (!chapters || index < 0 || index >= chapters.length) {
        return;
    }

    chapters[index] = !chapters[index];

    saveData();

    renderChapters();
    renderDashboardStats();

    notify(
        chapters[index]
            ? "Chapter marked as completed."
            : "Chapter marked as incomplete."
    );
}


/* =========================================================
   10. WEEKLY ROUTINE
========================================================= */

function renderRoutine() {
    const tbody = $("routineBody");

    if (!tbody) return;

    tbody.innerHTML = "";

    dashboardData.activities.forEach(activity => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");

        nameCell.className = "routine-activity-name";
        nameCell.textContent = activity.name;

        row.appendChild(nameCell);

        DAYS.forEach((day, dayIndex) => {
            const cell = document.createElement("td");

            cell.className = "routine-day-cell";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.className = "routine-checkbox";

            checkbox.checked = Boolean(
                dashboardData.routine[activity.id]?.[dayIndex]
            );

            checkbox.dataset.activityId = activity.id;
            checkbox.dataset.dayIndex = dayIndex;

            checkbox.setAttribute(
                "aria-label",
                `${activity.name} - ${day}`
            );

            cell.appendChild(checkbox);
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    updateRoutineProgress();
}

function updateRoutineProgress() {
    const total = dashboardData.activities.length * 7;

    let completed = 0;

    dashboardData.activities.forEach(activity => {
        const days = dashboardData.routine[activity.id] || [];

        completed += days.filter(Boolean).length;
    });

    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    safeText(
        $("routineProgress"),
        `${percentage}%`
    );

    safeText(
        $("routineProgressText"),
        `${completed}/${total} completed`
    );

    const efficiency = $("efficiency");

    if (efficiency) {
        efficiency.textContent = `${percentage}%`;
    }
}

function toggleRoutine(activityId, dayIndex, checked) {
    if (!dashboardData.routine[activityId]) {
        dashboardData.routine[activityId] = Array(7).fill(false);
    }

    dashboardData.routine[activityId][dayIndex] = checked;

    saveData();

    updateRoutineProgress();
    renderDashboardStats();
}


/* =========================================================
   11. ADD ROUTINE ACTIVITY
========================================================= */

function openActivityModal() {
    const form = $("activityForm");

    if (form) {
        form.reset();
    }

    showModal($("activityModal"));

    setTimeout(() => {
        $("activityName")?.focus();
    }, 100);
}

function addRoutineActivity(event) {
    event.preventDefault();

    const input = $("activityName");

    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        notify("Enter an activity name.");
        return;
    }

    if (dashboardData.activities.length >= 15) {
        notify("Maximum 15 routine activities allowed.");
        return;
    }

    const id = "activity-" + Date.now();

    dashboardData.activities.push({
        id,
        name
    });

    dashboardData.routine[id] = Array(7).fill(false);

    saveData();

    renderRoutine();
    renderDashboardStats();

    hideModal($("activityModal"));

    notify("New routine activity added.");
}


/* =========================================================
   12. DASHBOARD STATISTICS
========================================================= */

function renderDashboardStats() {
    const totalChapters =
        dashboardData.nrb.filter(Boolean).length +
        dashboardData.nayab.filter(Boolean).length;

    const completedRoutineTasks =
        dashboardData.activities.reduce((total, activity) => {
            return total +
                (dashboardData.routine[activity.id] || [])
                    .filter(Boolean).length;
        }, 0);

    const todaySeconds = getTodayStudySeconds();
    const weeklySeconds = getWeeklyStudySeconds();

    safeText($("totalChapters"), totalChapters);

    safeText(
        $("completedTasks"),
        completedRoutineTasks
    );

    safeText(
        $("todayHours"),
        formatHours(todaySeconds)
    );

    safeText(
        $("weeklyHours"),
        formatHours(weeklySeconds)
    );

    safeText(
        $("graphTotal"),
        formatHours(getTotalStudySeconds())
    );

    const totalStudy = getTotalStudySeconds();

    const dailyGoalSeconds =
        Number(dashboardData.settings.dailyGoal || 8) * 3600;

    const dailyEfficiency = dailyGoalSeconds
        ? Math.min(
            100,
            Math.round((todaySeconds / dailyGoalSeconds) * 100)
        )
        : 0;

    safeText(
        $("dailyGoalProgress"),
        `${dailyEfficiency}%`
    );

    updateRoutineProgress();

    renderPerformanceChart();
}


/* =========================================================
   13. PERFORMANCE CHART
========================================================= */

let performanceChartInstance = null;

function getPerformanceData(period) {
    const now = new Date();

    let labels = [];
    let values = [];

    if (period === "month") {
        const year = now.getFullYear();
        const month = now.getMonth();

        const daysInMonth = new Date(
            year,
            month + 1,
            0
        ).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const key = getLocalDateKey(date);

            labels.push(String(day));

            const seconds = dashboardData.studySessions
                .filter(session => session.date === key)
                .reduce((total, session) => total + session.seconds, 0);

            values.push(Number(formatHours(seconds)));
        }

    } else if (period === "total") {
        const firstDate = dashboardData.studySessions.length
            ? dashboardData.studySessions
                .map(session => session.date)
                .sort()[0]
            : getLocalDateKey();

        const start = new Date(firstDate + "T00:00:00");
        const end = new Date(now);

        const days = Math.min(
            30,
            Math.max(
                7,
                Math.ceil((end - start) / 86400000) + 1
            )
        );

        start.setDate(start.getDate() + Math.max(
            0,
            Math.ceil((end - start) / 86400000) - days + 1
        ));

        for (let index = 0; index < days; index++) {
            const date = new Date(start);
            date.setDate(start.getDate() + index);

            const key = getLocalDateKey(date);

            labels.push(
                date.toLocaleDateString("en", {
                    day: "numeric",
                    month: "short"
                })
            );

            const seconds = dashboardData.studySessions
                .filter(session => session.date === key)
                .reduce((total, session) => total + session.seconds, 0);

            values.push(Number(formatHours(seconds)));
        }

    } else {
        const start = getStartOfWeek();

        for (let index = 0; index < 7; index++) {
            const date = new Date(start);
            date.setDate(start.getDate() + index);

            const key = getLocalDateKey(date);

            labels.push(DAYS[index].slice(0, 3));

            const seconds = dashboardData.studySessions
                .filter(session => session.date === key)
                .reduce((total, session) => total + session.seconds, 0);

            values.push(Number(formatHours(seconds)));
        }
    }

    return { labels, values };
}

function renderPerformanceChart() {
    const canvas = $("performanceChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const period = $("performancePeriod")?.value || "week";

    const chartData = getPerformanceData(period);

    if (performanceChartInstance) {
        performanceChartInstance.destroy();
    }

    performanceChartInstance = new Chart(canvas, {
        type: "line",

        data: {
            labels: chartData.labels,

            datasets: [{
                label: "Study Hours",

                data: chartData.values,

                borderColor: "#5479ed",
                backgroundColor: "rgba(84, 121, 237, 0.12)",

                borderWidth: 3,

                fill: true,

                tension: 0.35,

                pointRadius: 4,

                pointHoverRadius: 6,

                pointBackgroundColor: "#5479ed"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Hours"
                    },

                    ticks: {
                        precision: 0
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}


/* =========================================================
   14. STUDY TIMER
========================================================= */

let timerSeconds = 0;
let timerBaseSeconds = 0;
let timerStartedAt = null;
let timerInterval = null;
let timerRunning = false;

function updateTimerDisplay() {
    safeText(
        $("timerDisplay"),
        formatDuration(timerSeconds)
    );
}

function getTimerSubject() {
    return $("timerSubject")?.value ||
        dashboardData.settings.defaultSubject ||
        "General Study";
}

function updateTimerButtons() {
    if ($("startTimerBtn")) {
        $("startTimerBtn").disabled = timerRunning;
    }

    if ($("pauseTimerBtn")) {
        $("pauseTimerBtn").disabled = !timerRunning;
    }

    if ($("stopTimerBtn")) {
        $("stopTimerBtn").disabled =
            !timerRunning && timerSeconds === 0;
    }
}

function updateRunningTimer() {
    if (!timerRunning || timerStartedAt === null) {
        return;
    }

    timerSeconds = timerBaseSeconds +
        Math.floor((Date.now() - timerStartedAt) / 1000);

    updateTimerDisplay();
}

function startTimer() {
    if (timerRunning) return;

    timerRunning = true;

    timerBaseSeconds = timerSeconds;
    timerStartedAt = Date.now();

    safeText($("timerStatus"), "Study session in progress...");

    timerInterval = setInterval(updateRunningTimer, 250);

    updateTimerButtons();
}

function pauseTimer() {
    if (!timerRunning) return;

    updateRunningTimer();

    clearInterval(timerInterval);

    timerRunning = false;
    timerBaseSeconds = timerSeconds;
    timerStartedAt = null;

    safeText($("timerStatus"), "Timer paused.");

    updateTimerButtons();
}

function stopTimer() {
    if (timerRunning) {
        updateRunningTimer();
    }

    clearInterval(timerInterval);

    timerRunning = false;
    timerStartedAt = null;

    const completedSeconds = timerSeconds;

    if (completedSeconds > 0) {
        dashboardData.studySessions.push({
            date: getLocalDateKey(),
            subject: getTimerSubject(),
            seconds: completedSeconds,
            createdAt: new Date().toISOString()
        });

        saveData();

        notify(
            `Study session saved: ${formatDuration(completedSeconds)}`
        );
    }

    timerSeconds = 0;
    timerBaseSeconds = 0;

    updateTimerDisplay();

    safeText($("timerStatus"), "Ready to study.");

    updateTimerButtons();

    renderDashboardStats();
}

function initializeTimer() {
    timerSeconds = 0;
    timerBaseSeconds = 0;
    timerRunning = false;
    timerStartedAt = null;

    updateTimerDisplay();
    updateTimerButtons();

    safeText($("timerStatus"), "Ready to study.");
}


/* =========================================================
   15. SETTINGS
========================================================= */

function populateSettings() {
    const settings = dashboardData.settings;

    if ($("themeSetting")) {
        $("themeSetting").value = settings.theme;
    }

    if ($("accentColorSetting")) {
        $("accentColorSetting").value = settings.accentColor;
    }

    if ($("fontSizeSetting")) {
        $("fontSizeSetting").value = settings.fontSize;
    }

    if ($("animationsSetting")) {
        $("animationsSetting").checked = settings.animations;
    }

    if ($("dailyGoalSetting")) {
        $("dailyGoalSetting").value = settings.dailyGoal;
    }

    if ($("defaultSubjectSetting")) {
        $("defaultSubjectSetting").value = settings.defaultSubject;
    }

    if ($("notificationsSetting")) {
        $("notificationsSetting").checked = settings.notifications;
    }
}

function applySettings() {
    const settings = dashboardData.settings;

    let theme = settings.theme;

    if (theme === "system") {
        theme = window.matchMedia &&
            window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }

    document.body.dataset.theme = theme;

    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );

    document.documentElement.style.setProperty(
        "--primary",
        settings.accentColor
    );

    document.documentElement.style.setProperty(
        "--primary-light",
        settings.accentColor + "22"
    );

    document.body.dataset.fontSize = settings.fontSize;

    document.body.classList.toggle(
        "reduce-motion",
        !settings.animations
    );

    document.body.dataset.animations =
        settings.animations ? "on" : "off";

    const timerSubject = $("timerSubject");

    if (timerSubject && !timerRunning) {
        const optionExists = Array.from(timerSubject.options)
            .some(option => option.value === settings.defaultSubject);

        if (optionExists) {
            timerSubject.value = settings.defaultSubject;
        }
    }

    renderPerformanceChart();
}

function saveSettings() {
    const settings = dashboardData.settings;

    if ($("themeSetting")) {
        settings.theme = $("themeSetting").value;
    }

    if ($("accentColorSetting")) {
        settings.accentColor = $("accentColorSetting").value;
    }

    if ($("fontSizeSetting")) {
        settings.fontSize = $("fontSizeSetting").value;
    }

    if ($("animationsSetting")) {
        settings.animations = $("animationsSetting").checked;
    }

    if ($("dailyGoalSetting")) {
        settings.dailyGoal = Math.max(
            1,
            Number($("dailyGoalSetting").value) || 8
        );
    }

    if ($("defaultSubjectSetting")) {
        settings.defaultSubject = $("defaultSubjectSetting").value;
    }

    if ($("notificationsSetting")) {
        settings.notifications = $("notificationsSetting").checked;
    }

    if (
        settings.notifications &&
        "Notification" in window &&
        Notification.permission === "default"
    ) {
        Notification.requestPermission().catch(error => {
            console.warn("Notification permission:", error);
        });
    }

    saveData();

    applySettings();
    renderDashboardStats();

    hideModal($("settingsModal"));

    notify("Settings saved successfully.");
}


/* =========================================================
   16. PROFILE MODAL
========================================================= */

function openProfileModal() {
    renderProfile();

    showModal($("profileModal"));
}

function handleProfileImage(input) {
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        notify("Please select a valid image.");
        input.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        notify("Profile image must be smaller than 2 MB.");
        input.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        const imageData = event.target.result;

        if (typeof imageData !== "string") {
            notify("Could not read image.");
            return;
        }

        dashboardData.profileImage = imageData;

        renderProfile();
        saveData();

        notify("Profile image updated.");
    };

    reader.onerror = function () {
        notify("Could not load the selected image.");
    };

    reader.readAsDataURL(file);
}

function saveProfile(event) {
    event.preventDefault();

    const name = $("profileNameInput")?.value.trim();

    if (!name) {
        notify("Please enter your name.");
        return;
    }

    dashboardData.studentName = name;

    dashboardData.profileEmail =
        $("profileEmailInput")?.value.trim() || "";

    dashboardData.examGoal =
        $("profileExamInput")?.value.trim() ||
        "NRB Assistant Level 4";

    if ($("profileGoalInput")) {
        dashboardData.settings.dailyGoal = Math.max(
            1,
            Number($("profileGoalInput").value) || 8
        );
    }

    saveData();

    renderProfile();
    renderDashboardStats();

    hideModal($("profileModal"));

    notify("Profile updated successfully.");
}


/* =========================================================
   17. RESET DASHBOARD
========================================================= */

function resetDashboard() {
    const previousData = dashboardData;

    const freshData = createDefaultData();

    dashboardData = {
        ...freshData,

        studentName: previousData.studentName,

        profileImage: previousData.profileImage,

        profileEmail: previousData.profileEmail,

        examGoal: previousData.examGoal,

        settings: {
            ...previousData.settings
        }
    };

    saveData();

    renderProfile();
    renderChapters();
    renderRoutine();
    renderDashboardStats();

    stopTimer();

    hideModal($("resetModal"));

    notify("Study progress has been reset.");
}


/* =========================================================
   18. EXPORT DATA
========================================================= */

function exportData() {
    const exportObject = {
        app: "LokSewa Tayari",
        version: 5,
        exportedAt: new Date().toISOString(),
        data: dashboardData
    };

    const blob = new Blob(
        [JSON.stringify(exportObject, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        `loksewa-tayari-backup-${getLocalDateKey()}.json`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

    notify("Dashboard backup exported.");
}


/* =========================================================
   19. IMPORT DATA
========================================================= */

function importData(file) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
        notify("Please select a JSON backup file.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        try {
            const imported = JSON.parse(event.target.result);

            const importedData = imported.data || imported;

            if (
                !importedData ||
                typeof importedData !== "object"
            ) {
                throw new Error("Invalid backup structure.");
            }

            const confirmed = window.confirm(
                "Import this backup? Your current dashboard data will be replaced."
            );

            if (!confirmed) return;

            dashboardData = normalizeData(importedData);

            saveData();

            applySettings();
            renderProfile();
            renderChapters();
            renderRoutine();
            renderDashboardStats();
            populateSettings();

            notify("Backup imported successfully.");

        } catch (error) {
            console.error(error);
            notify("Invalid or damaged backup file.");
        }
    };

    reader.onerror = function () {
        notify("Could not read backup file.");
    };

    reader.readAsText(file);
}


/* =========================================================
   20. DROPDOWN MENU
========================================================= */

function toggleDropdown() {
    const dropdown = $("dropdown");

    if (!dropdown) return;

    dropdown.classList.toggle("show");
    dropdown.classList.toggle("active");

    const isOpen =
        dropdown.classList.contains("show") ||
        dropdown.classList.contains("active");

    dropdown.setAttribute("aria-hidden", String(!isOpen));
}

function closeDropdown() {
    const dropdown = $("dropdown");

    if (!dropdown) return;

    dropdown.classList.remove("show");
    dropdown.classList.remove("active");

    dropdown.setAttribute("aria-hidden", "true");
}


/* =========================================================
   21. MODAL EVENTS
========================================================= */

function initializeModalEvents() {
    getAll("[data-close-modal]").forEach(button => {
        button.addEventListener("click", () => {
            const modal = button.closest(".modal");

            hideModal(modal);
        });
    });

    getAll(".modal").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                hideModal(modal);
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeAllModals();
            closeDropdown();
        }
    });
}


/* =========================================================
   22. BUTTON EVENT LISTENERS
========================================================= */

function initializeButtonEvents() {

    // Settings
    $("settingsBtn")?.addEventListener("click", () => {
        populateSettings();
        showModal($("settingsModal"));
        closeDropdown();
    });

    $("saveSettingsBtn")?.addEventListener("click", saveSettings);

    // Dropdown
    $("moreBtn")?.addEventListener("click", event => {
        event.stopPropagation();
        toggleDropdown();
    });

    document.addEventListener("click", event => {
        const dropdown = $("dropdown");

        if (
            dropdown &&
            !dropdown.contains(event.target) &&
            event.target !== $("moreBtn")
        ) {
            closeDropdown();
        }
    });

    // Profile
    $("myProfileBtn")?.addEventListener("click", () => {
        openProfileModal();
        closeDropdown();
    });

    $("profileForm")?.addEventListener("submit", saveProfile);

    $("profileInput")?.addEventListener("change", event => {
        handleProfileImage(event.target);
    });

    $("profileModalInput")?.addEventListener("change", event => {
        handleProfileImage(event.target);
    });

    // Help and About
    $("helpBtn")?.addEventListener("click", () => {
        showModal($("helpModal"));
        closeDropdown();
    });

    $("aboutBtn")?.addEventListener("click", () => {
        showModal($("aboutModal"));
        closeDropdown();
    });

    // AI Assistant preview
    $("openAiAssistantBtn")?.addEventListener("click", () => {
        showModal($("aiAssistantModal"));
        closeDropdown();
    });

    // Add routine activity
    $("addRoutineBtn")?.addEventListener(
        "click",
        openActivityModal
    );

    $("activityForm")?.addEventListener(
        "submit",
        addRoutineActivity
    );

    // Reset
    $("resetDashboardBtn")?.addEventListener("click", () => {
        closeDropdown();
        showModal($("resetModal"));
    });

    $("closeResetModal")?.addEventListener("click", () => {
        hideModal($("resetModal"));
    });

    $("cancelResetBtn")?.addEventListener("click", () => {
        hideModal($("resetModal"));
    });

    $("confirmResetBtn")?.addEventListener(
        "click",
        resetDashboard
    );

    // Timer
    $("startTimerBtn")?.addEventListener("click", startTimer);

    $("pauseTimerBtn")?.addEventListener("click", pauseTimer);

    $("stopTimerBtn")?.addEventListener("click", stopTimer);

    // Performance chart
    $("performancePeriod")?.addEventListener(
        "change",
        renderPerformanceChart
    );

    // Export
    $("exportDataBtn")?.addEventListener("click", exportData);

    // Import
    $("importDataBtn")?.addEventListener("click", () => {
        $("importDataInput")?.click();
    });

    $("importDataInput")?.addEventListener("change", event => {
        importData(event.target.files?.[0]);
        event.target.value = "";
    });
}


/* =========================================================
   23. CHAPTER CLICK EVENTS
========================================================= */

function initializeChapterEvents() {
    document.addEventListener("click", event => {
        const item = event.target.closest(".chapter-item");

        if (!item) return;

        const type = item.dataset.type;
        const index = Number(item.dataset.index);

        if (!["nrb", "nayab"].includes(type)) return;

        toggleChapter(type, index);
    });

    document.addEventListener("keydown", event => {
        const item = event.target.closest(".chapter-item");

        if (!item) return;

        if (event.key !== "Enter" && event.key !== " ") {
            return;
        }

        event.preventDefault();

        const type = item.dataset.type;
        const index = Number(item.dataset.index);

        if (!["nrb", "nayab"].includes(type)) return;

        toggleChapter(type, index);
    });
}


/* =========================================================
   24. ROUTINE CLICK EVENTS
========================================================= */

function initializeRoutineEvents() {
    const tbody = $("routineBody");

    if (!tbody) return;

    tbody.addEventListener("change", event => {
        const checkbox = event.target.closest(
            ".routine-checkbox"
        );

        if (!checkbox) return;

        const activityId = checkbox.dataset.activityId;
        const dayIndex = Number(checkbox.dataset.dayIndex);

        if (
            !activityId ||
            !Number.isInteger(dayIndex) ||
            dayIndex < 0 ||
            dayIndex > 6
        ) {
            return;
        }

        toggleRoutine(
            activityId,
            dayIndex,
            checkbox.checked
        );
    });
}


/* =========================================================
   25. SYSTEM THEME CHANGE
========================================================= */

function initializeSystemTheme() {
    if (!window.matchMedia) return;

    const media = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    media.addEventListener?.("change", () => {
        if (dashboardData.settings.theme === "system") {
            applySettings();
        }
    });
}


/* =========================================================
   26. INITIALIZE DASHBOARD
========================================================= */

function initializeDashboard() {
    // Save normalized data
    saveData();

    // Current date and time
    updateDateTime();

    setInterval(updateDateTime, 1000);

    // Settings and appearance
    applySettings();

    // Profile
    renderProfile();

    // Chapters
    renderChapters();

    // Routine
    renderRoutine();

    // Timer
    initializeTimer();

    // Dashboard statistics
    renderDashboardStats();

    // Event listeners
    initializeButtonEvents();

    initializeChapterEvents();

    initializeRoutineEvents();

    initializeModalEvents();

    initializeSystemTheme();

    // Initial modal state
    getAll(".modal").forEach(modal => {
        modal.style.display = "none";
        modal.setAttribute("aria-hidden", "true");
    });

    closeDropdown();

    console.log(
        "LokSewa Tayari Dashboard initialized successfully."
    );
}


/* =========================================================
   27. START APPLICATION
========================================================= */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard
    );
} else {
    initializeDashboard();
}
