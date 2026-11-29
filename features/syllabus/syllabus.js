
"use strict";

/* =========================================================
   LOKSEWA TAYARI — EXAM SYLLABUS SYSTEM
   Version: 2.0
   Features:
   - NRB Assistant Level 4
   - Nayab Subba
   - Paper navigation
   - Subject and topic management
   - Search and filters
   - Completion tracking
   - Revision and notes tracking
   - LocalStorage persistence
   - UI animations
========================================================= */


/* =========================================================
   1. CONFIGURATION
========================================================= */

const SYLLABUS_STORAGE_KEY = "loksewa_tayari_syllabus_v2";

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

const clamp = (value, min = 0, max = 100) =>
    Math.min(max, Math.max(min, Number(value) || 0));

const percentage = (completed, total) =>
    total ? Math.round((completed / total) * 100) : 0;

const today = () =>
    new Date().toISOString().slice(0, 10);


/* =========================================================
   2. EXAMINATION DATABASE
========================================================= */

/*
   NOTE:
   NRB subject structure follows the uploaded NRB syllabus.

   Nayab Subba:
   Paper I  = General Knowledge and General Mental Ability
   Paper II = Contemporary Studies and Public Service Management
   Paper III = Service-Group Related Subject

   Paper III content depends on the service group.
   The General Administration group is used as the default here.
*/

