
/* =========================================================
   LOKSEWA TAYARI — COMPLETE DASHBOARD SCRIPT
   Developed by Sajan Khadka
   Version: 2.0
========================================================= */

"use strict";

/* =========================================================
   1. CONFIGURATION
========================================================= */

const STORAGE_KEY = "loksewa_tayari_dashboard_v1";
const TIMER_KEY = "loksewa_tayari_timer_v1";

const DAYS = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
];

const ROUTINE_TASKS = [
    "Wake up / Fresh",
    "Mathematics / IQ / GK",
    "Break",
    "Banking",
    "Cooking / Breakfast",
    "Break",
    "Banking",
    "Break",
    "Nayab Subba",
    "Rest",
    "Nayab Subba",
    "Break",
    "Banking",
    "Cooking / Dinner",
    "Break",
    "Revision / Sleep preparation"
];

const SYLLABUS = {
    nrb: [
        "Accounting (लेखा)",
        "Information Technology (सूचना प्रविधि)",
        "Management (व्यवस्थापन)",
        "Constitution and Banking Laws (संविधान तथा बैंकिङ कानून)",
        "Banking (बैंकिङ)",
        "Economics (अर्थशास्त्र)",
        "Mathematics (गणित)"
    ],

    nayab: [
        "नेपालको भौगोलिक, सामाजिक र आर्थिक अवस्था",
        "संवैधानिक व्यवस्था र सरकार",
        "सार्वजनिक सेवा सञ्चालन एवं व्यवस्थापन",
        "कार्यालय सञ्चालन / सङ्गठनात्मक व्यवहार",
        "प्रशासन तथा व्यवस्थापन",
        "सार्वजनिक सेवा व्यवस्थापनसम्बन्धी कानुनी व्यवस्था"
    ]
};

const DEFAULT_SETTINGS = {
    theme: "light",
    accentColor: "#5479ed",
    fontSize: "medium",
    animations: true,
    dailyGoal: 8,
    defaultSubject: "NRB",
    notifications: false
};

const DEFAULT_PROFILE = {
    email: "",
    exam: "NRB Assistant",
    goal: 8
};

const $ = id => document.getElementById(id);


/* =========================================================
   2. DEFAULT DATA
========================================================= */

function createId() {
    return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 9)
    );
}

function createDefaultActivities() {
    return ROUTINE_TASKS.map((name, index) => ({
        id: index,
        name,
        days: Array(7).fill(false)
    }));
}

function createDefaultData() {
    return {
        studentName: "Sajan Khadka",
        profileImage: "",

        profile: { ...DEFAULT_PROFILE },
        settings: { ...DEFAULT_SETTINGS },

        nrb: Array(7).fill(false),
        nayab: Array(6).fill(false),

        activities: createDefaultActivities(),
        studySessions: []
    };
}


/* =========================================================
   3. DATA STORAGE AND NORMALIZATION
========================================================= */

function safeParse(value, fallback = null) {
    try {
        return JSON.parse(value);
    } catch (error) {
        console.warn("JSON parsing failed:", error);
        return fallback;
    }
}

function normalizeChapterData(value, length) {
    if (!Array.isArray(value)) {
        return Array(length).fill(false);
    }

    return Array.from({ length }, (_, index) => {
        const item = value[index];

        if (typeof item === "boolean") {
            return item;
        }

        if (item && typeof item === "object") {
            return Boolean(
                item.completed ??
                item.done ??
                item.checked ??
                false
            );
        }

        return false;
    });
}

function normalizeActivities(value) {
    const defaults = createDefaultActivities();

    if (!Array.isArray(value)) {
        return defaults;
    }

    return defaults.map((defaultItem, index) => {
        const saved = value.find(
            item => Number(item?.id) === index
        ) || value[index];

        if (!saved || typeof saved !== "object") {
            return defaultItem;
        }

        const savedDays = Array.isArray(saved.days)
            ? saved.days
            : [];

        return {
            id: index,
            name: defaultItem.name,

            days: Array.from(
                { length: 7 },
                (_, dayIndex) => Boolean(savedDays[dayIndex])
            )
        };
    });
}

function normalizeStudySessions(value) {
    if (!Array.isArray(value)) return [];

    return value
        .filter(session =>
            session &&
            typeof session === "object" &&
            Number.isFinite(Number(session.hours)) &&
            Number(session.hours) > 0 &&
            typeof session.date === "string"
        )
        .map(session => ({
            id: session.id || createId(),
            date: session.date,
            subject: String(session.subject || "Other"),
            hours: Number(session.hours),
            createdAt: session.createdAt || new Date().toISOString()
        }));
}

