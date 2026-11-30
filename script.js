
"use strict";

/* =========================================================
   LOKSEWA TAYARI — COMPLETE DASHBOARD SCRIPT
   Version: 4.2
   Settings Dropdown Integration + Stability Improvements
========================================================= */


/* =========================================================
   1. CONFIGURATION
========================================================= */

const STORAGE_KEY = "loksewa_tayari_dashboard_v1";
const TIMER_KEY = "loksewa_tayari_timer_v1";
const SETTINGS_KEY = "loksewa_tayari_settings_v1";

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
    "नेपालको भौगोलिक, सामाजिक र आर्थिक अवस्था",
    "संवैधानिक व्यवस्था र सरकार",
    "सार्वजनिक सेवा सञ्चालन एवं व्यवस्थापन",
    "कार्यालय सञ्चालन / सङ्गठनात्मक व्यवहार",
    "प्रशासन तथा व्यवस्थापन",
    "सार्वजनिक सेवा व्यवस्थापनसम्बन्धी कानुनी व्यवस्था"
];

const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

const $ = id => document.getElementById(id);


/* =========================================================
   2. ANIMATION INTEGRATION
========================================================= */

function runDashboardAnimation(method, ...args) {
    const animations = window.DashboardAnimations;

    if (
        animations &&
        typeof animations[method] === "function"
    ) {
        try {
            animations[method](...args);
        } catch (error) {
            console.warn(
                `Dashboard animation "${method}" failed:`,
                error
            );
        }
    }
}


/* =========================================================
   3. ID GENERATOR
========================================================= */

function createId() {
    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {
        return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}


/* =========================================================
   4. DEFAULT ROUTINE
========================================================= */

function createDefaultActivities() {
    const routine = [
        "05:00–05:30 | Wake up / Fresh",
        "05:30–07:30 | Mathematics / IQ / GK",
        "07:30–07:45 | Break",
        "07:45–09:45 | Banking",
        "09:45–10:45 | Cooking / Breakfast",
        "10:45–11:00 | Break",
        "11:00–13:00 | Banking",
        "13:00–13:15 | Break",
        "13:15–15:15 | Nayab Subba",
        "15:15–16:15 | Rest",
        "16:15–18:15 | Nayab Subba",
        "18:15–18:30 | Break",
        "18:30–20:30 | Banking",
        "20:30–21:30 | Cooking / Dinner",
        "21:30–21:45 | Break",
        "21:45–22:00 | Revision / Sleep preparation"
    ];

    return routine.map(name => ({
        id: createId(),
        name,
        days: Array(7).fill(false)
    }));
}


/* =========================================================
   5. DEFAULT DASHBOARD DATA
========================================================= */

function createDefaultData() {
    return {
        studentName: "Sajan Khadka",
        studentEmail: "",
        examTarget: "NRB",
        personalGoal: "",
        profileImage: "",

        nrb: Array(NRB_CHAPTERS.length).fill(false),
        nayab: Array(NAYAB_CHAPTERS.length).fill(false),

        activities: createDefaultActivities(),

        studySessions: []
    };
}


/* =========================================================
   6. DATA VALIDATION AND MIGRATION
========================================================= */

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return createDefaultData();
        }

        const parsed = JSON.parse(saved);

        if (
            !parsed ||
            typeof parsed !== "object" ||
            Array.isArray(parsed)
        ) {
            return createDefaultData();
        }

        const defaults = createDefaultData();

        const data = {
            ...defaults,
            ...parsed
        };

        // NRB progress
        data.nrb = Array.from(
            { length: NRB_CHAPTERS.length },
            (_, index) => Boolean(parsed.nrb?.[index])
        );

        // Nayab Subba migration
        if (
            Array.isArray(parsed.nayab) &&
            parsed.nayab.length === 2
        ) {
            data.nayab = [
                false,
                Boolean(parsed.nayab[0]),
                false,
                false,
                false,
                false
            ];
        } else {
            data.nayab = Array.from(
                { length: NAYAB_CHAPTERS.length },
                (_, index) => Boolean(parsed.nayab?.[index])
            );
        }

        // Routine migration
        if (
            !Array.isArray(parsed.activities) ||
            parsed.activities.length === 0
        ) {
            data.activities = defaults.activities;
        } else {
            data.activities = parsed.activities
                .filter(activity =>
                    activity &&
                    typeof activity === "object" &&
                    !Array.isArray(activity)
                )
                .map(activity => ({
                    id:
                        typeof activity.id === "string" && activity.id
                            ? activity.id
                            : createId(),

                    name:
                        typeof activity.name === "string" &&
                        activity.name.trim()
                            ? activity.name.trim()
                            : "Study Activity",

                    days: Array.from(
                        { length: 7 },
                        (_, index) => Boolean(activity.days?.[index])
                    )
                }));

            if (data.activities.length === 0) {
                data.activities = defaults.activities;
            }
        }

        // Study sessions
        data.studySessions = Array.isArray(parsed.studySessions)
            ? parsed.studySessions
                .filter(session => {
                    if (
                        !session ||
                        typeof session.date !== "string" ||
                        !/^\d{4}-\d{2}-\d{2}$/.test(session.date)
                    ) {
                        return false;
                    }

                    const hours = Number(session.hours);

                    return Number.isFinite(hours) && hours > 0;
                })
                .map(session => ({
                    ...session,
                    hours: Number(session.hours)
                }))
            : [];

        // Profile name
        if (
            typeof data.studentName !== "string" ||
            !data.studentName.trim() ||
            data.studentName === "Student Name"
        ) {
            data.studentName = "Sajan Khadka";
        } else {
            data.studentName = data.studentName.trim();
        }

        // Profile image
        if (typeof data.profileImage !== "string") {
            data.profileImage = "";
        }

        return data;

    } catch (error) {
        console.error("Unable to load dashboard data:", error);
        return createDefaultData();
    }
}

let dashboardData = loadData();


/* =========================================================
   7. SAVE DASHBOARD DATA
========================================================= */

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(dashboardData)
        );

        return true;

    } catch (error) {
        console.error("Unable to save dashboard data:", error);

        alert(
            "Unable to save data. Browser storage may be full or unavailable."
        );

        return false;
    }
}


/* =========================================================
   8. ELEMENT SELECTORS
========================================================= */

const greeting = $("greeting");
const currentDate = $("currentDate");
const currentTime = $("currentTime");

const profileInput = $("profileInput");
const profilePreview = $("profilePreview");
const profileInitial = $("profileInitial");
const studentName = $("studentName");

const dropdown = $("dropdown");
const moreBtn = $("moreBtn");