const SYLLABUS_DATABASE = {

    nrb: {
        name: "NRB Assistant Level 4",

        papers: [

            {
                id: "paper1",
                name: "Paper I",
                subtitle: "Banking, Accounting, Mathematics and IT",
                marks: 100,
                time: "2 Hours 30 Minutes",

                subjects: [

                    {
                        id: "banking",
                        name: "Banking (बैंकिङ्ग)",
                        topics: [
                            "Development and Structure of Nepal's Banking and Financial System",
                            "Organizational Structure of Nepal Rastra Bank",
                            "Functions, Duties and Powers of Nepal Rastra Bank",
                            "Functions, Duties and Powers of Banks and Financial Institutions",
                            "Deposit and Credit",
                            "Letter of Credit and Bank Guarantee",
                            "SWIFT, ABBS and Cheque Clearing",
                            "Remittance and Foreign Exchange",
                            "Financial Literacy and Financial Inclusion",
                            "Money Market and Capital Market"
                        ]
                    },

                    {
                        id: "accounting",
                        name: "Accounting (लेखा)",
                        topics: [
                            "Bookkeeping and Accounting Concepts",
                            "Journal Voucher and Bank Cash Book",
                            "Trial Balance",
                            "Reconciliation Statement",
                            "Profit and Loss Account",
                            "Balance Sheet",
                            "Financial Ratios",
                            "Internal Check, Internal Control and Internal Audit",
                            "Depreciation: Kinds and Methods",
                            "Government Accounting System",
                            "Nepal Accounting Standards (NAS)",
                            "Nepal Financial Reporting Standards (NFRS)",
                            "Inventory Management"
                        ]
                    },

                    {
                        id: "mathematics",
                        name: "Mathematics (गणित)",
                        topics: [
                            "Unitary Method",
                            "Time and Work",
                            "Simple Interest",
                            "Compound Interest",
                            "Profit and Loss",
                            "Discount and Commission",
                            "Area and Measurement",
                            "Mean, Median and Mode",
                            "Standard Deviation",
                            "Data Collection, Analysis and Recording",
                            "Price Index"
                        ]
                    },

                    {
                        id: "it",
                        name: "Information Technology (सूचना प्रविधि)",
                        topics: [
                            "Nepal Rastra Bank IT Guidelines and IT Code of Conduct",
                            "Office System",
                            "Computer Operating System: Windows",
                            "Computer Operating System: Linux",
                            "Computer Operating System: Unix",
                            "General Information of Database",
                            "IT Security",
                            "Internet, Intranet and Extranet",
                            "E-mail"
                        ]
                    }

                ]
            },


            {
                id: "paper2",
                name: "Paper II",
                subtitle: "Economics, Management and Laws",
                marks: 100,
                time: "2 Hours 30 Minutes",

                subjects: [

                    {
                        id: "economics",
                        name: "Economics (अर्थशास्त्र)",
                        topics: [
                            "Concept of Economics: Microeconomics and Macroeconomics",
                            "Facets of Nepalese Economy",
                            "Gross Domestic Product (GDP)",
                            "Gross National Product (GNP)",
                            "Human Development Index (HDI)",
                            "Per Capita Income",
                            "Investment",
                            "Consumption",
                            "Saving",
                            "Inflation",
                            "Public Debt",
                            "Foreign Trade",
                            "Remittance",
                            "Balance of Payment",
                            "Monetary Policy",
                            "Fiscal Policy",
                            "Government Budget",
                            "Economic Development and Planning",
                            "Financial Sector Reform",
                            "Role of International Financial Institutions"
                        ]
                    },

                    {
                        id: "management",
                        name: "Management (व्यवस्थापन)",
                        topics: [
                            "Concept and Principles of Management",
                            "Functions of Management",
                            "Leadership",
                            "Communication",
                            "Supervision, Monitoring and Control",
                            "Management Ethics",
                            "Human Resource Management: Concept and Functions",
                            "Performance Appraisal and Reward System",
                            "Motivation",
                            "Nepal Rastra Bank Employee Service Bylaws",
                            "Industrial Relations",
                            "Causes and Settlement of Disputes",
                            "Trade Union and Collective Bargaining",
                            "Office and Record Management",
                            "Filing and Indexing",
                            "Letter and Tippani/Memo Writing"
                        ]
                    },

                    {
                        id: "laws",
                        name: "Constitution and Banking Laws (संविधान तथा बैंकिङ्ग कानून)",
                        topics: [
                            "Constitution of Nepal, 2072: Part 1",
                            "Constitution of Nepal, 2072: Part 3",
                            "Constitution of Nepal, 2072: Part 4",
                            "Constitution of Nepal: Schedules",
                            "Nepal Rastra Bank Act, 2058",
                            "Banks and Financial Institutions Act, 2073",
                            "Banking Offence and Punishment Act, 2064",
                            "Asset (Money) Laundering Prevention Act, 2064",
                            "Company Act, 2063: Chapters 2, 3, 7 and 8",
                            "Foreign Exchange (Regulation) Act, 2019",
                            "Merger and Acquisition Bylaw, 2073"
                        ]
                    }

                ]
            }

        ]
    },


    nayab: {
        name: "Nayab Subba",

        papers: [

            {
                id: "paper1",
                name: "Paper I",
                subtitle: "General Knowledge and General Mental Ability",
                marks: 100,
                time: "45 Minutes",

                subjects: [

                    {
                        id: "general-knowledge",
                        name: "General Knowledge (सामान्य ज्ञान)",
                        topics: [
                            "Geographical Conditions of Nepal",
                            "Physical Features of Nepal",
                            "Climate and Natural Resources",
                            "History of Nepal",
                            "Social and Cultural Conditions of Nepal",
                            "Political and Administrative Development of Nepal",
                            "Constitution of Nepal",
                            "Governance System of Nepal",
                            "Economy of Nepal",
                            "Economic Development",
                            "Science and Technology",
                            "Environment and Biodiversity",
                            "International Relations",
                            "International Organizations",
                            "Contemporary National Affairs",
                            "Contemporary International Affairs"
                        ]
                    },

                    {
                        id: "mental-ability",
                        name: "General Mental Ability Test (सामान्य मानसिक क्षमता)",
                        topics: [
                            "Verbal Reasoning",
                            "Non-Verbal Reasoning",
                            "Numerical Reasoning",
                            "Logical Reasoning",
                            "Analytical Reasoning",
                            "Classification",
                            "Series Completion",
                            "Analogy",
                            "Coding and Decoding",
                            "Direction and Distance",
                            "Blood Relations",
                            "Ranking and Order",
                            "Percentage and Basic Arithmetic",
                            "Data Interpretation",
                            "Problem Solving"
                        ]
                    }

                ]
            },


            {
                id: "paper2",
                name: "Paper II",
                subtitle: "Contemporary Studies and Public Service Management",
                marks: 100,
                time: "2 Hours 30 Minutes",

                subjects: [

                    {
                        id: "geography",
                        name: "Geography of Nepal (नेपालको भूगोल)",
                        topics: [
                            "Geographical Conditions of Nepal: Types and Characteristics",
                            "Political Geography",
                            "Climate and Water Resources",
                            "Forest Resources: Status, Importance and Causes of Destruction",
                            "Forest Conservation Measures"
                        ]
                    },

                    {
                        id: "society",
                        name: "Social Conditions (सामाजिक अवस्था)",
                        topics: [
                            "Religion, Ethnicity, Languages and Culture",
                            "Population Management, Urbanization and Migration",
                            "Environmental Management and Biodiversity",
                            "Pollution, Climate Change and Sustainable Development",
                            "Poverty, Unemployment and Public Health",
                            "Food Security, Social Security and Energy Crisis",
                            "Information Technology, Social Media and Contemporary Activities"
                        ]
                    },

                    {
                        id: "economy",
                        name: "Economic Conditions (आर्थिक अवस्था)",
                        topics: [
                            "Agriculture and Industrial Development",
                            "Trade, Tourism and Employment",
                            "Infrastructure Development",
                            "Public, Private and Cooperative Sectors",
                            "Planned Development and Periodic Plans"
                        ]
                    },

                    {
                        id: "constitution",
                        name: "Constitution and Government (संविधान तथा शासन)",
                        topics: [
                            "Basic Features of the Constitution of Nepal",
                            "Fundamental Rights and Duties",
                            "Directive Principles, Policies and Obligations of the State",
                            "State Structure and Distribution of State Powers",
                            "Executive, Legislature and Judiciary",
                            "Federalism: Federal, Provincial and Local Governments",
                            "Duties of Citizens and Civil Society"
                        ]
                    }

                ]
            },


            {
                id: "paper3",
                name: "Paper III",
                subtitle: "Service-Group Related Subject — General Administration",
                marks: 100,
                time: "2 Hours 30 Minutes",

                subjects: [

                    {
                        id: "office",
                        name: "Office Operations and Management (कार्यालय सञ्चालन तथा व्यवस्थापन)",
                        topics: [
                            "Registration, Dispatch and Filing",
                            "Official Correspondence",
                            "Tippani Writing",
                            "Proposal and Report Writing",
                            "Public Relations Management",
                            "Service Recipient Complaint Management",
                            "Meeting Management and Minute Writing",
                            "Seminar, Workshop and Conference Management",
                            "Records Management",
                            "Monthly and Annual Progress Management",
                            "Inventory Accounting: Introduction and Importance",
                            "Demand Form, Purchase Order and Entry Report",
                            "Inventory Records and Management",
                            "Job Description and Delegation of Authority",
                            "Office Inspection and Monitoring",
                            "Administrative Work Settlement",
                            "Organizational Values and Norms"
                        ]
                    },

                    {
                        id: "public-administration",
                        name: "Public Administration (सार्वजनिक प्रशासन)",
                        topics: [
                            "Public Administration: Introduction, Objectives and Functions",
                            "Public Administration and Development Administration",
                            "Civil Service Appointment and Deputation",
                            "Transfer, Promotion, Leave and Conduct",
                            "Retirement and Departmental Punishment",
                            "Organization: Introduction, Objectives, Types and Basis",
                            "Organizational Structure and Management",
                            "Leadership and Decision Making",
                            "Coordination, Communication and Control",
                            "Supervision and Monitoring",
                            "Public Service Delivery",
                            "Good Governance and Accountability"
                        ]
                    },

                    {
                        id: "public-procurement",
                        name: "Public Procurement Management (सार्वजनिक खरिद व्यवस्थापन)",
                        topics: [
                            "Objectives and Principles of Public Procurement Management",
                            "Responsibilities and Procurement Methods",
                            "Procurement Agreement Implementation",
                            "Conduct-related Provisions in Procurement Management",
                            "Monitoring of Procurement Activities",
                            "Legal Provisions Relating to Public Procurement"
                        ]
                    },

                    {
                        id: "inventory",
                        name: "Inventory Management (जिन्सी व्यवस्थापन)",
                        topics: [
                            "Custody, Costing and Protection of Government Property",
                            "Implementation of Inventory Inspection Reports",
                            "Handover and Takeover Management",
                            "Auction, Disposal and Repair",
                            "Records of Goods Received through Foreign Assistance"
                        ]
                    },

                    {
                        id: "revenue",
                        name: "Revenue and Deposit Accounts (राजस्व तथा धरौटी श्रेस्ता)",
                        topics: [
                            "Consolidated Fund and Its Operation",
                            "Revenue Deposit and Revenue Accounting",
                            "Central Revenue Accounts",
                            "Revenue Management System"
                        ]
                    },

                    {
                        id: "administration-law",
                        name: "Administration and Financial Sector",
                        topics: [
                            "Organization and Structure of Revenue Administration",
                            "Revenue Leakage Control",
                            "Current Status and Need of Taxpayer Education",
                            "Scope, Importance and Structure of Internal Revenue",
                            "Customs Reform and Trade Facilitation",
                            "Public Enterprises in Nepal: Introduction and Management",
                            "Management and Regulation of Non-Banking Financial Institutions",
                            "Capital Market, Insurance and Cooperative Sector"
                        ]
                    }

                ]
            }

        ]
    }

};