function normalizeData(saved) {
    const defaults = createDefaultData();

    if (!saved || typeof saved !== "object") {
        return defaults;
    }

    const savedSettings =
        saved.settings && typeof saved.settings === "object"
            ? saved.settings
            : {};

    const savedProfile =
        saved.profile && typeof saved.profile === "object"
            ? saved.profile
            : {};

    return {
        studentName:
            typeof saved.studentName === "string" &&
            saved.studentName.trim()
                ? saved.studentName.trim()
                : defaults.studentName,

        profileImage:
            typeof saved.profileImage === "string"
                ? saved.profileImage
                : "",

        profile: {
            ...DEFAULT_PROFILE,
            ...savedProfile
        },

        settings: {
            ...DEFAULT_SETTINGS,
            ...savedSettings
        },

        nrb: normalizeChapterData(saved.nrb, 7),
        nayab: normalizeChapterData(saved.nayab, 6),

        activities: normalizeActivities(saved.activities),

        studySessions: normalizeStudySessions(saved.studySessions)
    };
}

function loadData() {
    return normalizeData(
        safeParse(localStorage.getItem(STORAGE_KEY), null)
    );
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
        console.error("Storage error:", error);

        showToast(
            "Unable to save data. Browser storage may be full.",
            "error"
        );

        return false;
    }
}


/* =========================================================
   4. TOAST NOTIFICATIONS
========================================================= */

function showToast(message, type = "success") {
    let toast = $("dashboardToast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "dashboardToast";

        Object.assign(toast.style, {
            position: "fixed",
            bottom: "25px",
            right: "25px",
            zIndex: "99999",
            maxWidth: "min(360px, calc(100vw - 40px))",
            padding: "13px 18px",
            borderRadius: "10px",
            color: "#fff",
            fontSize: "14px",
            fontWeight: "600",
            boxShadow: "0 5px 20px rgba(0,0,0,.18)",
            opacity: "0",
            transform: "translateY(10px)",
            transition: "all .25s ease",
            pointerEvents: "none"
        });

        document.body.appendChild(toast);
    }

    toast.textContent = message;

    toast.style.background =
        type === "error" ? "#dc3545" :
        type === "warning" ? "#d97706" :
        "#159b70";

    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";

    clearTimeout(toast.hideTimeout);

    toast.hideTimeout = setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
    }, 3000);
}


/* =========================================================
   5. DATE AND TIME
========================================================= */

function updateDateTime() {
    const now = new Date();
    const hour = now.getHours();

    let greeting = "Good Evening!";

    if (hour >= 5 && hour < 12) {
        greeting = "Good Morning!";
    } else if (hour >= 12 && hour < 17) {
        greeting = "Good Afternoon!";
    }

    if ($("greeting")) {
        $("greeting").textContent = greeting;
    }

    if ($("currentDate")) {
        $("currentDate").textContent =
            now.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });
    }

    if ($("currentTime")) {
        $("currentTime").textContent =
            now.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });
    }
}

function updateFooterYear() {
    const year = new Date().getFullYear();

    if ($("footerYear")) {
        $("footerYear").textContent = year;
    }

    if ($("aboutYear")) {
        $("aboutYear").textContent = year;
    }
}

function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


/* =========================================================
   6. PROFILE
========================================================= */

function updateProfileDisplay() {
    const name = dashboardData.studentName || "Student";
    const image = dashboardData.profileImage;

    if ($("studentName")) {
        $("studentName").textContent = name;
    }

    if ($("profileNameInput")) {
        $("profileNameInput").value = name;
    }

    if ($("profileEmailInput")) {
        $("profileEmailInput").value =
            dashboardData.profile.email || "";
    }

    if ($("profileExamInput")) {
        $("profileExamInput").value =
            dashboardData.profile.exam || "NRB Assistant";
    }

    if ($("profileGoalInput")) {
        $("profileGoalInput").value =
            dashboardData.profile.goal || 8;
    }

    [
        $("profilePreview"),
        $("profileModalPreview")
    ].forEach(img => {
        if (!img) return;

        if (image) {
            img.src = image;
            img.style.display = "block";
        } else {
            img.removeAttribute("src");
        }
    });

    if ($("profileInitial")) {
        $("profileInitial").textContent =
            name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map(word => word[0].toUpperCase())
                .join("");

        $("profileInitial").style.display =
            image ? "none" : "flex";
    }
}

function handleProfileImage(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image.", "error");
        return;
    }

    if (file.size > 3 * 1024 * 1024) {
        showToast("Image must be smaller than 3 MB.", "error");
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        dashboardData.profileImage = event.target.result;

        if (saveData()) {
            updateProfileDisplay();
            showToast("Profile photo updated.");
        }
    };

    reader.onerror = () => {
        showToast("Could not read the selected image.", "error");
    };

    reader.readAsDataURL(file);
}

function setupProfileImageInputs() {
    ["profileInput", "profileModalInput"].forEach(id => {
        $(id)?.addEventListener("change", event => {
            const file = event.target.files?.[0];

            if (file) {
                handleProfileImage(file);
            }

            event.target.value = "";
        });
    });
}