const nrbChapterList = $("nrbChapterList");
const nayabChapterList = $("nayabChapterList");

const routineBody = $("routineBody");

const activityModal = $("activityModal");
const activityForm = $("activityForm");


/* =========================================================
   9. DATE AND TIME
========================================================= */

function updateDateTime() {
    const now = new Date();
    const hour = now.getHours();

    if (greeting) {
        let greetingText = "Good Night";

        if (hour < 12) {
            greetingText = "Good Morning";
        } else if (hour < 17) {
            greetingText = "Good Afternoon";
        } else if (hour < 21) {
            greetingText = "Good Evening";
        }

        greeting.textContent =
            `${greetingText}, ${dashboardData.studentName}!`;
    }

    if (currentDate) {
        currentDate.textContent = now.toLocaleDateString(
            "en-US",
            {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );
    }

    if (currentTime) {
        currentTime.textContent = now.toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );
    }
}

updateDateTime();

setInterval(updateDateTime, 1000);


/* =========================================================
   10. PROFILE
========================================================= */

function renderProfile() {
    if (studentName) {
        studentName.textContent = dashboardData.studentName;
    }

    if (profileInitial) {
        profileInitial.textContent = dashboardData.studentName
            .split(" ")
            .filter(Boolean)
            .map(word => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
    }

    if (dashboardData.profileImage && profilePreview) {
        profilePreview.src = dashboardData.profileImage;
        profilePreview.style.display = "block";

        if (profileInitial) {
            profileInitial.style.display = "none";
        }

        return;
    }

    if (profilePreview) {
        const defaultImage = profilePreview.getAttribute("src");

        if (defaultImage) {
            profilePreview.style.display = "block";

            if (profileInitial) {
                profileInitial.style.display = "none";
            }
        } else {
            profilePreview.style.display = "none";

            if (profileInitial) {
                profileInitial.style.display = "block";
            }
        }
    }
}

if (profileInput) {
    profileInput.addEventListener("change", event => {
        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            profileInput.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Please select an image smaller than 2 MB.");
            profileInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const previousImage = dashboardData.profileImage;

            dashboardData.profileImage = reader.result;

            if (saveData()) {
                renderProfile();

                runDashboardAnimation(
                    "animateElement",
                    profilePreview
                );
            } else {
                dashboardData.profileImage = previousImage;
            }

            profileInput.value = "";
        };

        reader.onerror = () => {
            alert("Unable to read the selected image.");
            profileInput.value = "";
        };

        reader.readAsDataURL(file);
    });
}


/* =========================================================
   11. SYLLABUS TRACKING
========================================================= */

let nrbChart = null;
let nayabChart = null;

function getCompletedCount(subject) {
    const progress = dashboardData[subject];

    if (!Array.isArray(progress)) return 0;

    return progress.filter(Boolean).length;
}

function getChapterNames(subject) {
    return subject === "nrb"
        ? NRB_CHAPTERS
        : NAYAB_CHAPTERS;
}

function renderChapterList(subject, container) {
    if (!container) return;

    container.innerHTML = "";

    const chapters = getChapterNames(subject);

    dashboardData[subject].forEach((completed, index) => {
        const item = document.createElement("div");

        item.className = "chapter-item";

        const dot = document.createElement("span");
        dot.className = "chapter-dot";

        dot.style.background = completed
            ? (subject === "nrb" ? "#5479ed" : "#16a67a")
            : "#e9edf3";

        const name = document.createElement("span");
        name.className = "chapter-name";
        name.textContent = chapters[index];

        const status = document.createElement("strong");
        status.textContent = completed ? "Done" : "Pending";

        item.append(dot, name, status);

        item.style.cursor = "pointer";
        item.title = "Click to change completion status";

        item.setAttribute("role", "button");
        item.setAttribute("tabindex", "0");
        item.setAttribute("aria-pressed", String(completed));

        function toggleChapter() {
            const previousValue = dashboardData[subject][index];

            dashboardData[subject][index] = !previousValue;

            if (!saveData()) {
                dashboardData[subject][index] = previousValue;
                return;
            }

            renderSyllabus();
            updateDashboard();
        }

        item.addEventListener("click", toggleChapter);

        item.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleChapter();
            }
        });

        container.appendChild(item);
    });
}

