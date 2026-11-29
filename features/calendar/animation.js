
"use strict";

/* =====================================================
   LOKSEWA TAYARI — ADVANCED CALENDAR ANIMATION ENGINE
   File: animation.js
   Version: 2.0
===================================================== */

(function () {
    "use strict";

    /* ================================================
       1. CONFIGURATION
    ================================================ */

    const CONFIG = {
        dayDelay: 12,
        taskDelay: 65,
        eventDelay: 75,
        duration: 650,
        rippleDuration: 650,
        enableHover: true
    };

    const REDUCED_MOTION = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* ================================================
       2. INJECT ADVANCED ANIMATION STYLES
    ================================================ */

    const style = document.createElement("style");

    style.id = "loksewa-advanced-calendar-animations";

    style.textContent = `

        /* ==========================================
           KEYFRAMES
        ========================================== */

        @keyframes calendarPageReveal {
            0% {
                opacity: 0;
                transform: translateY(18px);
                filter: blur(4px);
            }

            100% {
                opacity: 1;
                transform: translateY(0);
                filter: blur(0);
            }
        }

        @keyframes calendarDayReveal {
            0% {
                opacity: 0;
                transform: translateY(20px) scale(.90);
            }

            65% {
                opacity: 1;
                transform: translateY(-3px) scale(1.025);
            }

            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @keyframes calendarSlideUp {
            from {
                opacity: 0;
                transform: translateY(24px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @keyframes calendarSlideLeft {
            from {
                opacity: 0;
                transform: translateX(24px);
            }

            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @keyframes calendarSlideRight {
            from {
                opacity: 0;
                transform: translateX(-24px);
            }

            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @keyframes calendarPop {
            0% {
                transform: scale(.75);
                opacity: .5;
            }

            60% {
                transform: scale(1.13);
                opacity: 1;
            }

            80% {
                transform: scale(.96);
            }

            100% {
                transform: scale(1);
            }
        }

        @keyframes calendarCounter {
            0% {
                transform: translateY(8px) scale(.8);
                opacity: .4;
            }

            60% {
                transform: translateY(-3px) scale(1.12);
                opacity: 1;
            }

            100% {
                transform: translateY(0) scale(1);
            }
        }

        @keyframes calendarPulse {
            0% {
                box-shadow: 0 0 0 0 rgba(84, 121, 237, .35);
            }

            70% {
                box-shadow: 0 0 0 9px rgba(84, 121, 237, 0);
            }

            100% {
                box-shadow: 0 0 0 0 rgba(84, 121, 237, 0);
            }
        }

        @keyframes calendarGlow {
            0%, 100% {
                box-shadow: 0 0 0 rgba(84, 121, 237, 0);
            }

            50% {
                box-shadow: 0 0 18px rgba(84, 121, 237, .22);
            }
        }

        @keyframes calendarSelected {
            0% {
                transform: scale(.92);
                opacity: .65;
            }

            60% {
                transform: scale(1.035);
                opacity: 1;
            }

            100% {
                transform: scale(1);
            }
        }

        @keyframes calendarCheck {
            0% {
                transform: scale(.8);
            }

            45% {
                transform: scale(1.2);
            }

            100% {
                transform: scale(1);
            }
        }

        @keyframes calendarRemove {
            0% {
                opacity: 1;
                transform: translateX(0) scale(1);
                max-height: 150px;
            }

            100% {
                opacity: 0;
                transform: translateX(35px) scale(.92);
                max-height: 0;
                margin-top: 0;
                margin-bottom: 0;
                padding-top: 0;
                padding-bottom: 0;
            }
        }

        @keyframes calendarRipple {
            from {
                transform: scale(0);
                opacity: .45;
            }

            to {
                transform: scale(4);
                opacity: 0;
            }
        }

        @keyframes calendarMonthIn {
            from {
                opacity: 0;
                transform: translateY(12px) scale(.98);
                filter: blur(3px);
            }

            to {
                opacity: 1;
                transform: translateY(0) scale(1);
                filter: blur(0);
            }
        }

        @keyframes calendarShine {
            0% {
                background-position: -200% 0;
            }

            100% {
                background-position: 200% 0;
            }
        }

        @keyframes calendarBell {
            0%, 100% {
                transform: rotate(0);
            }

            20%, 60% {
                transform: rotate(12deg);
            }

            40%, 80% {
                transform: rotate(-12deg);
            }
        }


        /* ==========================================
           PAGE ENTRANCE
        ========================================== */

        .calendar-main {
            animation: calendarPageReveal .75s cubic-bezier(.2,.7,.2,1) both;
        }

        .calendar-header {
            animation: calendarSlideUp .55s ease both;
        }

        .page-intro {
            animation: calendarSlideUp .65s ease both;
            animation-delay: .08s;
        }

        .calendar-summary .summary-card {
            animation: calendarSlideUp .6s ease both;
        }

        .calendar-summary .summary-card:nth-child(1) {
            animation-delay: .10s;
        }

        .calendar-summary .summary-card:nth-child(2) {
            animation-delay: .18s;
        }

        .calendar-summary .summary-card:nth-child(3) {
            animation-delay: .26s;
        }

        .calendar-summary .summary-card:nth-child(4) {
            animation-delay: .34s;
        }

        .calendar-layout {
            animation: calendarSlideUp .7s ease both;
            animation-delay: .18s;
        }

        .calendar-note {
            animation: calendarSlideUp .65s ease both;
            animation-delay: .3s;
        }


        /* ==========================================
           SUMMARY CARD INTERACTIONS
        ========================================== */

        .summary-card {
            transition:
                transform .3s ease,
                box-shadow .3s ease,
                border-color .3s ease;
            will-change: transform;
        }

        .summary-card:hover {
            transform: translateY(-6px);
            box-shadow: 0 14px 30px rgba(30, 50, 90, .10);
        }

        .summary-icon {
            transition: transform .35s ease;
        }

        .summary-card:hover .summary-icon {
            transform: rotate(-8deg) scale(1.12);
        }


        /* ==========================================
           CALENDAR DAY ANIMATIONS
        ========================================== */

        #calendarGrid .calendar-day {
            animation: calendarDayReveal .55s cubic-bezier(.2,.8,.2,1) both;

            transition:
                transform .25s ease,
                box-shadow .25s ease,
                background-color .25s ease,
                border-color .25s ease;

            transform-origin: center;
            position: relative;
            overflow: hidden;
        }

        #calendarGrid .calendar-day:hover {
            transform: translateY(-4px) scale(1.025);
            z-index: 3;
            box-shadow: 0 7px 18px rgba(35, 60, 110, .13);
        }

        #calendarGrid .calendar-day:active {
            transform: scale(.95);
        }

        #calendarGrid .calendar-day.today {
            animation:
                calendarDayReveal .55s ease both,
                calendarGlow 2.8s ease-in-out 1s infinite;
        }

        #calendarGrid .calendar-day.selected {
            animation:
                calendarSelected .45s ease both;
            z-index: 2;
        }

        #calendarGrid .day-english {
            transition:
                transform .25s ease,
                color .25s ease;
        }

        #calendarGrid .calendar-day:hover .day-english {
            transform: scale(1.15);
        }

        #calendarGrid .day-event {
            animation: calendarSlideUp .35s ease both;
        }


        /* ==========================================
           CALENDAR TOOLBAR
        ========================================== */

        .calendar-toolbar {
            transition: background-color .3s ease;
        }

        .month-information h2 {
            animation: calendarMonthIn .45s ease both;
        }

        .nav-month-btn {
            transition:
                transform .25s ease,
                box-shadow .25s ease,
                background-color .25s ease;
        }

        .nav-month-btn:hover {
            transform: translateY(-3px) scale(1.08);
            box-shadow: 0 6px 15px rgba(40, 65, 120, .15);
        }

        .nav-month-btn:active {
            transform: scale(.9);
        }

        .today-button,
        .add-task-button,
        .back-button {
            transition:
                transform .25s ease,
                box-shadow .25s ease,
                filter .25s ease;
        }

        .today-button:hover,
        .add-task-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 20px rgba(50, 80, 150, .18);
        }

        .today-button:active,
        .add-task-button:active {
            transform: scale(.97);
        }


        /* ==========================================
           SIDEBAR ANIMATIONS
        ========================================== */

        .date-sidebar .sidebar-card {
            animation: calendarSlideLeft .6s ease both;
        }

        .date-sidebar .sidebar-card:nth-child(1) {
            animation-delay: .10s;
        }

        .date-sidebar .sidebar-card:nth-child(2) {
            animation-delay: .18s;
        }

        .date-sidebar .sidebar-card:nth-child(3) {
            animation-delay: .26s;
        }

        .date-sidebar .sidebar-card:nth-child(4) {
            animation-delay: .34s;
        }

        .selected-date-display h2 {
            transition: transform .3s ease;
        }

        .selected-date-display:hover h2 {
            transform: scale(1.025);
        }


        /* ==========================================
           TASK ITEM ANIMATIONS
        ========================================== */

        #dailyTaskList .task-item {
            animation: calendarSlideUp .45s cubic-bezier(.2,.7,.2,1) both;

            transition:
                transform .25s ease,
                box-shadow .25s ease,
                opacity .25s ease;
        }

        #dailyTaskList .task-item:hover {
            transform: translateX(4px);
            box-shadow: 0 5px 15px rgba(35, 50, 90, .08);
        }

        #dailyTaskList .task-checkbox {
            cursor: pointer;
            accent-color: #5479ed;
            transition: transform .2s ease;
        }

        #dailyTaskList .task-checkbox:hover {
            transform: scale(1.18);
        }

        #dailyTaskList .task-checkbox:checked {
            animation: calendarCheck .35s ease;
        }

        #dailyTaskList .task-information {
            transition: opacity .25s ease;
        }

        #dailyTaskList .task-information.completed {
            opacity: .55;
        }

        #dailyTaskList .delete-task-btn {
            transition:
                transform .25s ease,
                background-color .25s ease;
        }

        #dailyTaskList .delete-task-btn:hover {
            transform: rotate(90deg) scale(1.15);
        }


        /* ==========================================
           UPCOMING EVENTS
        ========================================== */

        #upcomingEventsList .event-item {
            animation: calendarSlideUp .5s ease both;

            transition:
                transform .25s ease,
                box-shadow .25s ease;
        }

        #upcomingEventsList .event-item:hover {
            transform: translateX(5px);
            box-shadow: 0 5px 15px rgba(35, 50, 90, .08);
        }

        .events-card .heading-icon {
            display: inline-block;
            transform-origin: top center;
        }

        .events-card:hover .heading-icon {
            animation: calendarBell .65s ease;
        }


        /* ==========================================
           EMPTY STATE
        ========================================== */

        .empty-state {
            animation: calendarSlideUp .5s ease both;
        }

        .empty-icon {
            display: inline-block;
            animation: calendarPop .65s ease both;
        }


        /* ==========================================
           RIPPLE EFFECT
        ========================================== */

        .calendar-ripple-host {
            position: relative;
            overflow: hidden;
            isolation: isolate;
        }

        .calendar-ripple {
            position: absolute;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: rgba(84, 121, 237, .22);
            pointer-events: none;
            transform: scale(0);
            animation: calendarRipple .65s ease-out forwards;
            z-index: 0;
        }


        /* ==========================================
           FOCUS ACCESSIBILITY
        ========================================== */

        .calendar-day:focus-visible,
        .nav-month-btn:focus-visible,
        .today-button:focus-visible,
        .add-task-button:focus-visible,
        .delete-task-btn:focus-visible {
            outline: 3px solid rgba(84, 121, 237, .5);
            outline-offset: 3px;
        }


        /* ==========================================
           RESPONSIVE & REDUCED MOTION
        ========================================== */

        @media (hover: none) {
            .summary-card:hover,
            #calendarGrid .calendar-day:hover,
            #dailyTaskList .task-item:hover,
            #upcomingEventsList .event-item:hover {
                transform: none;
                box-shadow: none;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
                animation-duration: .01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: .01ms !important;
                scroll-behavior: auto !important;
            }
        }

    `;

    if (!document.getElementById(style.id)) {
        document.head.appendChild(style);
    }


    /* ================================================
       3. CORE ANIMATION FUNCTION
    ================================================ */

    function animate(element, className) {
        if (!element || REDUCED_MOTION) return;

        element.classList.remove(className);

        void element.offsetWidth;

        element.classList.add(className);
    }


    /* ================================================
       4. CALENDAR DAY ENTRANCE
    ================================================ */

    function animateCalendarDays() {
        if (REDUCED_MOTION) return;

        const days = document.querySelectorAll(
            "#calendarGrid .calendar-day"
        );

        days.forEach((day, index) => {
            day.style.animationDelay =
                `${Math.min(index * CONFIG.dayDelay, 350)}ms`;
        });
    }


    /* ================================================
       5. TASK ENTRANCE
    ================================================ */

    function animateTaskItems() {
        if (REDUCED_MOTION) return;

        const items = document.querySelectorAll(
            "#dailyTaskList .task-item"
        );

        items.forEach((item, index) => {
            item.style.animationDelay =
                `${Math.min(index * CONFIG.taskDelay, 350)}ms`;

            animate(item, "calendar-item-animate");
        });
    }


    /* ================================================
       6. UPCOMING EVENTS
    ================================================ */

    function animateUpcomingItems() {
        if (REDUCED_MOTION) return;

        const items = document.querySelectorAll(
            "#upcomingEventsList .event-item"
        );

        items.forEach((item, index) => {
            item.style.animationDelay =
                `${Math.min(index * CONFIG.eventDelay, 350)}ms`;
        });
    }


    /* ================================================
       7. COUNTER ANIMATION
    ================================================ */

    function animateCounters() {
        if (REDUCED_MOTION) return;

        const counters = [
            "totalTasks",
            "completedTasks",
            "upcomingEvents",
            "dailyTaskCount"
        ];

        counters.forEach(id => {
            const element = document.getElementById(id);

            if (!element) return;

            animate(element, "calendar-pop-animate");
        });
    }


    /* ================================================
       8. PANEL ANIMATION
    ================================================ */

    function animatePanel(element) {
        if (!element || REDUCED_MOTION) return;

        element.style.animation = "none";

        void element.offsetWidth;

        element.style.animation =
            "calendarPageReveal .45s cubic-bezier(.2,.7,.2,1) both";
    }


    /* ================================================
       9. RIPPLE EFFECT
    ================================================ */

    function createRipple(event) {
        if (REDUCED_MOTION) return;

        const target = event.currentTarget;

        if (!target || target.disabled) return;

        const rect = target.getBoundingClientRect();

        const ripple = document.createElement("span");

        ripple.className = "calendar-ripple";

        const size = Math.max(rect.width, rect.height);

        const x = event.clientX - rect.left - 11;
        const y = event.clientY - rect.top - 11;

        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;

        target.appendChild(ripple);

        window.setTimeout(() => {
            ripple.remove();
        }, CONFIG.rippleDuration);
    }


    /* ================================================
       10. RIPPLE INITIALIZATION
    ================================================ */

    function initializeRipples() {
        const selectors = [
            ".nav-month-btn",
            ".today-button",
            ".add-task-button"
        ];

        selectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(button => {
                if (button.dataset.rippleReady) return;

                button.dataset.rippleReady = "true";
                button.classList.add("calendar-ripple-host");

                button.addEventListener("click", createRipple);
            });
        });
    }


    /* ================================================
       11. TASK DELETE ANIMATION
    ================================================ */

    function removeWithAnimation(element, callback) {
        if (!element) {
            if (typeof callback === "function") callback();
            return;
        }

        if (REDUCED_MOTION) {
            if (typeof callback === "function") callback();
            return;
        }

        element.classList.add("calendar-remove-animate");

        window.setTimeout(() => {
            if (typeof callback === "function") callback();
        }, 220);
    }


    /* ================================================
       12. TASK COMPLETION FEEDBACK
    ================================================ */

    function animateTaskCompletion(checkbox) {
        if (!checkbox || REDUCED_MOTION) return;

        const item = checkbox.closest(".task-item");

        if (!item) return;

        animate(item, "calendar-pop-animate");
    }


    /* ================================================
       13. MONTH TRANSITION
    ================================================ */

    function animateMonthChange() {
        if (REDUCED_MOTION) return;

        const grid = document.getElementById("calendarGrid");
        const heading = document.getElementById("englishMonth");

        animatePanel(grid);
        animatePanel(heading);
    }


    /* ================================================
       14. INITIALIZE ALL ANIMATIONS
    ================================================ */

    function initialize() {
        initializeRipples();

        animateCalendarDays();

        animateTaskItems();

        animateUpcomingItems();

        animateCounters();
    }


    /* ================================================
       15. PUBLIC API
    ================================================ */

    window.CalendarAnimations = {
        animate,
        animateCalendarDays,
        animateTaskItems,
        animateUpcomingItems,
        animateCounters,
        animatePanel,
        animateMonthChange,
        animateTaskCompletion,
        removeWithAnimation,
        createRipple,
        initializeRipples,

        animateCalendar: animateCalendarDays,

        animateTasks: function () {
            animateTaskItems();
            animateUpcomingItems();
            animateCounters();
        },

        initialize
    };


    /* ================================================
       16. STARTUP
    ================================================ */

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }

})();