function saveProfile(event) {
    event.preventDefault();

    const name = $("profileNameInput")?.value.trim();

    if (!name) {
        showToast("Please enter your full name.", "error");
        return;
    }

    const goal = Number($("profileGoalInput")?.value || 8);

    if (!Number.isFinite(goal) || goal < 1 || goal > 24) {
        showToast(
            "Daily goal must be between 1 and 24 hours.",
            "error"
        );
        return;
    }

    dashboardData.studentName = name;

    dashboardData.profile = {
        email: $("profileEmailInput")?.value.trim() || "",
        exam: $("profileExamInput")?.value || "NRB Assistant",
        goal
    };

    dashboardData.settings.dailyGoal = goal;

    saveData();
    updateProfileDisplay();
    applySettings();

    closeModal("profileModal");

    showToast("Profile saved successfully.");
}

function setupProfileEvents() {
    setupProfileImageInputs();

    $("profileForm")?.addEventListener(
        "submit",
        saveProfile
    );
}


/* =========================================================
   7. SYLLABUS
========================================================= */

let nrbChartInstance = null;
let nayabChartInstance = null;
let performanceChartInstance = null;

function renderSyllabus(type) {
    const names = SYLLABUS[type];
    const progress = dashboardData[type];
    const list = $(type + "ChapterList");

    if (!list) return;

    list.innerHTML = "";

    names.forEach((chapter, index) => {
        const completed = Boolean(progress[index]);

        const item = document.createElement("label");
        item.className = "chapter-item";

        if (completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "chapter-checkbox";
        checkbox.checked = completed;
        checkbox.dataset.type = type;
        checkbox.dataset.index = index;

        const chapterName = document.createElement("span");
        chapterName.className = "chapter-name";
        chapterName.textContent = chapter;

        const status = document.createElement("span");
        status.className = "chapter-status";
        status.textContent = completed ? "Completed" : "Pending";

        if (completed) {
            status.classList.add("completed");
        }

        item.append(checkbox, chapterName, status);
        list.appendChild(item);
    });
}

function updateSyllabusChart(type) {
    const progress = dashboardData[type];

    if (!progress) return;

    const total = progress.length;
    const completed = progress.filter(Boolean).length;
    const pending = total - completed;

    const percentage = total
        ? Math.round(completed / total * 100)
        : 0;

    if ($(type + "Count")) {
        $(type + "Count").textContent =
            `${completed}/${total}`;
    }

    if ($(type + "Percent")) {
        $(type + "Percent").textContent =
            `${percentage}%`;
    }

    const canvas = $(type + "Chart");

    if (!canvas || typeof Chart === "undefined") return;

    const oldChart =
        type === "nrb" ? nrbChartInstance : nayabChartInstance;

    oldChart?.destroy();

    const chart = new Chart(canvas.getContext("2d"), {
        type: "doughnut",

        data: {
            labels: ["Completed", "Pending"],

            datasets: [{
                data: [completed, pending],
                backgroundColor: [
                    dashboardData.settings.accentColor,
                    "#e8ebf1"
                ],
                borderWidth: 0,
                hoverOffset: 5
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "76%",

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });

    if (type === "nrb") {
        nrbChartInstance = chart;
    } else {
        nayabChartInstance = chart;
    }
}

function updateSyllabus() {
    renderSyllabus("nrb");
    renderSyllabus("nayab");

    updateSyllabusChart("nrb");
    updateSyllabusChart("nayab");

    const completed =
        dashboardData.nrb.filter(Boolean).length +
        dashboardData.nayab.filter(Boolean).length;

    if ($("totalChapters")) {
        $("totalChapters").textContent =
            `${completed}/13`;
    }
}

function setupSyllabusEvents() {
    document.addEventListener("change", event => {
        const checkbox = event.target.closest(".chapter-checkbox");

        if (!checkbox) return;

        const type = checkbox.dataset.type;
        const index = Number(checkbox.dataset.index);

        if (
            !["nrb", "nayab"].includes(type) ||
            !Number.isInteger(index) ||
            index < 0 ||
            index >= dashboardData[type].length
        ) {
            return;
        }

        dashboardData[type][index] = checkbox.checked;

        saveData();
        updateSyllabus();

        showToast(
            checkbox.checked
                ? "Chapter marked as completed."
                : "Chapter marked as pending."
        );
    });
}


/* =========================================================
   8. WEEKLY ROUTINE
========================================================= */

function getDayIndex(day) {
    return DAYS.indexOf(day);
}

function updateRoutineStats() {
    const totalTasks = 16 * 7;

    let completed = 0;

    dashboardData.activities.forEach(activity => {
        completed += activity.days.filter(Boolean).length;
    });

    const percentage = Math.round(
        completed / totalTasks * 100
    );

    if ($("completedTasks")) {
        $("completedTasks").textContent = completed;
    }

    if ($("efficiency")) {
        $("efficiency").textContent = `${percentage}%`;
    }

    if ($("totalEfficiency")) {
        $("totalEfficiency").textContent = `${percentage}%`;
    }
}

function renderRoutine() {
    document.querySelectorAll(".routine-check").forEach(checkbox => {
        const dayIndex = getDayIndex(checkbox.dataset.day);
        const taskIndex = Number(checkbox.dataset.task);

        if (
            dayIndex < 0 ||
            !Number.isInteger(taskIndex) ||
            taskIndex < 0 ||
            taskIndex >= dashboardData.activities.length
        ) {
            return;
        }

        checkbox.checked = Boolean(
            dashboardData.activities[taskIndex].days[dayIndex]
        );

        checkbox.closest("td")?.classList.toggle(
            "is-completed",
            checkbox.checked
        );
    });

    updateRoutineStats();
}

function setupRoutineEvents() {
    document.querySelectorAll(".routine-check").forEach(checkbox => {
        checkbox.addEventListener("change", () => {
            const dayIndex = getDayIndex(checkbox.dataset.day);
            const taskIndex = Number(checkbox.dataset.task);

            if (
                dayIndex < 0 ||
                !Number.isInteger(taskIndex) ||
                taskIndex < 0 ||
                taskIndex >= dashboardData.activities.length
            ) {
                return;
            }

            dashboardData.activities[taskIndex].days[dayIndex] =
                checkbox.checked;

            checkbox.closest("td")?.classList.toggle(
                "is-completed",
                checkbox.checked
            );

            saveData();
            updateRoutineStats();
        });
    });
}


/* =========================================================
   9. STUDY STATISTICS
========================================================= */

function getStartOfWeek(date = new Date()) {
    const start = new Date(date);

    start.setDate(start.getDate() - start.getDay());
    start.setHours(0, 0, 0, 0);

    return start;
}

function sumHours(sessions) {
    return sessions.reduce(
        (total, session) => total + Number(session.hours || 0),
        0
    );
}

function formatHours(hours) {
    return `${Number((Number(hours) || 0).toFixed(2))} hrs`;
}

function updateStudyStatistics() {
    const sessions = dashboardData.studySessions;
    const today = getLocalDateString();

    const todaySessions = sessions.filter(
        session => session.date === today
    );

    const todayHours = sumHours(todaySessions);

    const weekStart = getStartOfWeek();

    const weeklySessions = sessions.filter(session => {
        const date = new Date(`${session.date}T00:00:00`);

        return (
            !Number.isNaN(date.getTime()) &&
            date >= weekStart
        );
    });

    const weeklyHours = sumHours(weeklySessions);
    const totalHours = sumHours(sessions);

    if ($("todayHours")) {
        $("todayHours").textContent = formatHours(todayHours);
    }

    if ($("weeklyHours")) {
        $("weeklyHours").textContent = formatHours(weeklyHours);
    }

    if ($("totalStudyHours")) {
        $("totalStudyHours").textContent = formatHours(totalHours);
    }

    if ($("graphTotal")) {
        const period = $("performancePeriod")?.value || "week";

        $("graphTotal").textContent =
            formatHours(sumHours(getPerformanceSessions(period)));
    }
}


/* =========================================================
   10. PERFORMANCE CHART
========================================================= */

function getPerformanceSessions(period) {
    const now = new Date();

    if (period === "month") {
        return dashboardData.studySessions.filter(session => {
            const date = new Date(`${session.date}T00:00:00`);

            return (
                date.getFullYear() === now.getFullYear() &&
                date.getMonth() === now.getMonth()
            );
        });
    }

    const start = getStartOfWeek(now);

    return dashboardData.studySessions.filter(session => {
        const date = new Date(`${session.date}T00:00:00`);

        return (
            !Number.isNaN(date.getTime()) &&
            date >= start &&
            date < new Date(start.getTime() + 7 * 86400000)
        );
    });
}

function renderPerformanceChart() {
    const canvas = $("performanceChart");

    if (!canvas || typeof Chart === "undefined") return;

    const period = $("performancePeriod")?.value || "week";

    let labels = [];
    let values = [];

    if (period === "month") {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        const daysInMonth = new Date(
            year,
            month + 1,
            0
        ).getDate();

        labels = Array.from(
            { length: daysInMonth },
            (_, index) => String(index + 1)
        );

        values = Array(daysInMonth).fill(0);

        dashboardData.studySessions.forEach(session => {
            const date = new Date(`${session.date}T00:00:00`);

            if (
                date.getFullYear() === year &&
                date.getMonth() === month
            ) {
                values[date.getDate() - 1] += Number(session.hours);
            }
        });
    } else {
        const start = getStartOfWeek();

        labels = DAYS.map(day => day.slice(0, 3));
        values = Array(7).fill(0);

        dashboardData.studySessions.forEach(session => {
            const date = new Date(`${session.date}T00:00:00`);

            if (Number.isNaN(date.getTime())) return;

            const dayIndex = Math.floor(
                (date - start) / 86400000
            );

            if (dayIndex >= 0 && dayIndex < 7) {
                values[dayIndex] += Number(session.hours);
            }
        });
    }

    performanceChartInstance?.destroy();

    const accent = dashboardData.settings.accentColor;

    performanceChartInstance = new Chart(
        canvas.getContext("2d"),
        {
            type: "bar",

            data: {
                labels,

                datasets: [{
                    label: "Study Hours",
                    data: values,
                    backgroundColor: accent,
                    borderColor: accent,
                    borderRadius: 6,
                    borderSkipped: false,
                    maxBarThickness: 28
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
                    },

                    tooltip: {
                        callbacks: {
                            label(context) {
                                return `${context.parsed.y.toFixed(2)} hours`;
                            }
                        }
                    }
                },

                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },

                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );

    updateStudyStatistics();
}

function setupPerformanceEvents() {
    $("performancePeriod")?.addEventListener(
        "change",
        renderPerformanceChart
    );
}


/* =========================================================
   11. STUDY TIMER
========================================================= */

let timerState = {
    status: "idle",
    subject: "NRB",
    elapsed: 0,
    startedAt: null,
    accumulated: 0
};

let timerInterval = null;

function loadTimer() {
    const saved = safeParse(
        localStorage.getItem(TIMER_KEY),
        null
    );

    if (!saved || typeof saved !== "object") return;

    timerState = {
        status: ["running", "paused"].includes(saved.status)
            ? saved.status
            : "idle",

        subject: String(saved.subject || "NRB"),

        elapsed: Math.max(0, Number(saved.elapsed) || 0),

        startedAt: Number(saved.startedAt) || null,

        accumulated: Math.max(
            0,
            Number(saved.accumulated) || 0
        )
    };

    if (
        timerState.status === "running" &&
        timerState.startedAt
    ) {
        timerState.elapsed += Math.max(
            0,
            Math.floor((Date.now() - timerState.startedAt) / 1000)
        );

        timerState.startedAt = Date.now();
    }
}

function saveTimer() {
    try {
        localStorage.setItem(
            TIMER_KEY,
            JSON.stringify(timerState)
        );
    } catch (error) {
        console.warn("Timer storage failed:", error);
    }
}

function getTimerSeconds() {
    if (
        timerState.status === "running" &&
        timerState.startedAt
    ) {
        return timerState.elapsed + Math.max(
            0,
            Math.floor((Date.now() - timerState.startedAt) / 1000)
        );
    }

    return timerState.elapsed;
}

function formatTimer(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));

    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const remaining = safeSeconds % 60;

    return [hours, minutes, remaining]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
}

function updateTimerDisplay() {
    if ($("timerDisplay")) {
        $("timerDisplay").textContent =
            formatTimer(getTimerSeconds());
    }

    if ($("timerStatus")) {
        const statuses = {
            idle: "Ready to focus",
            running: "You are currently studying...",
            paused: "Timer paused"
        };

        $("timerStatus").textContent =
            statuses[timerState.status] || statuses.idle;
    }

    const start = $("startTimerBtn");
    const pause = $("pauseTimerBtn");
    const stop = $("stopTimerBtn");

    if (start) {
        start.disabled = timerState.status === "running";

        start.innerHTML =
            timerState.status === "paused"
                ? '<i class="fas fa-play"></i> Resume Studying'
                : '<i class="fas fa-play"></i> Start Studying';
    }

    if (pause) {
        pause.disabled = timerState.status !== "running";
    }

    if (stop) {
        stop.disabled = timerState.status === "idle";
    }

    if ($("timerSubject")) {
        $("timerSubject").disabled =
            timerState.status !== "idle";
    }
}

function startTimer() {
    if (timerState.status === "running") return;

    if (timerState.status === "idle") {
        timerState.subject =
            $("timerSubject")?.value ||
            dashboardData.settings.defaultSubject;

        timerState.elapsed = 0;
        timerState.accumulated = 0;
    }

    timerState.status = "running";
    timerState.startedAt = Date.now();

    saveTimer();
    updateTimerDisplay();

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        updateTimerDisplay();
        saveTimer();
    }, 1000);
}

function pauseTimer() {
    if (timerState.status !== "running") return;

    timerState.elapsed = getTimerSeconds();
    timerState.startedAt = null;
    timerState.status = "paused";

    clearInterval(timerInterval);
    timerInterval = null;

    saveTimer();
    updateTimerDisplay();
}

function stopTimer() {
    if (timerState.status === "idle") return;

    const seconds = getTimerSeconds();

    clearInterval(timerInterval);
    timerInterval = null;

    if (seconds >= 1) {
        dashboardData.studySessions.push({
            id: createId(),
            date: getLocalDateString(),
            subject: timerState.subject,
            hours: Number((seconds / 3600).toFixed(4)),
            createdAt: new Date().toISOString()
        });

        saveData();

        updateStudyStatistics();
        renderPerformanceChart();

        showToast(
            `Study session saved: ${formatTimer(seconds)}`
        );
    } else {
        showToast(
            "Study session was too short to record.",
            "warning"
        );
    }

    timerState = {
        status: "idle",
        subject: $("timerSubject")?.value || "NRB",
        elapsed: 0,
        startedAt: null,
        accumulated: 0
    };

    saveTimer();
    updateTimerDisplay();
}

function setupTimer() {
    loadTimer();

    if ($("timerSubject")) {
        $("timerSubject").value =
            timerState.status === "idle"
                ? dashboardData.settings.defaultSubject
                : timerState.subject;
    }

    $("startTimerBtn")?.addEventListener("click", startTimer);
    $("pauseTimerBtn")?.addEventListener("click", pauseTimer);
    $("stopTimerBtn")?.addEventListener("click", stopTimer);

    if (timerState.status === "running") {
        timerInterval = setInterval(() => {
            updateTimerDisplay();
            saveTimer();
        }, 1000);
    }

    updateTimerDisplay();
}


/* =========================================================
   12. MODAL MANAGEMENT
========================================================= */

function openModal(id) {
    const modal = $(id);

    if (!modal) {
        console.warn("Modal not found:", id);
        return;
    }

    // Close dropdown before opening a modal.
    closeDropdown();

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");
}

function closeModal(id) {
    const modal = $(id);

    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".modal.active")) {
        document.body.classList.remove("modal-open");
    }
}