function createDonutChart(canvasId, subject, color) {
    const canvas = $(canvasId);

    if (!canvas || typeof Chart === "undefined") return;

    const context = canvas.getContext("2d");

    if (!context) return;

    const completed = getCompletedCount(subject);
    const total = dashboardData[subject].length;
    const pending = total - completed;

    const oldChart = subject === "nrb"
        ? nrbChart
        : nayabChart;

    if (oldChart) {
        oldChart.destroy();
    }

    try {
        const chart = new Chart(context, {
            type: "doughnut",

            data: {
                labels: ["Completed", "Pending"],

                datasets: [{
                    data: [completed, pending],

                    backgroundColor: [
                        color,
                        "#e9edf3"
                    ],

                    borderColor: "#ffffff",
                    borderWidth: 3,
                    hoverOffset: 4
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "72%",

                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 900
                },

                plugins: {
                    legend: {
                        display: false
                    },

                    tooltip: {
                        callbacks: {
                            label: context =>
                                `${context.label}: ${context.raw} chapters`
                        }
                    }
                }
            }
        });

        if (subject === "nrb") {
            nrbChart = chart;
        } else {
            nayabChart = chart;
        }

    } catch (error) {
        console.error("Unable to create syllabus chart:", error);
    }
}

function renderSyllabus() {
    const nrb = getCompletedCount("nrb");
    const nayab = getCompletedCount("nayab");

    const nrbTotal = NRB_CHAPTERS.length;
    const nayabTotal = NAYAB_CHAPTERS.length;

    const nrbPercent = Math.round((nrb / nrbTotal) * 100);
    const nayabPercent = Math.round((nayab / nayabTotal) * 100);

    if ($("nrbCount")) {
        $("nrbCount").textContent = `${nrb}/${nrbTotal}`;
    }

    if ($("nayabCount")) {
        $("nayabCount").textContent = `${nayab}/${nayabTotal}`;
    }

    if ($("nrbPercent")) {
        $("nrbPercent").textContent = `${nrbPercent}%`;
    }

    if ($("nayabPercent")) {
        $("nayabPercent").textContent = `${nayabPercent}%`;
    }

    renderChapterList("nrb", nrbChapterList);
    renderChapterList("nayab", nayabChapterList);

    createDonutChart("nrbChart", "nrb", "#5479ed");
    createDonutChart("nayabChart", "nayab", "#16a67a");
}


/* =========================================================
   12. WEEKLY ROUTINE TABLE
========================================================= */

function updateRoutineTableHeader() {
    const table = routineBody?.closest("table");

    if (!table) return;

    let thead = table.querySelector("thead");

    if (!thead) {
        thead = document.createElement("thead");
        table.insertBefore(thead, table.firstChild);
    }

    const headerRow = document.createElement("tr");

    const dayHeader = document.createElement("th");
    dayHeader.textContent = "Day";

    headerRow.appendChild(dayHeader);

    dashboardData.activities.forEach(activity => {
        const th = document.createElement("th");
        th.textContent = activity.name;
        headerRow.appendChild(th);
    });

    thead.innerHTML = "";
    thead.appendChild(headerRow);
}

function renderRoutine() {
    if (!routineBody) return;

    routineBody.innerHTML = "";

    updateRoutineTableHeader();

    if (dashboardData.activities.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 1;
        cell.textContent = "No activities added yet.";
        cell.style.textAlign = "center";
        cell.style.padding = "25px";

        row.appendChild(cell);
        routineBody.appendChild(row);

        return;
    }

    DAYS.forEach((day, dayIndex) => {
        const row = document.createElement("tr");

        const dayCell = document.createElement("td");
        dayCell.className = "activity-name";
        dayCell.textContent = day;

        row.appendChild(dayCell);

        dashboardData.activities.forEach((activity, activityIndex) => {
            const cell = document.createElement("td");
            const button = document.createElement("button");

            button.className = "routine-check";
            button.type = "button";

            const completed = Boolean(activity.days[dayIndex]);

            button.textContent = completed ? "✓" : "";

            if (completed) {
                button.classList.add("checked");
            }

            button.setAttribute(
                "aria-label",
                `${day} - ${activity.name}`
            );

            button.setAttribute(
                "aria-pressed",
                String(completed)
            );

            button.title = `${day}: ${activity.name}`;

            button.addEventListener("click", () => {
                const previousValue =
                    dashboardData.activities[activityIndex].days[dayIndex];

                dashboardData.activities[activityIndex].days[dayIndex] =
                    !previousValue;

                if (!saveData()) {
                    dashboardData.activities[activityIndex].days[dayIndex] =
                        previousValue;

                    return;
                }

                renderRoutine();
                updateDashboard();
            });

            cell.appendChild(button);
            row.appendChild(cell);
        });

        routineBody.appendChild(row);
    });
}


/* =========================================================
   13. ADD ROUTINE ACTIVITY
========================================================= */

if ($("addRoutineBtn") && activityModal) {
    $("addRoutineBtn").addEventListener("click", () => {
        activityModal.classList.add("show");
        $("activityName")?.focus();
    });
}

if ($("closeModal") && activityModal) {
    $("closeModal").addEventListener("click", () => {
        activityModal.classList.remove("show");
    });
}

if (activityModal) {
    activityModal.addEventListener("click", event => {
        if (event.target === activityModal) {
            activityModal.classList.remove("show");
        }
    });
}

if (activityForm) {
    activityForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("activityName")?.value.trim();

        if (!name) {
            alert("Please enter an activity name.");
            return;
        }

        const alreadyExists = dashboardData.activities.some(
            activity =>
                activity.name.toLowerCase() === name.toLowerCase()
        );

        if (alreadyExists) {
            alert("This activity already exists.");
            return;
        }

        const newActivity = {
            id: createId(),
            name,
            days: Array(7).fill(false)
        };

        dashboardData.activities.push(newActivity);

        if (!saveData()) {
            dashboardData.activities.pop();
            return;
        }

        renderRoutine();
        updateDashboard();

        activityForm.reset();
        activityModal.classList.remove("show");
    });
}


/* =========================================================
   14. DATE HELPERS
========================================================= */

function formatLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getWeekDates(referenceDate = new Date()) {
    const sunday = new Date(referenceDate);

    sunday.setDate(
        referenceDate.getDate() - referenceDate.getDay()
    );

    sunday.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(sunday);
        date.setDate(sunday.getDate() + index);

        return date;
    });
}


/* =========================================================
   15. STUDY SESSION CALCULATIONS
========================================================= */

function getTotalStudyHours() {
    return dashboardData.studySessions.reduce(
        (total, session) =>
            total + Number(session.hours || 0),
        0
    );
}

function getHoursForDate(date) {
    return dashboardData.studySessions
        .filter(session => session.date === date)
        .reduce(
            (total, session) =>
                total + Number(session.hours || 0),
            0
        );
}

function getWeeklyHours(referenceDate = new Date()) {
    const dates = getWeekDates(referenceDate);

    const start = formatLocalDate(dates[0]);
    const end = formatLocalDate(dates[6]);

    return dashboardData.studySessions
        .filter(session =>
            session.date >= start &&
            session.date <= end
        )
        .reduce(
            (total, session) =>
                total + Number(session.hours || 0),
            0
        );
}

function renderStudyStats() {
    const today = formatLocalDate(new Date());

    const todayHours = getHoursForDate(today);
    const weeklyHours = getWeeklyHours();
    const totalHours = getTotalStudyHours();

    if ($("todayHours")) {
        $("todayHours").textContent =
            `${todayHours.toFixed(1)} hrs`;
    }

    if ($("weeklyHours")) {
        $("weeklyHours").textContent =
            `${weeklyHours.toFixed(1)} hrs`;
    }

    if ($("totalStudyHours")) {
        $("totalStudyHours").textContent =
            `${totalHours.toFixed(1)} hrs`;
    }
}


/* =========================================================
   16. STUDY TIMER
========================================================= */

const timerDisplay = $("timerDisplay");
const timerStatus = $("timerStatus");
const timerSubject = $("timerSubject");

const startTimerBtn = $("startTimerBtn");
const pauseTimerBtn = $("pauseTimerBtn");
const stopTimerBtn = $("stopTimerBtn");

let timerInterval = null;

let timerState = {
    elapsedSeconds: 0,
    startedAt: null,
    currentSubject: "NRB",
    isRunning: false
};