/* =========================================================
   3. STATE MANAGEMENT
========================================================= */

let activeExam = "nrb";

let activePaper = {
    nrb: "paper1",
    nayab: "paper1"
};

let searchQuery = "";
let statusFilter = "all";
let priorityFilter = "all";

let syllabusState = {
    topics: {},
    notes: {}
};


function loadSyllabusState() {

    try {

        const saved = localStorage.getItem(SYLLABUS_STORAGE_KEY);

        if (!saved) return;

        const parsed = JSON.parse(saved);

        if (parsed && typeof parsed === "object") {

            syllabusState = {
                topics: parsed.topics || {},
                notes: parsed.notes || {}
            };

        }

    } catch (error) {

        console.error("Syllabus storage error:", error);

        syllabusState = {
            topics: {},
            notes: {}
        };

    }

}


function saveSyllabusState() {

    try {

        localStorage.setItem(
            SYLLABUS_STORAGE_KEY,
            JSON.stringify(syllabusState)
        );

    } catch (error) {

        console.error("Unable to save syllabus:", error);

        showToast(
            "Unable to save progress. Browser storage may be full.",
            "error"
        );

    }

}


loadSyllabusState();


/* =========================================================
   4. TOPIC DATA HELPERS
========================================================= */

function getTopicId(exam, paper, subject, topicIndex) {

    return `${exam}_${paper}_${subject}_${topicIndex}`;

}


function getTopicState(id) {

    return syllabusState.topics[id] || {

        status: "not-started",
        priority: "medium",
        revisions: 0,
        questions: 0,
        note: "",
        updatedAt: null

    };

}


