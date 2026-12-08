/*
 * CyberLens — Learning Management System (LMS)
 * Khóa học, bài học, tiến độ, bookmark và chứng nhận nội bộ lưu bằng localStorage.
 */
(function () {
    "use strict";

    const TOOL = window.CyberLens;
    if (!TOOL) {
        return;
    }

    const LMS_KEY = TOOL.STORAGE_KEYS.lms;

    const PATHS = [
        {
            id: "beginner",
            label: "Beginner",
            icon: "bi-1-circle",
            description: "Start with how networks, accounts, and everyday security controls work.",
            courses: [
                {
                    id: "network-foundations",
                    title: "Network Foundations",
                    icon: "bi-globe2",
                    summary: "Understand packets, addresses, protocols, and the route data takes across a network.",
                    modules: [
                        {
                            title: "Packets and addresses",
                            description: "Follow a request from a browser to a server.",
                            lessons: [
                                {
                                    id: "lms-ip-packets",
                                    title: "How packets carry data",
                                    duration: "8 min",
                                    summary: "Split a message into packets and understand source and destination addresses.",
                                    content: [
                                        "Networks do not usually send a whole file as one giant block. Data is divided into packets, and each packet carries addressing information that helps it reach the right destination.",
                                        "A simplified IPv4 packet includes a source address, a destination address, a protocol, and a payload. Routers use the destination address to choose the next hop. Packets can arrive through different routes and be reassembled by the receiving system.",
                                        "Addresses identify locations, not people. Source addresses can also be spoofed in some situations, so a single address is not proof of who sent traffic."
                                    ],
                                    takeaways: [
                                        "Packets carry source and destination addresses.",
                                        "Routers forward packets toward a destination.",
                                        "An IP address alone does not prove identity."
                                    ],
                                    quiz: { topic: "networking", difficulty: "beginner" }
                                }
                            ]
                        },
                        {
                            title: "Ports and protocols",
                            description: "Connect service names to the ports they commonly use.",
                            lessons: [
                                {
                                    id: "lms-ports-protocols",
                                    title: "Ports and common services",
                                    duration: "7 min",
                                    summary: "Learn how ports separate services on the same host.",
                                    content: [
                                        "An IP address identifies a host, while a port number identifies a service process on that host. A web server can listen on port 443 while SSH listens on port 22.",
                                        "Common ports are conventions, not requirements. Administrators can move a service to another port, so a port number is a clue rather than proof of the service behind it.",
                                        "TCP provides ordered, reliable delivery. UDP is connectionless and often used when low latency matters, such as DNS or real-time media."
                                    ],
                                    takeaways: [
                                        "Ports separate services on one host.",
                                        "Common ports are conventions, not guarantees.",
                                        "TCP and UDP have different delivery behaviour."
                                    ],
                                    quiz: { topic: "networking", difficulty: "beginner" }
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "security-essentials",
                    title: "Security Essentials",
                    icon: "bi-shield-check",
                    summary: "Build a practical vocabulary for risk, phishing, authentication, and defence in depth.",
                    modules: [
                        {
                            title: "The security mindset",
                            description: "Use the CIA triad and threat thinking.",
                            lessons: [
                                {
                                    id: "lms-cia-triad",
                                    title: "Confidentiality, integrity, availability",
                                    duration: "8 min",
                                    summary: "Use the CIA triad to ask better security questions.",
                                    content: [
                                        "Confidentiality asks who should be able to read information. Integrity asks whether data can be changed without detection. Availability asks whether legitimate users can access the service when needed.",
                                        "A control can improve one goal and affect another. Strong encryption may protect confidentiality but make recovery harder if keys are lost. A backup plan may improve availability but creates another copy of sensitive data to protect.",
                                        "Security decisions are trade-offs. Start by identifying the asset, the possible harm, the people involved, and the least disruptive control that reduces risk."
                                    ],
                                    takeaways: [
                                        "The CIA triad covers confidentiality, integrity, and availability.",
                                        "Controls often involve trade-offs.",
                                        "Start with assets and harm before choosing a tool."
                                    ],
                                    quiz: { topic: "ethical-hacking", difficulty: "beginner" }
                                }
                            ]
                        },
                        {
                            title: "Everyday defence",
                            description: "Recognise phishing and strengthen accounts.",
                            lessons: [
                                {
                                    id: "lms-phishing-basics",
                                    title: "Recognising phishing",
                                    duration: "9 min",
                                    summary: "Check sender identity, links, urgency, and context before acting.",
                                    content: [
                                        "Phishing messages try to create urgency or trust so a person clicks before checking the request. A familiar logo is not proof of identity.",
                                        "Open the message in a safer way: inspect the actual sender domain, hover over links without clicking, and contact the organisation through a known channel. Never approve an unexpected MFA prompt.",
                                        "Reporting suspicious messages helps defenders block similar messages for other people. Do not forward malware attachments or enter credentials into the suspicious page."
                                    ],
                                    takeaways: [
                                        "Look at the real sender domain, not only the display name.",
                                        "Use a known contact channel to verify unusual requests.",
                                        "Report suspicious messages instead of interacting with them."
                                    ],
                                    quiz: { topic: "security-tools", difficulty: "beginner" }
                                }
                            ]
                        }
                    ]
                }
            ]
        },
        {
            id: "intermediate",
            label: "Intermediate",
            icon: "bi-2-circle",
            description: "Use Linux, logs, HTTP, and secure configuration to investigate and reduce risk.",
            courses: [
                {
                    id: "linux-security",
                    title: "Linux for Security",
                    icon: "bi-terminal",
                    summary: "Work confidently with permissions, processes, logs, and command-line evidence.",
                    modules: [
                        {
                            title: "Files and permissions",
                            description: "Understand how Linux controls access.",
                            lessons: [
                                {
                                    id: "lms-linux-files",
                                    title: "Filesystem permissions",
                                    duration: "10 min",
                                    summary: "Read symbolic permissions and choose least-privilege settings.",
                                    content: [
                                        "Linux permissions are divided into owner, group, and others. Each class can have read, write, and execute bits. The symbolic mode rwxr-x--- becomes 750 in octal.",
                                        "Ownership matters as much as the bits. A file may be writable only by its owner, but the service account that owns it may be more privileged than intended.",
                                        "Use least privilege: grant only what a task needs. Avoid broad recursive permission changes, and review setuid or world-writable files because they can increase risk when misused."
                                    ],
                                    takeaways: [
                                        "Permissions apply to owner, group, and others.",
                                        "Octal mode maps read=4, write=2, execute=1.",
                                        "Least privilege limits unnecessary access."
                                    ],
                                    quiz: { topic: "linux", difficulty: "intermediate" }
                                }
                            ]
                        },
                        {
                            title: "Logs and processes",
                            description: "Turn command output into useful evidence.",
                            lessons: [
                                {
                                    id: "lms-linux-logs",
                                    title: "Reading authentication logs",
                                    duration: "9 min",
                                    summary: "Look for patterns rather than one suspicious line.",
                                    content: [
                                        "Authentication logs record events such as successful logins, failed passwords, and service starts. A single failure can be a typo; repeated failures followed by a success deserve investigation.",
                                        "Use commands such as grep, sort, uniq, and less to filter local logs without guessing. Preserve the original files and note timestamps and time zones.",
                                        "Correlation matters. Compare the login time with the account owner's expected activity, source address, device, and later commands. Do not take action against an external address without appropriate authority."
                                    ],
                                    takeaways: [
                                        "Filter logs carefully and preserve originals.",
                                        "Look for patterns and successful logins after failures.",
                                        "Correlate events before drawing conclusions."
                                    ],
                                    quiz: { topic: "linux", difficulty: "intermediate" }
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "web-security",
                    title: "Web Application Security",
                    icon: "bi-window-stack",
                    summary: "Understand HTTP, sessions, input handling, and common web defences.",
                    modules: [
                        {
                            title: "Requests and sessions",
                            description: "Follow state across an HTTP conversation.",
                            lessons: [
                                {
                                    id: "lms-web-http",
                                    title: "HTTP and session cookies",
                                    duration: "10 min",
                                    summary: "See how browsers and servers keep a login session.",
                                    content: [
                                        "HTTP is stateless, so applications use cookies or tokens to associate later requests with an authenticated session. The session identifier is sensitive because anyone with it may be able to act as the user.",
                                        "Cookies should be marked Secure when sent over HTTPS, HttpOnly to block JavaScript access, and SameSite to reduce cross-site request risk. The exact policy depends on how the application works.",
                                        "Logging out should invalidate the server-side session, not just delete the cookie in the browser. Session lifetime and rotation matter after authentication or privilege changes."
                                    ],
                                    takeaways: [
                                        "HTTP itself does not remember a user.",
                                        "Session identifiers are sensitive credentials.",
                                        "Server-side invalidation matters when logging out."
                                    ],
                                    quiz: { topic: "ethical-hacking", difficulty: "intermediate" }
                                }
                            ]
                        },
                        {
                            title: "Input and output",
                            description: "Prevent injection with context-aware handling.",
                            lessons: [
                                {
                                    id: "lms-web-input",
                                    title: "Input validation and output encoding",
                                    duration: "11 min",
                                    summary: "Understand why validation alone is not enough.",
                                    content: [
                                        "Input validation rejects data that does not fit an expected format. Output encoding makes untrusted data safe for the place it is displayed, such as HTML, an attribute, a URL, or JavaScript.",
                                        "SQL injection is prevented primarily with parameterized queries, not string concatenation. Cross-site scripting is reduced with context-aware output encoding and a restrictive Content Security Policy.",
                                        "Use defence in depth: least-privilege database accounts, safe frameworks, security headers, logging, and tests. A single check at the browser is not a security boundary."
                                    ],
                                    takeaways: [
                                        "Validate input on the server.",
                                        "Encode output for its exact context.",
                                        "Use parameterized queries for database access."
                                    ],
                                    quiz: { topic: "security-tools", difficulty: "intermediate" }
                                }
                            ]
                        }
                    ]
                }
            ]
        },
        {
            id: "advanced",
            label: "Advanced",
            icon: "bi-3-circle",
            description: "Plan authorized assessments, handle evidence responsibly, and reason about cryptography.",
            courses: [
                {
                    id: "ethical-hacking-lab",
                    title: "Ethical Hacking Lab",
                    icon: "bi-crosshair",
                    summary: "Plan a legal assessment from scope and rules of engagement through reporting.",
                    modules: [
                        {
                            title: "Scope and method",
                            description: "Make permission and boundaries explicit.",
                            lessons: [
                                {
                                    id: "lms-scope",
                                    title: "Scope and rules of engagement",
                                    duration: "12 min",
                                    summary: "Define what is allowed, when, and by whom.",
                                    content: [
                                        "An authorized assessment begins with written scope: systems, domains, accounts, testing windows, prohibited techniques, contact points, and handling rules. A broad verbal request is not enough.",
                                        "Good methodology starts with low-impact discovery and moves toward intrusive tests only when the rules of engagement permit them. Keep a decision log and stop when evidence indicates a risk beyond the approved scope.",
                                        "Practice targets should be isolated labs you own or deliberately vulnerable platforms. Never scan or exploit third-party systems, public services, or shared networks without explicit permission."
                                    ],
                                    takeaways: [
                                        "Get permission and boundaries in writing.",
                                        "Use the least intrusive test that answers the question.",
                                        "Record decisions and stop outside scope."
                                    ],
                                    quiz: { topic: "ethical-hacking", difficulty: "advanced" }
                                }
                            ]
                        },
                        {
                            title: "Evidence and reporting",
                            description: "Communicate risk without exposing sensitive data.",
                            lessons: [
                                {
                                    id: "lms-reporting",
                                    title: "Turning findings into action",
                                    duration: "10 min",
                                    summary: "Write reproducible, proportionate findings.",
                                    content: [
                                        "A useful finding explains the affected asset, the observable evidence, the realistic impact, the reproduction steps, and a remediation recommendation. Redact credentials, personal data, and unrelated third-party details.",
                                        "Severity should reflect likelihood and business impact, not only the tool's label. A critical CVSS score on an unreachable test instance is different from an easily reached authentication weakness.",
                                        "After remediation, retest the original condition and confirm that the fix did not create a new problem. Store evidence only as long as the engagement requires."
                                    ],
                                    takeaways: [
                                        "Reports need clear evidence, impact, and remediation.",
                                        "Redact secrets and unrelated personal data.",
                                        "Retest after fixes."
                                    ],
                                    quiz: { topic: "ethical-hacking", difficulty: "advanced" }
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "applied-cryptography",
                    title: "Applied Cryptography",
                    icon: "bi-key",
                    summary: "Reason about encryption, authentication, TLS, and key management.",
                    modules: [
                        {
                            title: "Crypto models",
                            description: "Choose the right primitive for a goal.",
                            lessons: [
                                {
                                    id: "lms-crypto-models",
                                    title: "Symmetric and public-key cryptography",
                                    duration: "12 min",
                                    summary: "Separate encryption, hashing, and digital signatures.",
                                    content: [
                                        "Symmetric encryption uses one shared secret for encryption and decryption. It is efficient for bulk data. Public-key cryptography uses a key pair and supports key exchange or digital signatures.",
                                        "A hash is a one-way fingerprint used for integrity checks; it is not encryption. A password should be processed with a memory-hard password-hashing function and a unique salt, not a general-purpose fast hash.",
                                        "Authenticated encryption such as AES-GCM protects confidentiality and detects tampering. Never design a custom mode or reuse a nonce with the same key."
                                    ],
                                    takeaways: [
                                        "Use symmetric encryption for bulk data.",
                                        "Hashes are not encryption.",
                                        "Authenticated encryption detects tampering."
                                    ],
                                    quiz: { topic: "security-tools", difficulty: "advanced" }
                                }
                            ]
                        },
                        {
                            title: "TLS and keys",
                            description: "See what HTTPS actually protects.",
                            lessons: [
                                {
                                    id: "lms-tls-keys",
                                    title: "TLS and key management",
                                    duration: "11 min",
                                    summary: "Understand certificates, handshakes, and key lifecycle.",
                                    content: [
                                        "TLS combines asymmetric cryptography for authentication and key establishment with symmetric encryption for the session data. A certificate binds a public key to an identity and is validated through a trusted chain.",
                                        "HTTPS protects data in transit between a client and server. It does not automatically protect a compromised endpoint, a misconfigured application, or data after it reaches the server.",
                                        "Keys need a lifecycle: generation, storage, rotation, revocation, and destruction. Hardware or managed key stores reduce the chance of accidental exposure."
                                    ],
                                    takeaways: [
                                        "TLS protects data in transit.",
                                        "Certificates support identity verification.",
                                        "Key rotation and secure storage are essential."
                                    ],
                                    quiz: { topic: "security-tools", difficulty: "advanced" }
                                }
                            ]
                        }
                    ]
                }
            ]
        }
    ];

    const state = {
        completed: {},
        bookmarks: {},
        certificates: {},
        lastLesson: "",
        activePath: "all",
        bookmarkedOnly: false,
        search: "",
        selectedCourseId: ""
    };

    const elements = {
        playerName: document.getElementById("lms-player-name"),
        saveName: document.getElementById("lms-save-name"),
        continueButton: document.getElementById("lms-continue"),
        completedCount: document.getElementById("lms-completed-count"),
        totalLessons: document.getElementById("lms-total-lessons"),
        overallPercent: document.getElementById("lms-overall-percent"),
        bookmarkCount: document.getElementById("lms-bookmark-count"),
        certificateCount: document.getElementById("lms-certificate-count"),
        pathCount: document.getElementById("lms-path-count"),
        overallProgress: document.getElementById("lms-overall-progress"),
        overallBar: document.getElementById("lms-overall-bar"),
        progressText: document.getElementById("lms-progress-text"),
        pathTabs: Array.from(document.querySelectorAll("[data-path-filter]")),
        search: document.getElementById("lms-search"),
        bookmarkFilter: document.getElementById("lms-bookmark-filter"),
        courseGrid: document.getElementById("lms-course-grid"),
        courseEmpty: document.getElementById("lms-course-empty"),
        courseDetail: document.getElementById("lms-course-detail"),
        courseTitle: document.getElementById("lms-course-title"),
        courseSubtitle: document.getElementById("lms-course-subtitle"),
        courseBody: document.getElementById("lms-course-body"),
        backButton: document.getElementById("lms-back-to-catalog"),
        certificates: document.getElementById("lms-certificates"),
        certificateModal: document.getElementById("certificate-modal"),
        certificateBody: document.getElementById("certificate-body"),
        certificatePrint: document.getElementById("certificate-print")
    };

    function allCourses() {
        return PATHS.flatMap((path) => path.courses.map((course) => ({ ...course, path })));
    }

    function allLessons() {
        return allCourses().flatMap((course) => (
            course.modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, course })))
        ));
    }

    function lessonsForCourse(course) {
        return course.modules.flatMap((module) => module.lessons);
    }

    function courseProgress(course) {
        const lessons = lessonsForCourse(course);
        const completed = lessons.filter((lesson) => Boolean(state.completed[lesson.id])).length;
        return {
            completed,
            total: lessons.length,
            percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0
        };
    }

    function pathLessons(path) {
        return path.courses.flatMap((course) => lessonsForCourse(course));
    }

    function pathProgress(path) {
        const lessons = pathLessons(path);
        const completed = lessons.filter((lesson) => Boolean(state.completed[lesson.id])).length;
        return {
            completed,
            total: lessons.length,
            percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
            complete: lessons.length > 0 && completed === lessons.length
        };
    }

    function loadState() {
        const saved = TOOL.readStorage(LMS_KEY, {});
        if (!saved || typeof saved !== "object") {
            return;
        }
        if (saved.completed && typeof saved.completed === "object") {
            const validLessons = new Set(allLessons().map((lesson) => lesson.id));
            Object.entries(saved.completed).forEach(([id, value]) => {
                if (validLessons.has(id)) {
                    state.completed[id] = String(value || new Date().toISOString());
                }
            });
        }
        if (saved.bookmarks && typeof saved.bookmarks === "object") {
            const validLessons = new Set(allLessons().map((lesson) => lesson.id));
            Object.keys(saved.bookmarks).forEach((id) => {
                if (validLessons.has(id) && saved.bookmarks[id]) {
                    state.bookmarks[id] = true;
                }
            });
        }
        if (saved.certificates && typeof saved.certificates === "object") {
            Object.entries(saved.certificates).forEach(([pathId, value]) => {
                if (PATHS.some((path) => path.id === pathId)) {
                    state.certificates[pathId] = String(value);
                }
            });
        }
        if (typeof saved.lastLesson === "string") {
            state.lastLesson = saved.lastLesson;
        }
    }

    function saveState() {
        TOOL.writeStorage(LMS_KEY, {
            completed: state.completed,
            bookmarks: state.bookmarks,
            certificates: state.certificates,
            lastLesson: state.lastLesson,
            updatedAt: new Date().toISOString()
        });
    }

    function issueCertificates() {
        let changed = false;
        PATHS.forEach((path) => {
            const progress = pathProgress(path);
            if (progress.complete && !state.certificates[path.id]) {
                state.certificates[path.id] = new Date().toISOString();
                changed = true;
            }
            if (!progress.complete && state.certificates[path.id]) {
                delete state.certificates[path.id];
                changed = true;
            }
        });
        if (changed) {
            saveState();
        }
    }

    function renderStats() {
        const lessons = allLessons();
        const completed = lessons.filter((lesson) => Boolean(state.completed[lesson.id])).length;
        const percent = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
        const bookmarks = Object.keys(state.bookmarks).length;
        const completePaths = PATHS.filter((path) => pathProgress(path).complete).length;

        elements.completedCount.textContent = String(completed);
        elements.totalLessons.textContent = `of ${lessons.length} complete`;
        elements.overallPercent.textContent = `${percent}%`;
        elements.bookmarkCount.textContent = String(bookmarks);
        elements.certificateCount.textContent = String(completePaths);
        elements.pathCount.textContent = `${completePaths} path${completePaths === 1 ? "" : "s"} complete`;
        elements.overallBar.style.width = `${percent}%`;
        elements.overallProgress.setAttribute("aria-valuenow", String(percent));
        elements.progressText.textContent = `${completed} / ${lessons.length}`;
    }

    function courseMatchesSearch(course) {
        const query = state.search.trim().toLowerCase();
        if (!query) {
            return true;
        }
        const lessonTitles = lessonsForCourse(course).map((lesson) => lesson.title).join(" ");
        return `${course.title} ${course.summary} ${lessonTitles}`.toLowerCase().includes(query);
    }

    function renderCourses() {
        const courses = allCourses().filter((course) => {
            if (state.activePath !== "all" && course.path.id !== state.activePath) {
                return false;
            }
            if (!courseMatchesSearch(course)) {
                return false;
            }
            if (state.bookmarkedOnly) {
                const bookmarked = lessonsForCourse(course).some((lesson) => state.bookmarks[lesson.id]);
                if (!bookmarked) {
                    return false;
                }
            }
            return true;
        });

        elements.courseEmpty.classList.toggle("is-hidden", courses.length > 0);
        document.getElementById("lms-empty-text").textContent =
            state.bookmarkedOnly && !Object.keys(state.bookmarks).length
                ? "No items saved yet."
                : "No courses match the current filter.";
        elements.courseGrid.innerHTML = courses.map((course) => {
            const progress = courseProgress(course);
            return `
                <article class="lms-course-card">
                    <span class="lms-course-icon"><i class="bi ${course.icon}" aria-hidden="true"></i></span>
                    <span class="hub-badge hub-badge--${course.path.id}">${TOOL.escapeHtml(course.path.label)}</span>
                    <h3 class="mt-2">${TOOL.escapeHtml(course.title)}</h3>
                    <p>${TOOL.escapeHtml(course.summary)}</p>
                    <div class="hub-progress-label mt-2">
                        <span>${progress.completed} of ${progress.total} lessons</span>
                        <span>${progress.percent}%</span>
                    </div>
                    <div class="hub-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"
                         aria-valuenow="${progress.percent}" aria-label="${TOOL.escapeHtml(course.title)} progress">
                        <div class="hub-progress-bar" data-progress-width="${progress.percent}"></div>
                    </div>
                    <div class="lms-course-footer">
                        <span class="hub-small hub-muted">${course.modules.length} modules</span>
                        <button class="btn btn-outline-accent btn-sm" type="button"
                                data-course-open="${TOOL.escapeHtml(course.id)}">
                            Open course <i class="bi bi-arrow-right" aria-hidden="true"></i>
                        </button>
                    </div>
                </article>`;
        }).join("");

        elements.courseGrid.querySelectorAll("[data-progress-width]").forEach((bar) => {
            bar.style.width = `${bar.dataset.progressWidth}%`;
        });
    }

    function openCourse(courseId, lessonId) {
        const course = allCourses().find((item) => item.id === courseId);
        if (!course) {
            return;
        }
        state.selectedCourseId = courseId;
        if (lessonId) {
            state.lastLesson = lessonId;
            saveState();
        }
        renderCourseDetail();
        elements.courseDetail.classList.remove("is-hidden");
        if (lessonId) {
            renderLessonView(lessonId);
        }
        window.setTimeout(() => {
            const target = lessonId ? document.getElementById("lms-lesson-view") : elements.courseDetail;
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
    }

    function renderCourseDetail() {
        const course = allCourses().find((item) => item.id === state.selectedCourseId);
        if (!course) {
            elements.courseDetail.classList.add("is-hidden");
            return;
        }
        const progress = courseProgress(course);
        elements.courseTitle.textContent = course.title;
        elements.courseSubtitle.textContent = `${course.path.label} path · ${progress.completed} of ${progress.total} lessons complete`;
        elements.courseBody.innerHTML = `
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span class="hub-badge hub-badge--${course.path.id}">${TOOL.escapeHtml(course.path.label)}</span>
                <span class="hub-chip"><i class="bi ${course.icon}" aria-hidden="true"></i> ${TOOL.escapeHtml(course.title)}</span>
                <span class="hub-chip hub-chip--cyan">${progress.percent}% complete</span>
            </div>
            <p class="hub-small hub-muted">${TOOL.escapeHtml(course.summary)}</p>
            <div class="hub-progress-label">
                <span>Course progress</span>
                <span>${progress.completed} / ${progress.total}</span>
            </div>
            <div class="hub-progress mb-3" role="progressbar" aria-valuemin="0" aria-valuemax="100"
                 aria-valuenow="${progress.percent}">
                <div class="hub-progress-bar" data-course-progress="${progress.percent}"></div>
            </div>
            <div>${course.modules.map((module, moduleIndex) => {
                const moduleCompleted = module.lessons.filter((lesson) => state.completed[lesson.id]).length;
                return `
                    <details class="lms-module" ${moduleIndex === 0 ? "open" : ""}>
                        <summary>
                            <i class="bi bi-collection" aria-hidden="true"></i>
                            ${TOOL.escapeHtml(module.title)}
                            <span class="hub-small hub-muted ms-auto me-2">${moduleCompleted}/${module.lessons.length}</span>
                        </summary>
                        <p class="hub-small hub-muted px-3 mb-2">${TOOL.escapeHtml(module.description)}</p>
                        <ul class="lms-lessons">
                            ${module.lessons.map((lesson) => {
                                const complete = Boolean(state.completed[lesson.id]);
                                const bookmarked = Boolean(state.bookmarks[lesson.id]);
                                return `
                                    <li class="lms-lesson${complete ? " is-complete" : ""}">
                                        <span class="lms-lesson-status" aria-label="${complete ? "Completed" : "Not completed"}">
                                            <i class="bi ${complete ? "bi-check-lg" : "bi-circle"}" aria-hidden="true"></i>
                                        </span>
                                        <button class="lms-lesson-title" type="button" data-lesson-open="${TOOL.escapeHtml(lesson.id)}">
                                            ${TOOL.escapeHtml(lesson.title)}
                                        </button>
                                        <span class="lms-lesson-time">${TOOL.escapeHtml(lesson.duration)}</span>
                                        <button class="lms-bookmark${bookmarked ? " is-active" : ""}" type="button"
                                                data-lesson-bookmark="${TOOL.escapeHtml(lesson.id)}"
                                                aria-label="${bookmarked ? "Remove bookmark from" : "Bookmark"} ${TOOL.escapeHtml(lesson.title)}"
                                                aria-pressed="${bookmarked ? "true" : "false"}">
                                            <i class="bi ${bookmarked ? "bi-bookmark-star-fill" : "bi-bookmark"}" aria-hidden="true"></i>
                                        </button>
                                    </li>`;
                            }).join("")}
                        </ul>
                    </details>`;
            }).join("")}</div>
            <div id="lms-lesson-view"></div>`;
        const bar = elements.courseBody.querySelector("[data-course-progress]");
        if (bar) {
            bar.style.width = `${bar.dataset.courseProgress}%`;
        }
        if (state.lastLesson && lessonsForCourse(course).some((lesson) => lesson.id === state.lastLesson)) {
            renderLessonView(state.lastLesson);
        }
    }

    function findLesson(lessonId) {
        return allLessons().find((lesson) => lesson.id === lessonId);
    }

    function renderLessonView(lessonId) {
        const lesson = findLesson(lessonId);
        const container = document.getElementById("lms-lesson-view");
        if (!lesson || !container) {
            return;
        }
        if (lesson.course.id !== state.selectedCourseId) {
            return;
        }
        const complete = Boolean(state.completed[lesson.id]);
        const bookmarked = Boolean(state.bookmarks[lesson.id]);
        container.innerHTML = `
            <section class="lesson-view" aria-labelledby="lms-lesson-title">
                <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-2">
                    <div>
                        <p class="hub-kicker mb-1">// LESSON</p>
                        <h3 id="lms-lesson-title">${TOOL.escapeHtml(lesson.title)}</h3>
                    </div>
                    <span class="hub-chip">${TOOL.escapeHtml(lesson.duration)}</span>
                </div>
                <p>${TOOL.escapeHtml(lesson.summary)}</p>
                ${lesson.content.map((paragraph) => `<p>${TOOL.escapeHtml(paragraph)}</p>`).join("")}
                <p class="hub-form-label mb-1">Key takeaways</p>
                <ul>
                    ${lesson.takeaways.map((takeaway) => `<li>${TOOL.escapeHtml(takeaway)}</li>`).join("")}
                </ul>
                <div class="d-flex flex-wrap gap-2 mt-3">
                    <button class="btn ${complete ? "btn-hub-ghost" : "btn-accent"}" type="button"
                            data-lesson-complete="${TOOL.escapeHtml(lesson.id)}">
                        <i class="bi ${complete ? "bi-arrow-counterclockwise" : "bi-check2-circle"}" aria-hidden="true"></i>
                        ${complete ? "Mark as incomplete" : "Mark lesson complete"}
                    </button>
                    <button class="btn ${bookmarked ? "btn-hub-ghost" : "btn-outline-accent"}" type="button"
                            data-lesson-bookmark="${TOOL.escapeHtml(lesson.id)}">
                        <i class="bi ${bookmarked ? "bi-bookmark-star-fill" : "bi-bookmark"}" aria-hidden="true"></i>
                        ${bookmarked ? "Bookmarked" : "Bookmark lesson"}
                    </button>
                    <a class="btn btn-outline-accent"
                       href="quiz.html?topic=${encodeURIComponent(lesson.quiz.topic)}&amp;difficulty=${encodeURIComponent(lesson.quiz.difficulty)}">
                        Practice quiz <i class="bi bi-patch-question" aria-hidden="true"></i>
                    </a>
                </div>
            </section>`;
        container.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function toggleComplete(lessonId) {
        const lesson = findLesson(lessonId);
        if (!lesson) {
            return;
        }
        if (state.completed[lessonId]) {
            delete state.completed[lessonId];
            TOOL.notify("Lesson marked as incomplete.", "info");
        } else {
            state.completed[lessonId] = new Date().toISOString();
            TOOL.notify("Lesson completed. Progress saved.", "info");
        }
        issueCertificates();
        saveState();
        renderStats();
        renderCourses();
        renderCertificates();
        renderCourseDetail();
        renderLessonView(lessonId);
    }

    function toggleBookmark(lessonId) {
        const lesson = findLesson(lessonId);
        if (!lesson) {
            return;
        }
        if (state.bookmarks[lessonId]) {
            delete state.bookmarks[lessonId];
            TOOL.notify("Bookmark removed.", "info");
        } else {
            state.bookmarks[lessonId] = true;
            TOOL.notify("Lesson bookmarked.", "info");
        }
        saveState();
        renderStats();
        renderCourses();
        renderCourseDetail();
        renderLessonView(lessonId);
    }

    function renderCertificates() {
        elements.certificates.innerHTML = PATHS.map((path) => {
            const progress = pathProgress(path);
            const issued = Boolean(state.certificates[path.id]);
            return `
                <div class="col-md-4">
                    <article class="cert-card">
                        <span class="hub-badge hub-badge--${path.id}">${TOOL.escapeHtml(path.label)}</span>
                        <h3 class="mt-2">${TOOL.escapeHtml(path.label)} path certificate</h3>
                        <p>${progress.completed} of ${progress.total} lessons complete.</p>
                        <div class="hub-progress mb-3">
                            <div class="hub-progress-bar" data-cert-progress="${progress.percent}"></div>
                        </div>
                        <button class="btn ${issued ? "btn-accent" : "btn-hub-ghost"} w-100" type="button"
                                data-certificate-path="${TOOL.escapeHtml(path.id)}"
                                ${issued ? "" : "disabled"}>
                            <i class="bi ${issued ? "bi-award" : "bi-lock"}" aria-hidden="true"></i>
                            ${issued ? "View certificate" : "Complete all lessons"}
                        </button>
                        <p class="hub-small hub-muted mt-2 mb-0">
                            ${issued
                                ? `Issued ${TOOL.escapeHtml(TOOL.formatDate(state.certificates[path.id]))}`
                                : "Internal record unlocks at 100%."}
                        </p>
                    </article>
                </div>`;
        }).join("");
        elements.certificates.querySelectorAll("[data-cert-progress]").forEach((bar) => {
            bar.style.width = `${bar.dataset.certProgress}%`;
        });
    }

    function certificateId(pathId) {
        const name = TOOL.getLearnerProfile().name.replace(/\s+/g, "-").toUpperCase();
        return `CL-${pathId.toUpperCase()}-${name.slice(0, 10)}`;
    }

    function showCertificate(pathId) {
        const path = PATHS.find((item) => item.id === pathId);
        const progress = path ? pathProgress(path) : null;
        if (!path || !progress || !progress.complete) {
            TOOL.notify("Complete the entire path before opening its certificate.", "warning");
            return;
        }
        if (!state.certificates[path.id]) {
            state.certificates[path.id] = new Date().toISOString();
            saveState();
        }
        const profile = TOOL.getLearnerProfile();
        const issued = state.certificates[path.id];
        elements.certificateBody.innerHTML = `
            <article class="certificate-sheet">
                <div class="cert-brand">CyberLens_</div>
                <p class="cert-kicker">Internal path completion record</p>
                <h2>${TOOL.escapeHtml(path.label)} Learning Path</h2>
                <p>This record confirms that</p>
                <div class="cert-name">${TOOL.escapeHtml(profile.name)}</div>
                <p>completed all ${progress.total} lessons in the CyberLens ${TOOL.escapeHtml(path.label)} path.</p>
                <div class="cert-footer">
                    <span>Issued ${TOOL.escapeHtml(TOOL.formatDate(issued))}</span>
                    <span>${TOOL.escapeHtml(certificateId(path.id))}</span>
                    <span>Not an accredited certification</span>
                </div>
            </article>`;
        if (window.bootstrap && window.bootstrap.Modal) {
            const modal = window.bootstrap.Modal.getOrCreateInstance(elements.certificateModal);
            modal.show();
        }
    }

    function continueLearning() {
        const lessons = allLessons();
        const last = lessons.find((lesson) => lesson.id === state.lastLesson);
        const next = last || lessons.find((lesson) => !state.completed[lesson.id]) || lessons[0];
        if (!next) {
            return;
        }
        openCourse(next.course.id, next.id);
    }

    function bindEvents() {
        const profile = TOOL.getLearnerProfile();
        elements.playerName.value = profile.name;
        elements.saveName.addEventListener("click", () => {
            const saved = TOOL.setLearnerName(elements.playerName.value);
            elements.playerName.value = saved;
            renderCertificates();
            TOOL.notify(`Learning profile saved as “${saved}”.`, "info");
        });
        elements.playerName.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                elements.saveName.click();
            }
        });

        elements.continueButton.addEventListener("click", continueLearning);

        elements.pathTabs.forEach((button) => {
            button.addEventListener("click", () => {
                state.activePath = button.dataset.pathFilter;
                elements.pathTabs.forEach((tab) => {
                    const active = tab === button;
                    tab.classList.toggle("is-active", active);
                    tab.setAttribute("aria-pressed", active ? "true" : "false");
                });
                renderCourses();
            });
        });
        elements.pathTabs.forEach((button) => {
            button.setAttribute("aria-pressed", button.classList.contains("is-active") ? "true" : "false");
        });

        elements.search.addEventListener("input", () => {
            state.search = elements.search.value;
            renderCourses();
        });

        elements.bookmarkFilter.addEventListener("click", () => {
            state.bookmarkedOnly = !state.bookmarkedOnly;
            elements.bookmarkFilter.classList.toggle("btn-accent", state.bookmarkedOnly);
            elements.bookmarkFilter.classList.toggle("btn-hub-ghost", !state.bookmarkedOnly);
            elements.bookmarkFilter.setAttribute("aria-pressed", state.bookmarkedOnly ? "true" : "false");
            renderCourses();
        });

        document.getElementById("lms-clear-filters").addEventListener("click", () => {
            elements.search.value = "";
            state.search = "";
            if (state.bookmarkedOnly) {
                elements.bookmarkFilter.click();
            }
            document.querySelector('[data-path-filter="all"]').click();
        });

        elements.courseGrid.addEventListener("click", (event) => {
            const openButton = event.target.closest("[data-course-open]");
            if (openButton) {
                openCourse(openButton.dataset.courseOpen);
            }
        });

        elements.backButton.addEventListener("click", () => {
            elements.courseDetail.classList.add("is-hidden");
            state.selectedCourseId = "";
            document.getElementById("course-catalog").scrollIntoView({ behavior: "smooth", block: "start" });
        });

        elements.courseBody.addEventListener("click", (event) => {
            const openLesson = event.target.closest("[data-lesson-open]");
            const bookmark = event.target.closest("[data-lesson-bookmark]");
            const complete = event.target.closest("[data-lesson-complete]");
            if (openLesson) {
                state.lastLesson = openLesson.dataset.lessonOpen;
                saveState();
                renderLessonView(state.lastLesson);
            }
            if (bookmark) {
                toggleBookmark(bookmark.dataset.lessonBookmark);
            }
            if (complete) {
                toggleComplete(complete.dataset.lessonComplete);
            }
        });

        elements.certificates.addEventListener("click", (event) => {
            const button = event.target.closest("[data-certificate-path]");
            if (button && !button.disabled) {
                showCertificate(button.dataset.certificatePath);
            }
        });

        elements.certificatePrint.addEventListener("click", () => {
            window.print();
        });
    }

    loadState();
    issueCertificates();
    bindEvents();
    renderStats();
    renderCourses();
    renderCertificates();
})();