function loadTimerState() {
    try {
        const saved = localStorage.getItem(TIMER_KEY);

        if (!saved) return;

        const parsed = JSON.parse(saved);

        if (!parsed || typeof parsed !== "object") {
            localStorage.removeItem(TIMER_KEY);
            return;
        }

        const elapsed = Number(parsed.elapsedSeconds);

        timerState.elapsedSeconds =
            Number.isFinite(elapsed) && elapsed >= 0
                ? Math.floor(elapsed)
                : 0;

        const validSubjects = ["NRB", "Nayab Subba"];

        timerState.currentSubject =
            validSubjects.includes(parsed.currentSubject)
                ? parsed.currentSubject
                : "NRB";

        timerState.isRunning = Boolean(parsed.isRunning);

        timerState.startedAt = parsed.startedAt
            ? Number(parsed.startedAt)
            : null;

        if (
            timerState.isRunning &&
            (
                !Number.isFinite(timerState.startedAt) ||
                timerState.startedAt <= 0
            )
        ) {
            timerState.isRunning = false;
            timerState.startedAt = null;
        }

    } catch (error) {
        console.error("Timer state loading failed:", error);

        timerState = {
            elapsedSeconds: 0,
            startedAt: null,
            currentSubject: "NRB",
            isRunning: false
        };

        try {
            localStorage.removeItem(TIMER_KEY);
        } catch (removeError) {
            console.warn("Unable to clear invalid timer state.");
        }
    }
}

function saveTimerState() {
    try {
        localStorage.setItem(
            TIMER_KEY,
            JSON.stringify(timerState)
        );

        return true;

    } catch (error) {
        console.error("Timer state saving failed:", error);
        return false;
    }
}

function getTimerSeconds() {
    let seconds = timerState.elapsedSeconds;

    if (
        timerState.isRunning &&
        timerState.startedAt
    ) {
        seconds += Math.max(
            0,
            Math.floor(
                (Date.now() - timerState.startedAt) / 1000
            )
        );
    }

    return Math.max(0, Math.floor(seconds));
}

function formatTimer(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));

    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const remainingSeconds = safeSeconds % 60;

    return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(remainingSeconds).padStart(2, "0")
    ].join(":");
}

function updateTimerDisplay() {
    if (!timerDisplay) return;

    timerDisplay.textContent =
        formatTimer(getTimerSeconds());
}

function updateTimerButtons() {
    if (startTimerBtn) {
        startTimerBtn.disabled = timerState.isRunning;
    }

    if (pauseTimerBtn) {
        pauseTimerBtn.disabled = !timerState.isRunning;
    }

    if (stopTimerBtn) {
        stopTimerBtn.disabled = getTimerSeconds() === 0;
    }

    if (timerSubject) {
        timerSubject.disabled =
            timerState.isRunning ||
            timerState.elapsedSeconds > 0;
    }
}

function updateTimerStatus() {
    if (!timerStatus) return;

    if (timerState.isRunning) {
        timerStatus.textContent = "● Studying in progress";

    } else if (timerState.elapsedSeconds > 0) {
        timerStatus.textContent =
            "Paused — press Start to continue";

    } else {
        timerStatus.textContent = "Ready to focus";
    }

    runDashboardAnimation("updateTimerAnimation");
}

function saveStudySegment(seconds) {
    if (seconds < 1) {
        return true;
    }

    const now = new Date();

    const session = {
        id: createId(),
        date: formatLocalDate(now),
        subject: timerState.currentSubject,
        hours: Number((seconds / 3600).toFixed(6)),
        createdAt: now.toISOString()
    };

    dashboardData.studySessions.push(session);

    if (!saveData()) {
        dashboardData.studySessions.pop();
        return false;
    }

    return true;
}

function startStudyTimer() {
    if (timerState.isRunning) return;

    const previousState = { ...timerState };

    if (timerState.elapsedSeconds === 0) {
        timerState.currentSubject =
            timerSubject?.value || "NRB";
    }

    timerState.startedAt = Date.now();
    timerState.isRunning = true;

    if (!saveTimerState()) {
        timerState = previousState;

        alert("Unable to save timer state. Please try again.");
        return;
    }

    updateTimerStatus();
    updateTimerButtons();
    updateTimerDisplay();

    if (timerInterval) {
        clearInterval(timerInterval);
    }

    timerInterval = setInterval(() => {
        updateTimerDisplay();
        saveTimerState();
    }, 1000);
}

function pauseStudyTimer() {
    if (!timerState.isRunning) return;

    const segmentSeconds = Math.max(
        0,
        Math.floor(
            (Date.now() - timerState.startedAt) / 1000
        )
    );

    if (!saveStudySegment(segmentSeconds)) {
        alert(
            "The study session could not be saved. The timer is still running."
        );

        return;
    }

    timerState.elapsedSeconds += segmentSeconds;
    timerState.startedAt = null;
    timerState.isRunning = false;

    if (!saveTimerState()) {
        console.error(
            "Paused timer state could not be persisted."
        );

        saveTimerState();
    }

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    updateTimerDisplay();
    updateTimerStatus();
    updateTimerButtons();

    renderPerformanceChart();
    updateDashboard();
}

function stopStudyTimer() {
    if (
        !timerState.isRunning &&
        timerState.elapsedSeconds === 0
    ) {
        return;
    }

    if (timerState.isRunning) {
        const segmentSeconds = Math.max(
            0,
            Math.floor(
                (Date.now() - timerState.startedAt) / 1000
            )
        );

        if (!saveStudySegment(segmentSeconds)) {
            alert(
                "The final study time could not be saved. The timer is still running."
            );

            return;
        }
    }

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    timerState = {
        elapsedSeconds: 0,
        startedAt: null,
        currentSubject: "NRB",
        isRunning: false
    };

    try {
        localStorage.removeItem(TIMER_KEY);
    } catch (error) {
        console.error("Unable to clear timer storage:", error);
        saveTimerState();
    }

    if (timerSubject) {
        timerSubject.value = "NRB";
        timerSubject.disabled = false;
    }

    updateTimerDisplay();
    updateTimerStatus();
    updateTimerButtons();

    renderPerformanceChart();
    updateDashboard();
}

function initializeTimer() {
    loadTimerState();

    if (timerSubject) {
        timerSubject.value = timerState.currentSubject;
    }

    if (timerState.isRunning) {
        timerInterval = setInterval(() => {
            updateTimerDisplay();
            saveTimerState();
        }, 1000);
    }

    updateTimerDisplay();
    updateTimerStatus();
    updateTimerButtons();
}

if (startTimerBtn) {
    startTimerBtn.addEventListener(
        "click",
        startStudyTimer
    );
}

if (pauseTimerBtn) {
    pauseTimerBtn.addEventListener(
        "click",
        pauseStudyTimer
    );
}

if (stopTimerBtn) {
    stopTimerBtn.addEventListener(
        "click",
        stopStudyTimer
    );
}

initializeTimer();


/* =========================================================
   17. PERFORMANCE GRAPH
========================================================= */

let performanceChart = null;