function closeAllModals() {
    document.querySelectorAll(".modal.active").forEach(modal => {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    });

    document.body.classList.remove("modal-open");
}

function setupModalEvents() {
    document.querySelectorAll("[data-close-modal]").forEach(button => {
        button.addEventListener("click", () => {
            closeModal(button.dataset.closeModal);
        });
    });

    document.querySelectorAll(".close-modal").forEach(button => {
        button.addEventListener("click", () => {
            const modal = button.closest(".modal");

            if (modal) {
                closeModal(modal.id);
            }
        });
    });

    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal(modal.id);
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
   13. DROPDOWN AND NAVIGATION
========================================================= */

function openDropdown() {
    const dropdown = $("dropdown");
    const button = $("moreBtn");

    if (!dropdown) return;

    dropdown.classList.add("active");
    button?.setAttribute("aria-expanded", "true");
}

function closeDropdown() {
    const dropdown = $("dropdown");
    const button = $("moreBtn");

    dropdown?.classList.remove("active");
    button?.setAttribute("aria-expanded", "false");
}

function toggleDropdown() {
    const dropdown = $("dropdown");

    if (!dropdown) return;

    if (dropdown.classList.contains("active")) {
        closeDropdown();
    } else {
        openDropdown();
    }
}

function setupNavigation() {
    const settingsBtn = $("settingsBtn");
    const moreBtn = $("moreBtn");
    const wrapper = document.querySelector(".more-wrapper");

    // SETTINGS BUTTON
    settingsBtn?.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        closeDropdown();
        openSettingsModal();
    });

    // THREE DOTS BUTTON
    moreBtn?.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        toggleDropdown();
    });

    // PROFILE
    $("myProfileBtn")?.addEventListener("click", () => {
        closeDropdown();
        updateProfileDisplay();
        openModal("profileModal");
    });

    // SETTINGS FROM DROPDOWN
    $("openSettingsBtn")?.addEventListener("click", () => {
        closeDropdown();
        openSettingsModal();
    });

    // HELP
    $("helpBtn")?.addEventListener("click", () => {
        closeDropdown();
        openModal("helpModal");
    });

    // ABOUT
    $("aboutBtn")?.addEventListener("click", () => {
        closeDropdown();
        openModal("aboutModal");
    });

    // RESET
    $("resetDashboardBtn")?.addEventListener("click", () => {
        closeDropdown();
        openModal("resetModal");
    });

    // CLOSE DROPDOWN ON OUTSIDE CLICK
    document.addEventListener("click", event => {
        if (
            wrapper &&
            !wrapper.contains(event.target)
        ) {
            closeDropdown();
        }
    });

    // AI ASSISTANT
    $("openAiAssistantBtn")?.addEventListener("click", () => {
        closeModal("helpModal");
        openModal("aiAssistantModal");
    });

    // AI SUGGESTIONS
    document.querySelectorAll(".ai-suggestion").forEach(button => {
        button.addEventListener("click", () => {
            showToast(
                "AI assistant is currently a preview. Backend integration is required.",
                "warning"
            );
        });
    });
}