function getAllTopics(exam = activeExam) {

    const result = [];

    const examData = SYLLABUS_DATABASE[exam];

    if (!examData) return result;

    examData.papers.forEach(paper => {

        paper.subjects.forEach(subject => {

            subject.topics.forEach((topic, index) => {

                const id = getTopicId(
                    exam,
                    paper.id,
                    subject.id,
                    index
                );

                result.push({

                    id,
                    exam,
                    paper: paper.id,
                    subject: subject.id,
                    subjectName: subject.name,
                    title: topic,
                    state: getTopicState(id)

                });

            });

        });

    });

    return result;

}


function getCurrentPaper() {

    return SYLLABUS_DATABASE[activeExam]
        .papers
        .find(paper => paper.id === activePaper[activeExam]);

}


function getCurrentPaperTopics() {

    const paper = getCurrentPaper();

    if (!paper) return [];

    const result = [];

    paper.subjects.forEach(subject => {

        subject.topics.forEach((topic, index) => {

            const id = getTopicId(
                activeExam,
                paper.id,
                subject.id,
                index
            );

            result.push({

                id,
                exam: activeExam,
                paper: paper.id,
                subject: subject.id,
                subjectName: subject.name,
                title: topic,
                state: getTopicState(id)

            });

        });

    });

    return result;

}


/* =========================================================
   5. ANIMATION SYSTEM
========================================================= */

const SyllabusAnimations = {

    initialize() {

        this.initializePageEntrance();

        this.initializeScrollReveal();

        this.initializeRipple();

    },


    initializePageEntrance() {

        const elements = [
            ".syllabus-welcome",
            ".exam-selection-section",
            ".syllabus-overview-section",
            ".paper-selection-section",
            ".syllabus-content-section",
            ".study-summary-section",
            ".syllabus-guidelines-section"
        ];

        elements.forEach((selector, index) => {

            const element = $(selector);

            if (!element) return;

            element.style.opacity = "0";
            element.style.transform = "translateY(18px)";

            setTimeout(() => {

                element.style.transition =
                    "opacity 0.55s ease, transform 0.55s ease";

                element.style.opacity = "1";
                element.style.transform = "translateY(0)";

            }, 80 + index * 90);

        });

    },


    initializeScrollReveal() {

        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                entry.target.classList.add("syllabus-revealed");

                observer.unobserve(entry.target);

            });

        }, {
            threshold: 0.12
        });

        $$(".syllabus-stat-card, .study-summary-card").forEach(element => {

            element.classList.add("syllabus-reveal");

            observer.observe(element);

        });

    },


    initializeRipple() {

        document.addEventListener("click", event => {

            const button = event.target.closest(
                "button, .exam-card, .paper-tab"
            );

            if (!button) return;

            if (button.disabled) return;

            const rect = button.getBoundingClientRect();

            const ripple = document.createElement("span");

            ripple.className = "syllabus-ripple";

            ripple.style.left = `${event.clientX - rect.left}px`;
            ripple.style.top = `${event.clientY - rect.top}px`;

            button.style.position = "relative";
            button.style.overflow = "hidden";

            button.appendChild(ripple);

            setTimeout(() => ripple.remove(), 650);

        });

    },


    animateProgress(element, value) {

        if (!element) return;

        element.style.width = `${clamp(value)}%`;

    },


    animateNumber(element, target) {

        if (!element) return;

        const end = Number(target) || 0;

        const duration = 450;
        const startTime = performance.now();

        const update = currentTime => {

            const progress = Math.min(
                (currentTime - startTime) / duration,
                1
            );

            const eased = 1 - Math.pow(1 - progress, 3);

            element.textContent = Math.round(end * eased);

            if (progress < 1) {

                requestAnimationFrame(update);

            }

        };

        requestAnimationFrame(update);

    },


    animateSubjectCards() {

        $$(".syllabus-subject-card").forEach((card, index) => {

            card.style.opacity = "0";
            card.style.transform = "translateY(12px)";

            setTimeout(() => {

                card.style.transition =
                    "opacity 0.35s ease, transform 0.35s ease";

                card.style.opacity = "1";
                card.style.transform = "translateY(0)";

            }, index * 55);

        });

    }

};


/* =========================================================
   6. TOAST NOTIFICATIONS
========================================================= */