function getPerformanceData(period) {
    const labels = [];
    const values = [];

    const today = new Date();

    if (period === "week") {
        const dates = getWeekDates(today);

        dates.forEach(date => {
            const key = formatLocalDate(date);

            labels.push(
                DAYS[date.getDay()].slice(0, 3)
            );

            values.push(getHoursForDate(key));
        });

    } else {
        const year = today.getFullYear();
        const month = today.getMonth();

        const daysInMonth = new Date(
            year,
            month + 1,
            0
        ).getDate();

        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const key = formatLocalDate(date);

            labels.push(i);
            values.push(getHoursForDate(key));
        }
    }

    return {
        labels,
        values
    };
}

function renderPerformanceChart() {
    const canvas = $("performanceChart");
    const periodElement = $("performancePeriod");

    if (!canvas || !periodElement) {
        return;
    }

    const period = periodElement.value || "week";
    const data = getPerformanceData(period);

    const total = data.values.reduce(
        (a, b) => a + b,
        0
    );

    if ($("graphTotal")) {
        $("graphTotal").textContent =
            `${total.toFixed(1)} hrs`;
    }

    if (typeof Chart === "undefined") {
        console.warn("Chart.js is not available.");
        return;
    }

    const context = canvas.getContext("2d");

    if (!context) return;

    if (performanceChart) {
        performanceChart.destroy();
        performanceChart = null;
    }

    try {
        performanceChart = new Chart(context, {
            type: "line",

            data: {
                labels: data.labels,

                datasets: [{
                    label: "Study Hours",
                    data: data.values,

                    borderColor: "#5479ed",

                    backgroundColor:
                        "rgba(84, 121, 237, 0.12)",

                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,

                    pointRadius: 4,
                    pointBackgroundColor: "#5479ed",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                animation: {
                    duration: 1000,
                    easing: "easeOutQuart"
                },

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
                            label: context =>
                                `${context.parsed.y.toFixed(2)} study hours`
                        }
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,

                        ticks: {
                            precision: 1,
                            color: "#8993a4"
                        },

                        grid: {
                            color: "#edf0f5",
                            borderDash: [4, 5]
                        }
                    },

                    x: {
                        ticks: {
                            color: "#8993a4",

                            maxTicksLimit:
                                period === "month" ? 10 : 7
                        },

                        grid: {
                            display: false
                        }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Unable to render performance chart:", error);
    }
}

if ($("performancePeriod")) {
    $("performancePeriod").addEventListener(
        "change",
        renderPerformanceChart
    );
}


/* =========================================================
   18. DASHBOARD SUMMARY
========================================================= */

function updateDashboard() {
    const nrb = getCompletedCount("nrb");
    const nayab = getCompletedCount("nayab");

    const totalChapters = nrb + nayab;

    const allChapters =
        NRB_CHAPTERS.length +
        NAYAB_CHAPTERS.length;

    const totalTasks =
        dashboardData.activities.length * 7;

    const completedTasks =
        dashboardData.activities.reduce(
            (total, activity) => {
                return (
                    total +
                    activity.days.filter(Boolean).length
                );
            },
            0
        );

    const efficiency = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    if ($("totalChapters")) {
        $("totalChapters").textContent =
            `${totalChapters}/${allChapters}`;
    }

    if ($("completedTasks")) {
        $("completedTasks").textContent =
            completedTasks;
    }

    if ($("efficiency")) {
        $("efficiency").textContent =
            `${efficiency}%`;
    }

    if ($("totalEfficiency")) {
        $("totalEfficiency").textContent =
            `${efficiency}%`;
    }

    renderStudyStats();
}


/* =========================================================
   19. THREE-DOT DROPDOWN
========================================================= */

if (moreBtn && dropdown) {
    moreBtn.addEventListener("click", event => {
        event.stopPropagation();
        dropdown.classList.toggle("show");
    });

    document.addEventListener("click", event => {
        if (!event.target.closest(".more-wrapper")) {
            dropdown.classList.remove("show");
        }
    });
}


/* =========================================================
   20. RESET DASHBOARD
========================================================= */

function performDashboardReset() {
    const preservedName = dashboardData.studentName;
    const preservedImage = dashboardData.profileImage;

    const previousData = dashboardData;

    dashboardData = createDefaultData();

    dashboardData.studentName = preservedName;
    dashboardData.profileImage = preservedImage;

    if (!saveData()) {
        dashboardData = previousData;
        return false;
    }

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    timerState = {
        elapsedSeconds: 0,
        startedAt: null,
        currentSubject: "NRB",
        isRunning: false
    };

    try {
        localStorage.removeItem(TIMER_KEY);
    } catch (error) {
        console.error("Unable to clear timer storage:", error);
    }

    return true;
}


/* =========================================================
   21. RESET MODAL
========================================================= */

const resetModal = $("resetModal");
const closeResetModal = $("closeResetModal");
const cancelResetBtn = $("cancelResetBtn");
const confirmResetBtn = $("confirmResetBtn");
const resetDashboardBtn = $("resetDashboardBtn");

function openResetModal() {
    if (!resetModal) {
        const confirmed = confirm(
            "Are you sure? This will erase your saved study records, routine progress and chapter progress."
        );

        if (confirmed && performDashboardReset()) {
            location.reload();
        }

        return;
    }

    resetModal.classList.add("show");
    dropdown?.classList.remove("show");
}

function closeResetModalWindow() {
    resetModal?.classList.remove("show");
}

if (resetDashboardBtn) {
    resetDashboardBtn.addEventListener(
        "click",
        openResetModal
    );
}

if (closeResetModal) {
    closeResetModal.addEventListener(
        "click",
        closeResetModalWindow
    );
}

if (cancelResetBtn) {
    cancelResetBtn.addEventListener(
        "click",
        closeResetModalWindow
    );
}

if (resetModal) {
    resetModal.addEventListener("click", event => {
        if (event.target === resetModal) {
            closeResetModalWindow();
        }
    });
}

if (confirmResetBtn) {
    confirmResetBtn.addEventListener("click", () => {
        if (!performDashboardReset()) return;

        location.reload();
    });
}


/* =========================================================
   22. FUTURE NAVIGATION PLACEHOLDERS
========================================================= */

document.querySelectorAll(".future-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
    });
});


/* =========================================================
   23. KEYBOARD SHORTCUTS
========================================================= */

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    activityModal?.classList.remove("show");
    resetModal?.classList.remove("show");
    dropdown?.classList.remove("show");
});


/* =========================================================
   24. INITIALIZE DASHBOARD
========================================================= */