/* =========================================================
   14. SETTINGS
========================================================= */

function applySettings() {
    const settings = dashboardData.settings;

    // THEME
    let isDark = false;

    if (settings.theme === "dark") {
        isDark = true;
    } else if (settings.theme === "system") {
        isDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;
    }

    document.documentElement.setAttribute(
        "data-theme",
        isDark ? "dark" : "light"
    );

    document.body.classList.toggle("dark-mode", isDark);

    // ACCENT COLOR
    document.documentElement.style.setProperty(
        "--primary",
        settings.accentColor
    );

    document.documentElement.style.setProperty(
        "--primary-color",
        settings.accentColor
    );

    document.documentElement.style.setProperty(
        "--accent-color",
        settings.accentColor
    );

    // FONT SIZE
    const fontSizes = {
        small: "14px",
        medium: "16px",
        large: "18px"
    };

    const fontSize = fontSizes[settings.fontSize] || "16px";

    document.documentElement.style.setProperty(
        "--base-font-size",
        fontSize
    );

    document.documentElement.style.fontSize = fontSize;

    // ANIMATIONS
    document.body.classList.toggle(
        "animations-disabled",
        !settings.animations
    );

    // DAILY GOAL
    if ($("dailyGoalSetting")) {
        $("dailyGoalSetting").value = settings.dailyGoal;
    }

    // DEFAULT SUBJECT
    if ($("defaultSubjectSetting")) {
        $("defaultSubjectSetting").value =
            settings.defaultSubject;
    }

    if (
        $("timerSubject") &&
        timerState.status === "idle"
    ) {
        $("timerSubject").value = settings.defaultSubject;
    }
}