function showToast(message, type = "success") {

    let container = $("#syllabusToastContainer");

    if (!container) {

        container = document.createElement("div");

        container.id = "syllabusToastContainer";

        container.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;

        document.body.appendChild(container);

    }

    const toast = document.createElement("div");

    toast.textContent = message;

    toast.style.cssText = `
        padding: 13px 18px;
        min-width: 220px;
        max-width: 340px;
        color: white;
        background: ${type === "error" ? "#dc4444" : "#168a5b"};
        border-radius: 10px;
        box-shadow: 0 8px 25px rgba(0,0,0,0.15);
        font-family: 'DM Sans', sans-serif;
        font-size: 12px;
        font-weight: 600;
        opacity: 0;
        transform: translateY(12px);
        transition: all 0.3s ease;
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {

        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";

    });

    setTimeout(() => {

        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";

        setTimeout(() => toast.remove(), 300);

    }, 2600);

}


/* =========================================================
   7. DATE AND YEAR
========================================================= */

function initializeDate() {

    const dateElement = $("#syllabusCurrentDate");

    if (dateElement) {

        dateElement.textContent = new Date().toLocaleDateString(
            "en-GB",
            {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }

    const yearElement = $("#syllabusYear");

    if (yearElement) {

        yearElement.textContent = new Date().getFullYear();

    }

}


/* =========================================================
   8. EXAM SELECTION
========================================================= */

function selectExam(exam) {

    if (!SYLLABUS_DATABASE[exam]) return;

    activeExam = exam;

    searchQuery = "";

    statusFilter = "all";

    priorityFilter = "all";

    const searchInput = $("#syllabusSearch");

    if (searchInput) searchInput.value = "";

    const statusSelect = $("#syllabusStatusFilter");

    if (statusSelect) statusSelect.value = "all";

    const prioritySelect = $("#syllabusPriorityFilter");

    if (prioritySelect) prioritySelect.value = "all";

    $$(".exam-card").forEach(card => {

        const selected = card.dataset.exam === exam;

        card.classList.toggle("active", selected);

        card.setAttribute(
            "aria-pressed",
            String(selected)
        );

    });

    const label = $("#overviewExamLabel");

    if (label) {

        label.textContent = SYLLABUS_DATABASE[exam].name;

    }

    renderPaperTabs();

    renderSyllabus();

    showToast(
        `${SYLLABUS_DATABASE[exam].name} selected`
    );

}


/* =========================================================
   9. PAPER NAVIGATION
========================================================= */

function renderPaperTabs() {

    const container = $("#paperTabs");

    if (!container) return;

    const papers = SYLLABUS_DATABASE[activeExam].papers;

    container.innerHTML = papers.map(paper => {

        const selected =
            activePaper[activeExam] === paper.id;

        return `

            <button
                type="button"
                class="paper-tab ${selected ? "active" : ""}"
                data-paper="${paper.id}"
                role="tab"
                aria-selected="${selected}"
            >

                <strong>${escapeHTML(paper.name)}</strong>

                <span>${escapeHTML(paper.subtitle)}</span>

            </button>

        `;

    }).join("");

    renderSyllabus();

}


function selectPaper(paperId) {

    const paper = SYLLABUS_DATABASE[activeExam]
        .papers
        .find(item => item.id === paperId);

    if (!paper) return;

    activePaper[activeExam] = paperId;

    renderPaperTabs();

}


/* =========================================================
   10. PAPER INFORMATION
========================================================= */

function renderPaperInformation() {

    const paper = getCurrentPaper();

    if (!paper) return;

    const name = $("#selectedPaperName");

    const description = $("#selectedPaperDescription");

    const marks = $("#selectedPaperMarks");

    const time = $("#selectedPaperTime");

    if (name) name.textContent = paper.name;

    if (description) description.textContent = paper.subtitle;

    if (marks) marks.textContent = paper.marks;

    if (time) time.textContent = paper.time;

}


/* =========================================================
   11. TOPIC STATISTICS
========================================================= */

function calculateStatistics(items) {

    const total = items.length;

    const completed = items.filter(item =>
        item.state.status === "completed"
    ).length;

    const inProgress = items.filter(item =>
        item.state.status === "in-progress"
    ).length;

    const notStarted = items.filter(item =>
        item.state.status === "not-started"
    ).length;

    const revisions = items.reduce(
        (sum, item) => sum + (Number(item.state.revisions) || 0),
        0
    );

    const questions = items.reduce(
        (sum, item) => sum + (Number(item.state.questions) || 0),
        0
    );

    const notes = items.filter(item =>
        String(item.state.note || "").trim().length > 0
    ).length;

    const highPriority = items.filter(item =>
        item.state.priority === "high"
    ).length;

    return {
        total,
        completed,
        inProgress,
        notStarted,
        revisions,
        questions,
        notes,
        highPriority,
        percentage: percentage(completed, total)
    };

}


function updateStatistics() {

    const items = getAllTopics(activeExam);

    const stats = calculateStatistics(items);

    const values = {

        totalSyllabusTopics: stats.total,

        completedSyllabusTopics: stats.completed,

        inProgressSyllabusTopics: stats.inProgress,

        remainingSyllabusTopics: stats.notStarted,

        totalSyllabusNotes: stats.notes,

        totalSyllabusRevisions: stats.revisions,

        totalSyllabusQuestions: stats.questions,

        highPriorityTopics: stats.highPriority

    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {

            SyllabusAnimations.animateNumber(element, value);

        }

    });

    const percentageElement = $("#overallSyllabusPercentage");

    if (percentageElement) {

        percentageElement.textContent = `${stats.percentage}%`;

    }

    const fill = $("#overallSyllabusProgressFill");

    SyllabusAnimations.animateProgress(
        fill,
        stats.percentage
    );

    const progress = $("#overallSyllabusProgress");

    if (progress) {

        progress.setAttribute(
            "aria-valuenow",
            stats.percentage
        );

    }

    const completedText = $("#overallCompletedText");

    if (completedText) {

        completedText.textContent =
            `${stats.completed} topics completed`;

    }

    const remainingText = $("#overallRemainingText");

    if (remainingText) {

        remainingText.textContent =
            `${stats.notStarted + stats.inProgress} topics remaining`;

    }

}


/* =========================================================
   12. PAPER PROGRESS
========================================================= */

function updatePaperProgress() {

    const items = getCurrentPaperTopics();

    const stats = calculateStatistics(items);

    const percentageElement = $("#paperProgressPercentage");

    if (percentageElement) {

        percentageElement.textContent = `${stats.percentage}%`;

    }

    SyllabusAnimations.animateProgress(
        $("#paperProgressFill"),
        stats.percentage
    );

    const progressBar = $("#paperProgressBar");

    if (progressBar) {

        progressBar.setAttribute(
            "aria-valuenow",
            stats.percentage
        );

    }

    const completedElement = $("#paperCompletedCount");

    if (completedElement) {

        completedElement.textContent =
            `${stats.completed} completed`;

    }

    const totalElement = $("#paperTotalCount");

    if (totalElement) {

        totalElement.textContent =
            `${stats.total} total topics`;

    }

}


/* =========================================================
   13. SUBJECT RENDERING
========================================================= */

function renderSubjects() {

    const container = $("#syllabusSubjectsList");

    const loading = $("#syllabusLoading");

    const empty = $("#syllabusEmptyState");

    if (!container) return;

    const paper = getCurrentPaper();

    if (!paper) return;

    const query = searchQuery.toLowerCase().trim();

    let totalVisible = 0;

    const subjectHTML = paper.subjects.map((subject, subjectIndex) => {

        const allTopics = subject.topics.map((topic, topicIndex) => {

            const id = getTopicId(
                activeExam,
                paper.id,
                subject.id,
                topicIndex
            );

            return {
                id,
                title: topic,
                state: getTopicState(id),
                index: topicIndex
            };

        });

        const filteredTopics = allTopics.filter(item => {

            const matchesSearch =
                !query ||
                subject.name.toLowerCase().includes(query) ||
                item.title.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "all" ||
                item.state.status === statusFilter;

            const matchesPriority =
                priorityFilter === "all" ||
                item.state.priority === priorityFilter;

            return matchesSearch &&
                matchesStatus &&
                matchesPriority;

        });

        if (!filteredTopics.length) return "";

        totalVisible += filteredTopics.length;

        const subjectCompleted = allTopics.filter(item =>
            item.state.status === "completed"
        ).length;

        const subjectPercentage = percentage(
            subjectCompleted,
            allTopics.length
        );

        return `

            <article
                class="syllabus-subject-card"
                data-subject="${escapeHTML(subject.id)}"
            >

                <div
                    class="syllabus-subject-header"
                    role="button"
                    tabindex="0"
                    aria-expanded="false"
                >

                    <div class="syllabus-subject-main">

                        <div class="subject-number">
                            ${String(subjectIndex + 1).padStart(2, "0")}
                        </div>

                        <div class="subject-details">

                            <h3>${escapeHTML(subject.name)}</h3>

                            <p>
                                ${allTopics.length} Topics
                                ·
                                ${subjectCompleted} Completed
                            </p>

                        </div>

                    </div>


                    <div class="syllabus-subject-meta">

                        <span class="subject-progress-text">
                            ${subjectPercentage}%
                        </span>

                        <span class="subject-topic-count">
                            ${filteredTopics.length} shown
                        </span>

                        <span class="subject-toggle-icon">⌄</span>

                    </div>

                </div>


                <div class="subject-progress-track">

                    <div
                        class="subject-progress-fill"
                        style="width:${subjectPercentage}%"
                    ></div>

                </div>


                <div class="syllabus-topic-list">

                    ${filteredTopics.map(item =>
                        renderTopic(item)
                    ).join("")}

                </div>

            </article>

        `;

    }).join("");

    container.innerHTML = subjectHTML;

    if (loading) loading.hidden = true;

    if (empty) empty.hidden = totalVisible > 0;

    SyllabusAnimations.animateSubjectCards();

}


/* =========================================================
   14. TOPIC HTML
========================================================= */

function renderTopic(item) {

    const state = item.state;

    const statusLabels = {

        "not-started": "Not Started",

        "in-progress": "In Progress",

        "completed": "Completed"

    };

    const priorityLabels = {

        high: "High",

        medium: "Medium",

        low: "Low"

    };

    return `

        <div
            class="syllabus-topic-item"
            data-topic-id="${escapeHTML(item.id)}"
        >

            <div class="topic-main">

                <span class="topic-number">
                    ${item.index + 1}.
                </span>

                <div class="topic-details">

                    <h4>${escapeHTML(item.title)}</h4>

                    <p>
                        ${Number(state.revisions) || 0} revisions
                        ·
                        ${Number(state.questions) || 0} questions practiced
                    </p>

                </div>

            </div>


            <div class="topic-actions">

                <span class="topic-priority priority-${state.priority}">
                    ${priorityLabels[state.priority] || "Medium"}
                </span>


                <select
                    class="topic-status-select status-${state.status}"
                    data-topic-status="${escapeHTML(item.id)}"
                    aria-label="Update topic status"
                >

                    ${Object.entries(statusLabels).map(([value, label]) => `

                        <option
                            value="${value}"
                            ${state.status === value ? "selected" : ""}
                        >
                            ${label}
                        </option>

                    `).join("")}

                </select>


                <button
                    type="button"
                    class="topic-action-btn"
                    data-topic-priority="${escapeHTML(item.id)}"
                    title="Change priority"
                >
                    ⭐
                </button>


                <button
                    type="button"
                    class="topic-action-btn"
                    data-topic-note="${escapeHTML(item.id)}"
                    title="Add or edit notes"
                >
                    📝
                </button>


                <button
                    type="button"
                    class="topic-action-btn"
                    data-topic-revision="${escapeHTML(item.id)}"
                    title="Record revision"
                >
                    🔄
                </button>


                <button
                    type="button"
                    class="topic-action-btn"
                    data-topic-question="${escapeHTML(item.id)}"
                    title="Record practice question"
                >
                    ✍️
                </button>

            </div>

        </div>

    `;

}


/* =========================================================
   15. UPDATE TOPIC STATUS
========================================================= */

function updateTopicStatus(id, status) {

    const validStatuses = [
        "not-started",
        "in-progress",
        "completed"
    ];

    if (!validStatuses.includes(status)) return;

    const current = getTopicState(id);

    syllabusState.topics[id] = {

        ...current,

        status,

        updatedAt: today()

    };

    saveSyllabusState();

    renderSyllabus();

    showToast(
        status === "completed"
            ? "Topic marked as completed."
            : status === "in-progress"
                ? "Topic moved to In Progress."
                : "Topic status reset."
    );

}


/* =========================================================
   16. UPDATE PRIORITY
========================================================= */

function updateTopicPriority(id) {

    const current = getTopicState(id);

    const priorities = [
        "low",
        "medium",
        "high"
    ];

    const currentIndex = priorities.indexOf(
        current.priority
    );

    const nextPriority = priorities[
        (currentIndex + 1) % priorities.length
    ];

    syllabusState.topics[id] = {

        ...current,

        priority: nextPriority,

        updatedAt: today()

    };

    saveSyllabusState();

    renderSyllabus();

    showToast(`Priority changed to ${nextPriority}.`);

}


/* =========================================================
   17. NOTES
========================================================= */

function editTopicNote(id) {

    const current = getTopicState(id);

    const note = window.prompt(
        "Write your study note for this topic:",
        current.note || ""
    );

    if (note === null) return;

    syllabusState.topics[id] = {

        ...current,

        note: note.trim(),

        updatedAt: today()

    };

    saveSyllabusState();

    renderSyllabus();

    showToast("Topic note saved.");

}


/* =========================================================
   18. REVISION TRACKING
========================================================= */

function recordRevision(id) {

    const current = getTopicState(id);

    if (current.status !== "completed") {

        showToast(
            "Complete this topic before recording revision.",
            "error"
        );

        return;

    }

    syllabusState.topics[id] = {

        ...current,

        revisions: (Number(current.revisions) || 0) + 1,

        updatedAt: today()

    };

    saveSyllabusState();

    renderSyllabus();

    showToast("Revision recorded successfully.");

}


/* =========================================================
   19. PRACTICE QUESTION TRACKING
========================================================= */

function recordQuestion(id) {

    const current = getTopicState(id);

    const input = window.prompt(
        "How many questions did you practice?",
        "1"
    );

    if (input === null) return;

    const count = Number(input);

    if (!Number.isInteger(count) || count < 1 || count > 1000) {

        showToast(
            "Enter a valid number between 1 and 1000.",
            "error"
        );

        return;

    }

    syllabusState.topics[id] = {

        ...current,

        questions: (Number(current.questions) || 0) + count,

        updatedAt: today()

    };

    saveSyllabusState();

    renderSyllabus();

    showToast(`${count} practice question(s) recorded.`);

}


/* =========================================================
   20. RENDER COMPLETE SYLLABUS
========================================================= */

function renderSyllabus() {

    renderPaperTabsWithoutRecursion();

    renderPaperInformation();

    renderSubjects();

    updateStatistics();

    updatePaperProgress();

}


function renderPaperTabsWithoutRecursion() {

    const container = $("#paperTabs");

    if (!container) return;

    const papers = SYLLABUS_DATABASE[activeExam].papers;

    container.innerHTML = papers.map(paper => {

        const selected =
            activePaper[activeExam] === paper.id;

        return `

            <button
                type="button"
                class="paper-tab ${selected ? "active" : ""}"
                data-paper="${paper.id}"
                role="tab"
                aria-selected="${selected}"
            >

                <strong>${escapeHTML(paper.name)}</strong>

                <span>${escapeHTML(paper.subtitle)}</span>

            </button>

        `;

    }).join("");

}


/* =========================================================
   21. SEARCH AND FILTERS
========================================================= */

function initializeFilters() {

    const search = $("#syllabusSearch");

    const status = $("#syllabusStatusFilter");

    const priority = $("#syllabusPriorityFilter");

    const clear = $("#clearSyllabusSearch");

    if (search) {

        search.addEventListener("input", () => {

            searchQuery = search.value;

            if (clear) {

                clear.hidden = !searchQuery;

            }

            renderSubjects();

        });

    }

    if (clear) {

        clear.addEventListener("click", () => {

            if (search) search.value = "";

            searchQuery = "";

            clear.hidden = true;

            renderSubjects();

        });

    }

    if (status) {

        status.addEventListener("change", () => {

            statusFilter = status.value;

            updateQuickFilters();

            renderSubjects();

        });

    }

    if (priority) {

        priority.addEventListener("change", () => {

            priorityFilter = priority.value;

            renderSubjects();

        });

    }

    $$(".quick-filter-btn").forEach(button => {

        button.addEventListener("click", () => {

            statusFilter = button.dataset.filter;

            if (status) {

                status.value = statusFilter;

            }

            updateQuickFilters();

            renderSubjects();

        });

    });

    const reset = $("#resetSyllabusFilters");

    if (reset) {

        reset.addEventListener("click", resetFilters);

    }

}


function updateQuickFilters() {

    $$(".quick-filter-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === statusFilter
        );

    });

}


function resetFilters() {

    searchQuery = "";

    statusFilter = "all";

    priorityFilter = "all";

    const search = $("#syllabusSearch");

    const status = $("#syllabusStatusFilter");

    const priority = $("#syllabusPriorityFilter");

    const clear = $("#clearSyllabusSearch");

    if (search) search.value = "";

    if (status) status.value = "all";

    if (priority) priority.value = "all";

    if (clear) clear.hidden = true;

    updateQuickFilters();

    renderSubjects();

}


/* =========================================================
   22. EVENT DELEGATION
========================================================= */

function initializeSyllabusEvents() {

    const examButtons = $$(".exam-card");

    examButtons.forEach(button => {

        button.addEventListener("click", () => {

            selectExam(button.dataset.exam);

        });

    });


    document.addEventListener("click", event => {

        const paperButton = event.target.closest("[data-paper]");

        if (paperButton) {

            selectPaper(paperButton.dataset.paper);

            return;

        }


        const subjectHeader = event.target.closest(
            ".syllabus-subject-header"
        );

        if (subjectHeader) {

            const card = subjectHeader.closest(
                ".syllabus-subject-card"
            );

            if (!card) return;

            const isOpen = card.classList.toggle("open");

            subjectHeader.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            return;

        }


        const priorityButton = event.target.closest(
            "[data-topic-priority]"
        );

        if (priorityButton) {

            updateTopicPriority(
                priorityButton.dataset.topicPriority
            );

            return;

        }


        const noteButton = event.target.closest(
            "[data-topic-note]"
        );

        if (noteButton) {

            editTopicNote(
                noteButton.dataset.topicNote
            );

            return;

        }


        const revisionButton = event.target.closest(
            "[data-topic-revision]"
        );

        if (revisionButton) {

            recordRevision(
                revisionButton.dataset.topicRevision
            );

            return;

        }


        const questionButton = event.target.closest(
            "[data-topic-question]"
        );

        if (questionButton) {

            recordQuestion(
                questionButton.dataset.topicQuestion
            );

        }

    });


    document.addEventListener("change", event => {

        const statusSelect = event.target.closest(
            "[data-topic-status]"
        );

        if (!statusSelect) return;

        updateTopicStatus(
            statusSelect.dataset.topicStatus,
            statusSelect.value
        );

    });


    document.addEventListener("keydown", event => {

        if (
            event.key !== "Enter" &&
            event.key !== " "
        ) return;

        const header = event.target.closest(
            ".syllabus-subject-header"
        );

        if (!header) return;

        event.preventDefault();

        header.click();

    });

}


/* =========================================================
   23. STORAGE EXPORT
========================================================= */

function exportSyllabusProgress() {

    const data = {

        application: "LokSewa Tayari",

        exportedAt: new Date().toISOString(),

        syllabusProgress: syllabusState

    };

    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        `loksewa-syllabus-progress-${today()}.json`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

    showToast("Syllabus progress exported.");

}


/* =========================================================
   24. INITIALIZATION
========================================================= */

function initializeSyllabus() {

    initializeDate();

    initializeFilters();

    initializeSyllabusEvents();

    SyllabusAnimations.initialize();

    selectExam("nrb");

    console.log(
        "LokSewa Tayari Syllabus System initialized."
    );

}


document.addEventListener(
    "DOMContentLoaded",
    initializeSyllabus
);


/* =========================================================
   25. PUBLIC FUNCTIONS
========================================================= */

window.LokSewaSyllabus = {

    selectExam,

    selectPaper,

    renderSyllabus,

    resetFilters,

    exportProgress: exportSyllabusProgress,

    getProgress() {

        return {

            nrb: calculateStatistics(
                getAllTopics("nrb")
            ),

            nayab: calculateStatistics(
                getAllTopics("nayab")
            )

        };

    }

};


/* =========================================================
   END OF SYLLABUS.JS
========================================================= */