function initializeDashboard() {
    renderProfile();

    renderSyllabus();

    renderRoutine();

    renderPerformanceChart();

    updateDashboard();

    updateTimerDisplay();
    updateTimerStatus();
    updateTimerButtons();

    runDashboardAnimation("initialize");
}

initializeDashboard();


/* =========================================================
   25. EXPOSE SAFE DASHBOARD DATA
========================================================= */

window.LoksewaDashboard = {
    getData() {
        return JSON.parse(
            JSON.stringify(dashboardData)
        );
    },

    getNRBChapters() {
        return [...NRB_CHAPTERS];
    },

    getNayabChapters() {
        return [...NAYAB_CHAPTERS];
    },

    getTotalStudyHours,

    getWeeklyHours,

    getHoursForDate,

    getCompletedCount,

    renderSyllabus,

    renderRoutine,

    renderPerformanceChart,

    updateDashboard
};


/* =========================================================
   26. SETTINGS, PROFILE, HELP & ABOUT
========================================================= */


/* =========================================================
   A. SETTINGS STORAGE
========================================================= */

const DEFAULT_SETTINGS = {
    theme: "light",
    accentColor: "#5479ed",
    fontSize: "medium",
    animations: "on",
    dailyGoal: 8,
    defaultSubject: "NRB",
    notifications: false
};

function loadSettings() {
    try {
        const saved = localStorage.getItem(SETTINGS_KEY);

        if (!saved) return { ...DEFAULT_SETTINGS };

        const parsed = JSON.parse(saved);

        if (!parsed || typeof parsed !== "object") {
            return { ...DEFAULT_SETTINGS };
        }

        const settings = {
            ...DEFAULT_SETTINGS,
            ...parsed
        };

        // Validate stored settings
        if (!["light", "dark"].includes(settings.theme)) {
            settings.theme = DEFAULT_SETTINGS.theme;
        }

        if (!/^#[0-9a-fA-F]{6}$/.test(settings.accentColor)) {
            settings.accentColor = DEFAULT_SETTINGS.accentColor;
        }

        if (!["small", "medium", "large"].includes(settings.fontSize)) {
            settings.fontSize = DEFAULT_SETTINGS.fontSize;
        }

        if (!["on", "off"].includes(settings.animations)) {
            settings.animations = DEFAULT_SETTINGS.animations;
        }

        settings.dailyGoal = Number(settings.dailyGoal);

        if (
            !Number.isFinite(settings.dailyGoal) ||
            settings.dailyGoal < 1 ||
            settings.dailyGoal > 24
        ) {
            settings.dailyGoal = DEFAULT_SETTINGS.dailyGoal;
        }

        if (!["NRB", "Nayab Subba"].includes(settings.defaultSubject)) {
            settings.defaultSubject = DEFAULT_SETTINGS.defaultSubject;
        }

        settings.notifications = Boolean(settings.notifications);

        return settings;

    } catch (error) {
        console.error("Settings loading failed:", error);
        return { ...DEFAULT_SETTINGS };
    }
}

let appSettings = loadSettings();

function saveSettingsData() {
    try {
        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(appSettings)
        );

        return true;

    } catch (error) {
        console.error("Settings saving failed:", error);
        alert("Unable to save settings.");
        return false;
    }
}


/* =========================================================
   B. APPLY SETTINGS
========================================================= */

function applySettings() {

    // Theme
    document.body.classList.toggle(
        "dark-theme",
        appSettings.theme === "dark"
    );

    document.documentElement.setAttribute(
        "data-theme",
        appSettings.theme
    );

    // Accent color
    document.documentElement.style.setProperty(
        "--primary",
        appSettings.accentColor
    );

    // Font size
    document.body.classList.remove(
        "font-small",
        "font-medium",
        "font-large"
    );

    document.body.classList.add(
        `font-${appSettings.fontSize}`
    );

    // Animations
    document.body.classList.toggle(
        "reduce-motion",
        appSettings.animations === "off"
    );

    // Default subject
    if (
        timerSubject &&
        !timerState.isRunning &&
        timerState.elapsedSeconds === 0
    ) {
        timerSubject.value = appSettings.defaultSubject;
        timerState.currentSubject = appSettings.defaultSubject;
        saveTimerState();
    }

    syncSettingsForm();
}

function syncSettingsForm() {
    const fields = {
        themeSetting: appSettings.theme,
        accentColorSetting: appSettings.accentColor,
        fontSizeSetting: appSettings.fontSize,
        animationsSetting: appSettings.animations,
        dailyGoalSetting: appSettings.dailyGoal,
        defaultSubjectSetting: appSettings.defaultSubject
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = $(id);

        if (element) {
            element.value = value;
        }
    });

    const notifications = $("notificationsSetting");

    if (notifications) {
        notifications.checked = Boolean(
            appSettings.notifications
        );
    }
}


/* =========================================================
   C. SETTINGS MODAL
========================================================= */

const settingsModal = $("settingsModal");

function openSettingsModal() {
    if (!settingsModal) {
        console.error("Settings modal (#settingsModal) was not found.");
        return;
    }

    syncSettingsForm();

    settingsModal.classList.add("show");
    dropdown?.classList.remove("show");
}

function closeSettingsModal() {
    settingsModal?.classList.remove("show");
}


/* SETTINGS BUTTON — THREE-DOT DROPDOWN SUPPORT */

const settingsButtons = new Set(
    document.querySelectorAll(
        ".settings-btn, #openSettingsBtn, [data-open-modal='settings']"
    )
);

// Detect Settings item inside the three-dot dropdown
if (dropdown) {
    dropdown.querySelectorAll("a, button").forEach(element => {
        const label = element.textContent.trim().toLowerCase();

        if (label === "settings") {
            settingsButtons.add(element);
        }
    });
}

// Also support a menu item with a different label
document.querySelectorAll("a, button").forEach(element => {
    const label = element.textContent.trim().toLowerCase();

    if (
        label === "settings" &&
        !settingsButtons.has(element)
    ) {
        settingsButtons.add(element);
    }
});

// Attach Settings click functionality
settingsButtons.forEach(button => {
    button.addEventListener("click", event => {
        event.preventDefault();
        openSettingsModal();
    });
});


/* SAVE SETTINGS */