function openSettingsModal() {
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
        $("defaultSubjectSetting").value =
            settings.defaultSubject;
    }

    if ($("notificationsSetting")) {
        $("notificationsSetting").checked =
            settings.notifications;
    }

    openModal("settingsModal");
}

function saveSettings() {
    const goal = Number($("dailyGoalSetting")?.value || 8);

    if (!Number.isFinite(goal) || goal < 1 || goal > 24) {
        showToast(
            "Daily study goal must be between 1 and 24 hours.",
            "error"
        );
        return;
    }

    const theme = $("themeSetting")?.value || "light";
    const accent = $("accentColorSetting")?.value || "#5479ed";
    const fontSize = $("fontSizeSetting")?.value || "medium";

    if (!["light", "dark", "system"].includes(theme)) {
        showToast("Invalid theme selected.", "error");
        return;
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(accent)) {
        showToast("Invalid accent colour.", "error");
        return;
    }

    if (!["small", "medium", "large"].includes(fontSize)) {
        showToast("Invalid font size.", "error");
        return;
    }

    dashboardData.settings = {
        theme,
        accentColor: accent,
        fontSize,

        animations:
            $("animationsSetting")?.checked ?? true,

        dailyGoal: goal,

        defaultSubject:
            $("defaultSubjectSetting")?.value || "NRB",

        notifications:
            $("notificationsSetting")?.checked ?? false
    };

    dashboardData.profile.goal = goal;

    saveData();
    applySettings();

    updateSyllabusChart("nrb");
    updateSyllabusChart("nayab");
    renderPerformanceChart();

    closeModal("settingsModal");

    showToast("Settings saved successfully.");

    if (dashboardData.settings.notifications) {
        requestNotificationPermission();
    }
}

