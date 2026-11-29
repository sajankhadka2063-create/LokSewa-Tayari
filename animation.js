
"use strict";

/* =========================================================
   LOKSEWA TAYARI — ADVANCED DASHBOARD ANIMATIONS
   File: animation.js
   Version: 2.0
   Optimized Initialization + Dynamic Animations
========================================================= */

(function () {

    /* =====================================================
       1. CONFIGURATION
    ===================================================== */

    const CONFIG = {
        revealThreshold: 0.12,
        revealRootMargin: "0px 0px -45px 0px",
        staggerDelay: 75,
        counterDuration: 850,
        rippleDuration: 650
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    let initialized = false;
    let dynamicObservers = [];
    let timerObserver = null;
    let scrollObserver = null;

    /* =====================================================
       2. INJECT ANIMATION STYLES
    ===================================================== */

    function injectStyles() {

        if ($("#dashboardAnimationStyles")) return;

        const style = document.createElement("style");

        style.id = "dashboardAnimationStyles";

        style.textContent = `

            html {
                scroll-behavior: smooth;
            }

            /* PAGE ENTRANCE */

            @keyframes dashboardPageEnter {
                from {
                    opacity: 0;
                    transform: translateY(12px);
                }

                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            body.dashboard-loaded .navbar {
                animation: dashboardPageEnter .65s ease both;
            }

            body.dashboard-loaded .container {
                animation: dashboardPageEnter .8s ease both;
            }

            /* WELCOME CARD */

            @keyframes welcomeEntrance {
                0% {
                    opacity: 0;
                    transform: translateY(25px) scale(.985);
                }

                70% {
                    opacity: 1;
                    transform: translateY(-3px) scale(1.005);
                }

                100% {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            .welcome-card.animate-on-load {
                animation: welcomeEntrance .85s cubic-bezier(.2,.7,.2,1) both;
            }

            .profile-avatar {
                transition:
                    transform .35s ease,
                    box-shadow .35s ease;
            }

            .profile-avatar:hover {
                transform: translateY(-5px) scale(1.035);
                box-shadow: 0 12px 28px rgba(0,0,0,.13);
            }

            .profile-avatar img {
                transition: transform .5s ease;
            }

            .profile-avatar:hover img {
                transform: scale(1.06);
            }

            /* STAT CARDS */

            .stat-card,
            .summary-card {
                transition:
                    transform .3s ease,
                    box-shadow .3s ease,
                    border-color .3s ease;
            }

            .stat-card:hover,
            .summary-card:hover {
                transform: translateY(-6px);
                box-shadow: 0 14px 30px rgba(35,55,90,.10);
            }

            .stat-icon,
            .summary-icon {
                transition: transform .4s cubic-bezier(.2,.7,.2,1);
            }

            .stat-card:hover .stat-icon,
            .summary-card:hover .summary-icon {
                transform: rotate(-8deg) scale(1.12);
            }

            @keyframes statCardEntrance {
                from {
                    opacity: 0;
                    transform: translateY(25px);
                }

                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .stat-card.animate-card {
                animation: statCardEntrance .65s ease both;
            }

            /* SCROLL REVEAL */

            .animate-section {
                opacity: 0;
                transform: translateY(35px);
                transition:
                    opacity .75s ease,
                    transform .75s cubic-bezier(.2,.7,.2,1);
            }

            .animate-section.revealed {
                opacity: 1;
                transform: translateY(0);
            }

            /* PANELS */

            .panel,
            .syllabus-card {
                transition:
                    box-shadow .3s ease,
                    transform .3s ease;
            }

            .syllabus-card:hover {
                transform: translateY(-3px);
                box-shadow: 0 12px 28px rgba(40,60,100,.09);
            }

            /* CHAPTER ITEMS */

            @keyframes chapterEntrance {
                from {
                    opacity: 0;
                    transform: translateX(-12px);
                }

                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }

            .chapter-item {
                animation: chapterEntrance .4s ease both;
                transition:
                    background .25s ease,
                    transform .25s ease;
            }

            .chapter-item:hover {
                transform: translateX(4px);
            }

            .chapter-dot {
                transition:
                    background .3s ease,
                    transform .3s ease;
            }

            .chapter-item:hover .chapter-dot {
                transform: scale(1.3);
            }

            @keyframes chapterComplete {
                0% {
                    transform: scale(1);
                }

                45% {
                    transform: scale(1.025);
                }

                100% {
                    transform: scale(1);
                }
            }

            .chapter-item.chapter-completed {
                animation: chapterComplete .45s ease;
            }

            /* CHARTS */

            .donut-chart,
            .graph-container {
                transition: transform .35s ease;
            }

            .syllabus-card:hover .donut-chart {
                transform: scale(1.025);
            }

            .chart-summary strong {
                transition: color .3s ease;
            }

            /* ROUTINE TABLE */

            @keyframes routineRowEntrance {
                from {
                    opacity: 0;
                    transform: translateX(-15px);
                }

                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }

            .routine-table tbody tr {
                animation: routineRowEntrance .4s ease both;
            }

            .routine-check {
                transition:
                    transform .2s ease,
                    background .25s ease,
                    box-shadow .25s ease;
            }

            .routine-check:hover {
                transform: scale(1.12);
            }

            .routine-check:active {
                transform: scale(.88);
            }

            .routine-check.checked {
                animation: routineCheck .35s ease;
            }

            @keyframes routineCheck {
                0% {
                    transform: scale(.8);
                }

                55% {
                    transform: scale(1.2);
                }

                100% {
                    transform: scale(1);
                }
            }

            /* BUTTONS */

            .add-routine-btn,
            .primary-btn,
            .pause-timer-btn,
            .stop-timer-btn {
                position: relative;
                overflow: hidden;
                transition:
                    transform .2s ease,
                    box-shadow .25s ease;
            }

            .add-routine-btn:hover,
            .primary-btn:hover,
            .pause-timer-btn:hover,
            .stop-timer-btn:hover {
                transform: translateY(-2px);
            }

            .add-routine-btn:active,
            .primary-btn:active,
            .pause-timer-btn:active,
            .stop-timer-btn:active {
                transform: scale(.97);
            }

            /* TIMER */

            @keyframes timerPulse {
                0% {
                    box-shadow: 0 0 0 0 rgba(84,121,237,.22);
                }

                70% {
                    box-shadow: 0 0 0 12px rgba(84,121,237,0);
                }

                100% {
                    box-shadow: 0 0 0 0 rgba(84,121,237,0);
                }
            }

            .timer-display.timer-running {
                animation: timerPulse 2s infinite;
            }

            .timer-status {
                transition:
                    opacity .25s ease,
                    transform .25s ease;
            }

            .timer-status.status-change {
                animation: statusChange .35s ease;
            }

            @keyframes statusChange {
                from {
                    opacity: .3;
                    transform: translateY(4px);
                }

                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            /* MODALS */

            @keyframes modalBackdrop {
                from {
                    opacity: 0;
                }

                to {
                    opacity: 1;
                }
            }

            @keyframes modalEntrance {
                from {
                    opacity: 0;
                    transform: translateY(25px) scale(.96);
                }

                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            .modal.show {
                animation: modalBackdrop .25s ease both;
            }

            .modal.show .modal-content {
                animation: modalEntrance .35s cubic-bezier(.2,.7,.2,1) both;
            }

            .modal-content {
                will-change: transform, opacity;
            }

            /* DROPDOWN */

            .dropdown {
                transform-origin: top right;
            }

            .dropdown.show {
                animation: dropdownEntrance .25s ease both;
            }

            @keyframes dropdownEntrance {
                from {
                    opacity: 0;
                    transform: translateY(-8px) scale(.96);
                }

                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            /* RIPPLE */

            .dashboard-ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255,255,255,.35);
                pointer-events: none;
                transform: scale(0);
                animation: rippleEffect .65s linear forwards;
            }

            @keyframes rippleEffect {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }

            /* COUNTER */

            .counter-updating {
                animation: counterUpdate .35s ease;
            }

            @keyframes counterUpdate {
                0% {
                    transform: scale(1);
                }

                50% {
                    transform: scale(1.09);
                }

                100% {
                    transform: scale(1);
                }
            }

            /* ACCESSIBILITY */

            @media (prefers-reduced-motion: reduce) {

                *,
                *::before,
                *::after {
                    scroll-behavior: auto !important;
                    animation-duration: .01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: .01ms !important;
                }

                .animate-section,
                .animation-ready {
                    opacity: 1 !important;
                    transform: none !important;
                }
            }

        `;

        document.head.appendChild(style);
    }

    /* =====================================================
       3. PAGE INITIALIZATION
    ===================================================== */

    function initializePage() {

        document.body.classList.add("dashboard-loaded");

        if (prefersReducedMotion) return;

        const welcome = $(".welcome-card");

        if (welcome) {
            welcome.classList.add("animate-on-load");
        }

    }

    /* =====================================================
       4. SCROLL REVEAL
    ===================================================== */

    function initializeScrollReveal() {

        const sections = $$(".animate-section");

        if (!sections.length) return;

        if (
            prefersReducedMotion ||
            !("IntersectionObserver" in window)
        ) {
            sections.forEach(section => {
                section.classList.add("revealed");
            });

            return;
        }

        if (scrollObserver) {
            scrollObserver.disconnect();
        }

        scrollObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("revealed");

                    scrollObserver.unobserve(entry.target);

                });

            },
            {
                threshold: CONFIG.revealThreshold,
                rootMargin: CONFIG.revealRootMargin
            }
        );

        sections.forEach(section => {
            if (!section.classList.contains("revealed")) {
                scrollObserver.observe(section);
            }
        });

    }

    /* =====================================================
       5. STAGGERED ANIMATIONS
    ===================================================== */

    function staggerElements(
        elements,
        delay = CONFIG.staggerDelay
    ) {

        if (prefersReducedMotion) return;

        elements.forEach((element, index) => {

            element.style.animationDelay =
                `${index * delay}ms`;

        });

    }

    function initializeStaggerAnimations() {

        staggerElements(
            $$(".quick-stats .stat-card"),
            100
        );

        staggerElements(
            $$(".bottom-summary .summary-card"),
            120
        );

        staggerElements(
            $$(".chapter-list .chapter-item"),
            45
        );

        staggerElements(
            $$(".routine-table tbody tr"),
            35
        );

    }

    /* =====================================================
       6. ROUTINE TABLE
    ===================================================== */

    function animateRoutine() {

        const rows = $$("#routineBody tr");

        staggerElements(rows, 35);

    }

    function initializeRoutineFeedback() {

        const routineBody = $("#routineBody");

        if (!routineBody || routineBody.dataset.animationBound) {
            return;
        }

        routineBody.dataset.animationBound = "true";

        routineBody.addEventListener("click", event => {

            const button = event.target.closest(".routine-check");

            if (!button) return;

            requestAnimationFrame(() => {

                if (!button.isConnected) return;

                button.classList.remove("checked");

                void button.offsetWidth;

                button.classList.add("checked");

            });

        });

    }

    /* =====================================================
       7. CHAPTER COMPLETION
    ===================================================== */

    function initializeChapterCompletion() {

        const lists = $$(".chapter-list");

        lists.forEach(list => {

            if (list.dataset.animationBound) return;

            list.dataset.animationBound = "true";

            list.addEventListener("click", event => {

                const item = event.target.closest(".chapter-item");

                if (!item) return;

                item.classList.remove("chapter-completed");

                requestAnimationFrame(() => {

                    if (!item.isConnected) return;

                    item.classList.add("chapter-completed");

                });

            });

        });

    }

    /* =====================================================
       8. TIMER ANIMATION
    ===================================================== */

    function updateTimerAnimation() {

        const display = $("#timerDisplay");
        const status = $("#timerStatus");

        if (!display) return;

        const statusText = status?.textContent
            ?.trim()
            .toLowerCase() || "";

        const running =
            statusText.includes("in progress") ||
            statusText.includes("running");

        display.classList.toggle(
            "timer-running",
            running
        );

    }

    function initializeTimerAnimation() {

        const controls = [
            $("#startTimerBtn"),
            $("#pauseTimerBtn"),
            $("#stopTimerBtn")
        ].filter(Boolean);

        controls.forEach(button => {

            if (button.dataset.animationBound) return;

            button.dataset.animationBound = "true";

            button.addEventListener("click", () => {

                window.setTimeout(updateTimerAnimation, 80);

                const status = $("#timerStatus");

                if (!status || prefersReducedMotion) return;

                status.classList.remove("status-change");

                requestAnimationFrame(() => {
                    status.classList.add("status-change");
                });

            });

        });

        updateTimerAnimation();

        const status = $("#timerStatus");

        if (
            status &&
            "MutationObserver" in window &&
            !timerObserver
        ) {

            timerObserver = new MutationObserver(() => {
                updateTimerAnimation();
            });

            timerObserver.observe(status, {
                childList: true,
                characterData: true,
                subtree: true
            });

        }

    }

    /* =====================================================
       9. MODAL ANIMATIONS
    ===================================================== */

    function initializeModalAnimations() {

        if (prefersReducedMotion) return;

        $$(".modal").forEach(modal => {

            if (modal.dataset.animationBound) return;

            modal.dataset.animationBound = "true";

            const observer = new MutationObserver(() => {

                if (!modal.classList.contains("show")) return;

                const content = $(".modal-content", modal);

                if (!content) return;

                content.style.animation = "none";

                void content.offsetWidth;

                content.style.animation = "";

            });

            observer.observe(modal, {
                attributes: true,
                attributeFilter: ["class"]
            });

            dynamicObservers.push(observer);

        });

    }

    /* =====================================================
       10. RIPPLE EFFECT
    ===================================================== */

    function createRipple(event) {

        if (prefersReducedMotion) return;

        const button = event.currentTarget;

        if (button.disabled) return;

        const rect = button.getBoundingClientRect();

        const ripple = document.createElement("span");

        ripple.className = "dashboard-ripple";

        const size = Math.max(
            rect.width,
            rect.height
        );

        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;

        ripple.style.left =
            `${event.clientX - rect.left - size / 2}px`;

        ripple.style.top =
            `${event.clientY - rect.top - size / 2}px`;

        button.appendChild(ripple);

        ripple.addEventListener("animationend", () => {
            ripple.remove();
        }, { once: true });

        window.setTimeout(() => {
            ripple.remove();
        }, CONFIG.rippleDuration + 100);

    }

    function initializeRippleEffects() {

        const selectors = [
            ".primary-btn",
            ".add-routine-btn",
            ".settings-btn",
            ".today-button",
            ".add-task-button"
        ];

        const buttons = $$(selectors.join(","));

        buttons.forEach(button => {

            if (button.dataset.rippleInitialized) return;

            button.dataset.rippleInitialized = "true";

            if (getComputedStyle(button).position === "static") {
                button.style.position = "relative";
            }

            button.style.overflow = "hidden";

            button.addEventListener("click", createRipple);

        });

    }

    /* =====================================================
       11. COUNTER ANIMATION
    ===================================================== */

    function animateCounter(
        element,
        targetValue,
        suffix = ""
    ) {

        if (!element) return;

        const target = Number(targetValue);

        if (!Number.isFinite(target)) return;

        if (prefersReducedMotion) {
            element.textContent = `${target}${suffix}`;
            return;
        }

        const startTime = performance.now();

        const duration = CONFIG.counterDuration;

        const startValue = Number(
            element.textContent.replace(/[^\d.-]/g, "")
        ) || 0;

        function update(now) {

            const progress = Math.min(
                (now - startTime) / duration,
                1
            );

            const eased = 1 - Math.pow(1 - progress, 3);

            const value = Math.round(
                startValue + (target - startValue) * eased
            );

            element.textContent = `${value}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(update);
            }

        }

        requestAnimationFrame(update);

    }

    /* =====================================================
       12. ELEMENT ANIMATION
    ===================================================== */

    function animateElement(element, animationName) {

        if (!element || prefersReducedMotion) return;

        element.style.animation = "none";

        void element.offsetWidth;

        element.style.animation = animationName;

    }

    /* =====================================================
       13. DYNAMIC CONTENT OBSERVER
    ===================================================== */

    function initializeDynamicContentObserver() {

        const containers = [
            $("#nrbChapterList"),
            $("#nayabChapterList"),
            $("#routineBody")
        ].filter(Boolean);

        containers.forEach(container => {

            if (container.dataset.observerInitialized) return;

            container.dataset.observerInitialized = "true";

            const observer = new MutationObserver(() => {

                if (container.id === "routineBody") {

                    animateRoutine();

                    initializeRippleEffects();

                    return;

                }

                staggerElements(
                    $$(".chapter-item", container),
                    45
                );

                initializeChapterCompletion();

                initializeRippleEffects();

            });

            observer.observe(container, {
                childList: true,
                subtree: true
            });

            dynamicObservers.push(observer);

        });

    }

    /* =====================================================
       14. KEYBOARD INTERACTION
    ===================================================== */

    function initializeKeyboardFeedback() {

        if (document.body.dataset.keyboardAnimationBound) {
            return;
        }

        document.body.dataset.keyboardAnimationBound = "true";

        document.addEventListener("keydown", event => {

            if (event.key !== "Escape") return;

            $$(".dropdown.show").forEach(dropdown => {
                dropdown.classList.remove("show");
            });

        });

    }

    /* =====================================================
       15. PUBLIC ANIMATION API
    ===================================================== */

    window.DashboardAnimations = {

        animateElement,

        animateCounter,

        animateRoutine,

        animateChapterCompletion: initializeChapterCompletion,

        updateTimerAnimation,

        initializeRippleEffects,

        staggerElements,

        reveal(element) {

            if (!element) return;

            element.classList.add("revealed");

        },

        pulse(element) {

            animateElement(
                element,
                "counterUpdate .35s ease"
            );

        },

        initialize() {

            if (initialized) return;

            initialized = true;

            initializePage();
            initializeScrollReveal();
            initializeStaggerAnimations();
            initializeRoutineFeedback();
            initializeChapterCompletion();
            initializeRippleEffects();
            initializeTimerAnimation();
            initializeModalAnimations();
            initializeDynamicContentObserver();
            initializeKeyboardFeedback();

        }

    };

    /* =====================================================
       16. START
    ===================================================== */

    function startAnimations() {

        injectStyles();

        window.DashboardAnimations.initialize();

    }

    injectStyles();

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            startAnimations,
            { once: true }
        );

    } else {

        startAnimations();

    }

})();