if ($("saveSettingsBtn")) {

    $("saveSettingsBtn").addEventListener("click", () => {

        const theme = $("themeSetting")?.value || "light";

        const accent = $("accentColorSetting")?.value || "#5479ed";

        const fontSize = $("fontSizeSetting")?.value || "medium";

        const animations = $("animationsSetting")?.value || "on";

        const dailyGoal = Number(
            $("dailyGoalSetting")?.value || 8
        );

        const defaultSubject =
            $("defaultSubjectSetting")?.value || "NRB";

        const notifications = Boolean(
            $("notificationsSetting")?.checked
        );

        if (!["light", "dark"].includes(theme)) {
            alert("Invalid theme selection.");
            return;
        }

        if (!/^#[0-9a-fA-F]{6}$/.test(accent)) {
            alert("Please select a valid accent color.");
            return;
        }

        if (!["small", "medium", "large"].includes(fontSize)) {
            alert("Invalid font size.");
            return;
        }

        if (!["on", "off"].includes(animations)) {
            alert("Invalid animation setting.");
            return;
        }

        if (
            !Number.isFinite(dailyGoal) ||
            dailyGoal < 1 ||
            dailyGoal > 24
        ) {
            alert("Daily goal must be between 1 and 24 hours.");
            return;
        }

        if (!["NRB", "Nayab Subba"].includes(defaultSubject)) {
            alert("Invalid default subject.");
            return;
        }

        const previousSettings = { ...appSettings };

        appSettings = {
            theme,
            accentColor: accent,
            fontSize,
            animations,
            dailyGoal,
            defaultSubject,
            notifications
        };

        if (!saveSettingsData()) {
            appSettings = previousSettings;
            return;
        }

        applySettings();

        closeSettingsModal();

        alert("Settings saved successfully.");
    });
}


/* =========================================================
   D. SETTINGS MODAL CLOSE
========================================================= */

if (settingsModal) {

    settingsModal.querySelectorAll(".close-modal").forEach(button => {
        button.addEventListener("click", closeSettingsModal);
    });

    settingsModal.addEventListener("click", event => {
        if (event.target === settingsModal) {
            closeSettingsModal();
        }
    });
}


/* =========================================================
   E. MY PROFILE
========================================================= */

const profileModal = $("profileModal");

function openProfileModal() {

    if (!profileModal) return;

    if ($("profileNameInput")) {
        $("profileNameInput").value =
            dashboardData.studentName || "";
    }

    if ($("profileEmailInput")) {
        $("profileEmailInput").value =
            dashboardData.studentEmail || "";
    }

    if ($("profileExamInput")) {
        $("profileExamInput").value =
            dashboardData.examTarget || "NRB";
    }

    if ($("profileGoalInput")) {
        $("profileGoalInput").value =
            dashboardData.personalGoal || "";
    }

    const preview = $("profileModalPreview");

    if (preview) {
        if (dashboardData.profileImage) {
            preview.src = dashboardData.profileImage;
            preview.style.display = "block";
        } else {
            preview.removeAttribute("src");
            preview.style.display = "none";
        }
    }

    profileModal.classList.add("show");

    dropdown?.classList.remove("show");
}

function closeProfileModal() {
    profileModal?.classList.remove("show");
}

// Open profile modal from profile-related controls
document.querySelectorAll(
    '[data-open-modal="profile"], #openProfileBtn, .open-profile-btn'
).forEach(button => {
    button.addEventListener("click", openProfileModal);
});

// Also support menu items named My Profile
document.querySelectorAll("a, button").forEach(element => {

    const label = element.textContent.trim().toLowerCase();

    if (
        label === "my profile" ||
        label === "profile"
    ) {
        element.addEventListener("click", event => {

            if (
                element.tagName === "A" &&
                element.getAttribute("href") &&
                element.getAttribute("href") !== "#"
            ) {
                return;
            }

            event.preventDefault();

            openProfileModal();
        });
    }
});


/* =========================================================
   F. PROFILE PHOTO UPLOAD
========================================================= */

const profileModalInput = $("profileModalInput");

if (profileModalInput) {

    profileModalInput.addEventListener("change", event => {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            profileModalInput.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Image must be smaller than 2 MB.");
            profileModalInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {

            const preview = $("profileModalPreview");

            if (preview) {
                preview.src = reader.result;
                preview.style.display = "block";
            }

            profileModalInput.dataset.image = reader.result;
        };

        reader.onerror = () => {
            alert("Unable to read the image.");
        };

        reader.readAsDataURL(file);
    });
}


/* =========================================================
   G. PROFILE FORM SAVE
========================================================= */

const profileForm = $("profileForm");

if (profileForm) {

    profileForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = $("profileNameInput")?.value.trim();

        const email = $("profileEmailInput")?.value.trim();

        const exam = $("profileExamInput")?.value;

        const goal = $("profileGoalInput")?.value.trim();

        if (!name) {
            alert("Please enter your name.");
            return;
        }

        if (
            email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            alert("Please enter a valid email address.");
            return;
        }

        const previousData = { ...dashboardData };

        dashboardData.studentName = name;
        dashboardData.studentEmail = email;
        dashboardData.examTarget = exam;
        dashboardData.personalGoal = goal;

        const uploadedImage =
            profileModalInput?.dataset.image;

        if (uploadedImage) {
            dashboardData.profileImage = uploadedImage;
        }

        if (!saveData()) {
            dashboardData = previousData;
            return;
        }

        if (profileModalInput) {
            delete profileModalInput.dataset.image;
            profileModalInput.value = "";
        }

        renderProfile();
        updateDateTime();

        closeProfileModal();

        alert("Profile updated successfully.");
    });
}

if (profileModal) {

    profileModal.querySelectorAll(".close-modal").forEach(button => {
        button.addEventListener("click", closeProfileModal);
    });

    profileModal.addEventListener("click", event => {
        if (event.target === profileModal) {
            closeProfileModal();
        }
    });
}


/* =========================================================
   H. HELP & SUPPORT
========================================================= */

const helpModal = $("helpModal");

function openHelpModal() {

    if (!helpModal) return;

    helpModal.classList.add("show");

    dropdown?.classList.remove("show");
}

function closeHelpModal() {
    helpModal?.classList.remove("show");
}

// Open Help modal
document.querySelectorAll(
    '[data-open-modal="help"], #openHelpBtn, .open-help-btn'
).forEach(button => {
    button.addEventListener("click", openHelpModal);
});

document.querySelectorAll("a, button").forEach(element => {

    const label = element.textContent.trim().toLowerCase();

    if (
        label === "help" ||
        label === "help & support" ||
        label === "support"
    ) {
        element.addEventListener("click", event => {

            if (
                element.tagName === "A" &&
                element.getAttribute("href") &&
                element.getAttribute("href") !== "#"
            ) {
                return;
            }

            event.preventDefault();

            openHelpModal();
        });
    }
});