function setupSettings() {
    $("saveSettingsBtn")?.addEventListener(
        "click",
        saveSettings
    );

    applySettings();

    // LIVE THEME PREVIEW
    $("themeSetting")?.addEventListener("change", event => {
        const previous = dashboardData.settings.theme;

        dashboardData.settings.theme = event.target.value;
        applySettings();

        dashboardData.settings.theme = previous;
    });

    // LIVE ACCENT PREVIEW
    $("accentColorSetting")?.addEventListener("input", event => {
        const previous = dashboardData.settings.accentColor;

        dashboardData.settings.accentColor = event.target.value;

        updateSyllabusChart("nrb");
        updateSyllabusChart("nayab");

        dashboardData.settings.accentColor = previous;
    });

    // LIVE FONT PREVIEW
    $("fontSizeSetting")?.addEventListener("change", event => {
        const previous = dashboardData.settings.fontSize;

        dashboardData.settings.fontSize = event.target.value;
        applySettings();

        dashboardData.settings.fontSize = previous;
    });

    // LIVE ANIMATION PREVIEW
    $("animationsSetting")?.addEventListener("change", event => {
        const previous = dashboardData.settings.animations;

        dashboardData.settings.animations = event.target.checked;
        applySettings();

        dashboardData.settings.animations = previous;
    });
}

function requestNotificationPermission() {
    if (!("Notification" in window)) {
        showToast(
            "This browser does not support notifications.",
            "warning"
        );
        return;
    }

    if (Notification.permission === "granted") {
        showToast("Study notifications are enabled.");
        return;
    }

    if (Notification.permission === "denied") {
        showToast(
            "Notifications are blocked in browser settings.",
            "warning"
        );
        return;
    }

    Notification.requestPermission().then(permission => {
        if (permission === "granted") {
            showToast("Notification permission granted.");
        } else {
            showToast(
                "Notification permission was not granted.",
                "warning"
            );
        }
    });
}


/* =========================================================
   15. DATA EXPORT
========================================================= */