if (helpModal) {

    helpModal.querySelectorAll(".close-modal").forEach(button => {
        button.addEventListener("click", closeHelpModal);
    });

    helpModal.addEventListener("click", event => {
        if (event.target === helpModal) {
            closeHelpModal();
        }
    });
}


/* =========================================================
   I. FAQ ACCORDION
========================================================= */

document.querySelectorAll(".help-faq").forEach(faq => {

    const topics = faq.querySelectorAll(".help-topic");

    topics.forEach(topic => {

        topic.style.cursor = "pointer";

        topic.addEventListener("click", () => {

            const answer = topic.nextElementSibling;

            if (!answer) return;

            const isOpen =
                answer.classList.contains("faq-open");

            // Close other answers
            faq.querySelectorAll(".faq-answer").forEach(item => {
                item.classList.remove("faq-open");
                item.style.display = "none";
            });

            if (!isOpen) {
                answer.classList.add("faq-open");
                answer.style.display = "block";
            }
        });
    });
});


/* =========================================================
   J. AI ASSISTANT PREVIEW
========================================================= */

const aiAssistantModal = $("aiAssistantModal");

function openAiAssistant() {

    if (!aiAssistantModal) return;

    aiAssistantModal.classList.add("show");

    closeHelpModal();
}

function closeAiAssistant() {
    aiAssistantModal?.classList.remove("show");
}

if ($("openAiAssistantBtn")) {
    $("openAiAssistantBtn").addEventListener(
        "click",
        openAiAssistant
    );
}

if (aiAssistantModal) {

    aiAssistantModal.querySelectorAll(".close-modal").forEach(button => {
        button.addEventListener("click", closeAiAssistant);
    });

    aiAssistantModal.addEventListener("click", event => {
        if (event.target === aiAssistantModal) {
            closeAiAssistant();
        }
    });
}


/* =========================================================
   K. ABOUT MODAL
========================================================= */

const aboutModal = $("aboutModal");

function openAboutModal() {

    if (!aboutModal) return;

    aboutModal.classList.add("show");

    dropdown?.classList.remove("show");
}

function closeAboutModal() {
    aboutModal?.classList.remove("show");
}

// Open About modal
document.querySelectorAll(
    '[data-open-modal="about"], #openAboutBtn, .open-about-btn'
).forEach(button => {
    button.addEventListener("click", openAboutModal);
});

document.querySelectorAll("a, button").forEach(element => {

    const label = element.textContent.trim().toLowerCase();

    if (label === "about" || label === "about us") {

        element.addEventListener("click", event => {

            if (
                element.tagName === "A" &&
                element.getAttribute("href") &&
                element.getAttribute("href") !== "#"
            ) {
                return;
            }

            event.preventDefault();

            openAboutModal();
        });
    }
});

if (aboutModal) {

    aboutModal.querySelectorAll(".close-modal").forEach(button => {
        button.addEventListener("click", closeAboutModal);
    });

    aboutModal.addEventListener("click", event => {
        if (event.target === aboutModal) {
            closeAboutModal();
        }
    });
}


/* =========================================================
   L. DATA EXPORT
========================================================= */

const exportDataBtn = $("exportDataBtn");

if (exportDataBtn) {

    exportDataBtn.addEventListener("click", () => {

        const exportObject = {
            application: "LokSewa Tayari",
            version: "1.0",
            exportedAt: new Date().toISOString(),

            dashboardData,
            settings: appSettings,
            timerState
        };

        const blob = new Blob(
            [JSON.stringify(exportObject, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `loksewa-tayari-backup-${formatLocalDate(new Date())}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);
    });
}


/* =========================================================
   M. DATA IMPORT
========================================================= */

const importDataBtn = $("importDataBtn");
const importDataInput = $("importDataInput");

if (importDataBtn && importDataInput) {

    importDataBtn.addEventListener("click", () => {
        importDataInput.click();
    });

    importDataInput.addEventListener("change", event => {

        const file = event.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {

            try {

                const imported = JSON.parse(reader.result);

                if (
                    !imported ||
                    typeof imported !== "object" ||
                    !imported.dashboardData
                ) {
                    throw new Error("Invalid backup file.");
                }

                const incoming = imported.dashboardData;

                if (
                    !Array.isArray(incoming.nrb) ||
                    !Array.isArray(incoming.nayab) ||
                    !Array.isArray(incoming.activities) ||
                    !Array.isArray(incoming.studySessions)
                ) {
                    throw new Error("Backup data is incomplete.");
                }

                if (
                    incoming.nrb.length !== NRB_CHAPTERS.length ||
                    incoming.nayab.length !== NAYAB_CHAPTERS.length
                ) {
                    throw new Error("Backup syllabus version does not match.");
                }

                const confirmed = confirm(
                    "Importing this backup will replace your current dashboard records. Continue?"
                );

                if (!confirmed) return;

                const previousData = dashboardData;
                const previousSettings = appSettings;

                dashboardData = incoming;

                appSettings = {
                    ...DEFAULT_SETTINGS,
                    ...(imported.settings || {})
                };

                if (!saveData() || !saveSettingsData()) {

                    dashboardData = previousData;
                    appSettings = previousSettings;

                    alert("Import failed. Existing data has been restored.");
                    return;
                }

                alert("Backup imported successfully. The dashboard will reload.");

                location.reload();

            } catch (error) {

                console.error("Import error:", error);

                alert(
                    "Unable to import this file. Please select a valid LokSewa Tayari backup."
                );
            }
        };

        reader.onerror = () => {
            alert("Unable to read the selected backup file.");
        };

        reader.readAsText(file);

        importDataInput.value = "";
    });
}


/* =========================================================
   N. DAILY GOAL DISPLAY
========================================================= */

function getDailyGoal() {
    return Number(appSettings.dailyGoal) || 8;
}


/* =========================================================
   O. GLOBAL MODAL CLOSE
========================================================= */

document.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    [
        settingsModal,
        profileModal,
        helpModal,
        aboutModal,
        aiAssistantModal
    ].forEach(modal => {
        modal?.classList.remove("show");
    });
});


/* =========================================================
   P. INITIALIZE NEW FEATURES
========================================================= */

function initializeAppFeatures() {

    appSettings = loadSettings();

    applySettings();

    syncSettingsForm();

    console.log("LokSewa Tayari app features initialized.");
}

initializeAppFeatures();


/* =========================================================
   END OF SETTINGS / PROFILE / HELP / ABOUT INTEGRATION
========================================================= */


/* =========================================================
   END OF LOKSEWA TAYARI DASHBOARD SCRIPT
   Version 4.2
========================================================= */