function exportData() {
    const backup = {
        application: "LokSewa Tayari",
        version: "2.0",
        exportedAt: new Date().toISOString(),

        data: dashboardData,

        timer: safeParse(
            localStorage.getItem(TIMER_KEY),
            null
        )
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
        `loksewa-tayari-backup-${getLocalDateString()}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast("Dashboard backup exported.");
}


/* =========================================================
   16. DATA IMPORT
========================================================= */

function importDataFile(file) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
        showToast("Please select a JSON backup file.", "error");
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        const imported = safeParse(event.target.result, null);

        if (!imported || typeof imported !== "object") {
            showToast("Invalid backup file.", "error");
            return;
        }

        const importedData = imported.data || imported;

        const hasValidData =
            importedData &&
            typeof importedData === "object" &&
            (
                "studentName" in importedData ||
                "nrb" in importedData ||
                "nayab" in importedData ||
                "activities" in importedData ||
                "studySessions" in importedData
            );

        if (!hasValidData) {
            showToast(
                "The selected file is not a valid dashboard backup.",
                "error"
            );
            return;
        }

        const confirmed = window.confirm(
            "Import this backup? Your current dashboard data will be replaced."
        );

        if (!confirmed) return;

        dashboardData = normalizeData(importedData);

        saveData();

        if (imported.timer && typeof imported.timer === "object") {
            localStorage.setItem(
                TIMER_KEY,
                JSON.stringify(imported.timer)
            );
        } else {
            localStorage.removeItem(TIMER_KEY);
        }

        showToast("Backup imported. Reloading dashboard...");

        setTimeout(() => {
            window.location.reload();
        }, 500);
    };

    reader.onerror = () => {
        showToast("Could not read the backup file.", "error");
    };

    reader.readAsText(file);
}

function setupDataManagement() {
    $("exportDataBtn")?.addEventListener("click", exportData);

    $("importDataBtn")?.addEventListener("click", () => {
        $("importDataInput")?.click();
    });

    $("importDataInput")?.addEventListener("change", event => {
        const file = event.target.files?.[0];

        if (file) {
            importDataFile(file);
        }

        event.target.value = "";
    });
}


/* =========================================================
   17. RESET DASHBOARD
========================================================= */

function resetDashboard() {
    const confirmed = window.confirm(
        "Are you sure you want to reset all study progress? This action cannot be undone."
    );

    if (!confirmed) return;

    const preservedName = dashboardData.studentName;
    const preservedImage = dashboardData.profileImage;
    const preservedSettings = { ...dashboardData.settings };
    const preservedProfile = { ...dashboardData.profile };

    dashboardData = createDefaultData();

    dashboardData.studentName = preservedName;
    dashboardData.profileImage = preservedImage;
    dashboardData.settings = preservedSettings;
    dashboardData.profile = preservedProfile;

    dashboardData.nrb = Array(7).fill(false);
    dashboardData.nayab = Array(6).fill(false);
    dashboardData.activities = createDefaultActivities();
    dashboardData.studySessions = [];

    clearInterval(timerInterval);
    timerInterval = null;

    timerState = {
        status: "idle",
        subject: preservedSettings.defaultSubject,
        elapsed: 0,
        startedAt: null,
        accumulated: 0
    };

    localStorage.removeItem(TIMER_KEY);

    saveData();

    closeModal("resetModal");

    updateProfileDisplay();
    updateSyllabus();
    renderRoutine();
    updateStudyStatistics();
    renderPerformanceChart();
    updateTimerDisplay();

    showToast("Dashboard progress has been reset.");
}

function setupResetEvents() {
    $("closeResetModal")?.addEventListener("click", () => {
        closeModal("resetModal");
    });

    $("cancelResetBtn")?.addEventListener("click", () => {
        closeModal("resetModal");
    });

    $("confirmResetBtn")?.addEventListener(
        "click",
        resetDashboard
    );
}


/* =========================================================
   18. SYSTEM THEME CHANGE
========================================================= */

function setupSystemThemeListener() {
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
   19. INITIALIZE DASHBOARD
========================================================= */

function initializeDashboard() {
    console.log("Initializing LokSewa Tayari...");

    // DATE AND TIME
    updateDateTime();
    updateFooterYear();

    setInterval(updateDateTime, 1000);

    // PROFILE
    updateProfileDisplay();
    setupProfileEvents();

    // SYLLABUS
    updateSyllabus();
    setupSyllabusEvents();

    // ROUTINE
    renderRoutine();
    setupRoutineEvents();

    // TIMER
    setupTimer();

    // STATISTICS
    updateRoutineStats();
    updateStudyStatistics();
    renderPerformanceChart();

    // SETTINGS AND DATA
    setupSettings();
    setupDataManagement();
    setupSystemThemeListener();

    // MODALS
    setupModalEvents();

    // NAVIGATION AND DROPDOWN
    setupNavigation();

    // RESET
    setupResetEvents();

    // PERFORMANCE FILTER
    setupPerformanceEvents();

    // FINAL CHART REFRESH
    updateSyllabusChart("nrb");
    updateSyllabusChart("nayab");

    // INITIAL DROPDOWN STATE
    closeDropdown();

    // INITIAL MODAL STATE
    document.querySelectorAll(".modal").forEach(modal => {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
    });

    document.body.classList.remove("modal-open");

    console.log(
        "LokSewa Tayari dashboard initialized successfully."
    );
}


/* =========================================================
   20. START APPLICATION
========================================================= */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard,
        { once: true }
    );
} else {
    initializeDashboard();
}
