const DEBUG_PORT = 9249;
const BASE = "http://127.0.0.1:8765/";
const results = [];
let pageErrors = [];
let ws;
let nextId = 1;
const pending = new Map();

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getPageTarget() {
    const response = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
    const targets = await response.json();
    return targets.find((target) => target.type === "page" && target.url.startsWith(BASE));
}

function connect(target) {
    return new Promise((resolve, reject) => {
        ws = new WebSocket(target.webSocketDebuggerUrl);
        ws.addEventListener("open", resolve);
        ws.addEventListener("error", reject);
        ws.addEventListener("message", (event) => {
            const message = JSON.parse(event.data);
            if (message.id && pending.has(message.id)) {
                const { resolve: done, reject: fail } = pending.get(message.id);
                pending.delete(message.id);
                if (message.error) {
                    fail(new Error(`${message.error.message} (${message.error.code})`));
                } else {
                    done(message.result);
                }
                return;
            }
            if (message.method === "Runtime.exceptionThrown") {
                const details = message.params.exceptionDetails;
                pageErrors.push(`Exception: ${details.text} ${details.exception?.description || ""}`.trim());
            }
            if (message.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(message.params.type)) {
                const text = message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" ");
                pageErrors.push(`Console ${message.params.type}: ${text}`);
            }
            if (message.method === "Log.entryAdded" && message.params.entry.level === "error") {
                pageErrors.push(`Log error: ${message.params.entry.text}`);
            }
        });
    });
}

function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
    });
}

async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true
    });
    if (result.exceptionDetails) {
        const details = result.exceptionDetails;
        throw new Error(details.exception?.description || details.text || "Evaluation failed");
    }
    return result.result.value;
}

async function waitFor(expression, timeout = 8000) {
    const start = Date.now();
    let lastError = "";
    while (Date.now() - start < timeout) {
        try {
            if (await evaluate(expression)) {
                return true;
            }
        } catch (error) {
            lastError = error.message;
        }
        await sleep(120);
    }
    throw new Error(`Timed out waiting for: ${expression}${lastError ? ` (${lastError})` : ""}`);
}

async function navigate(path) {
    pageErrors = [];
    await send("Page.navigate", { url: `${BASE}${path}` });
    await waitFor(`document.readyState === "complete" && Boolean(window.CyberLens)`, 10000);
    await sleep(350);
}

function check(name, condition, detail = "") {
    const passed = Boolean(condition);
    results.push({ name, passed, detail });
    console.log(`${passed ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
    return passed;
}

async function click(selector) {
    return evaluate(`(() => {
        const element = document.querySelector(${JSON.stringify(selector)});
        if (!element) {
            return false;
        }
        element.click();
        return true;
    })()`);
}

async function setValue(selector, value) {
    return evaluate(`(() => {
        const element = document.querySelector(${JSON.stringify(selector)});
        if (!element) {
            return false;
        }
        element.value = ${JSON.stringify(value)};
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
    })()`);
}

async function testNavigation() {
    await send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: false
    });
    await navigate("index.html");

    const open = await click("#cyberHubDropdown");
    await sleep(350);
    const menu = await evaluate(`(() => {
        const dropdown = document.querySelector(".hub-menu .hub-dropdown");
        return {
            open: Boolean(dropdown && dropdown.classList.contains("show")),
            labels: Array.from(dropdown.querySelectorAll("[data-hub-link]")).map((link) => link.textContent.trim().split("\\n")[0]),
            hrefs: Array.from(dropdown.querySelectorAll("[data-hub-link]")).map((link) => link.getAttribute("href"))
        };
    })()`);
    check("desktop Hub dropdown opens", open && menu.open);
    check("desktop Hub has all six destinations", [
        "threat-intelligence.html",
        "simulator.html",
        "ctf.html",
        "learning.html",
        "quiz.html",
        "playground.html"
    ].every((href) => menu.hrefs.includes(href)), menu.hrefs.join(", "));

    await click("main h1");
    await sleep(350);
    check("desktop dropdown closes on outside click",
        !(await evaluate(`document.querySelector(".hub-menu .hub-dropdown").classList.contains("show")`)));

    await click("#cyberHubDropdown");
    await sleep(300);
    await evaluate(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); true`);
    await sleep(350);
    check("desktop dropdown closes on Escape",
        !(await evaluate(`document.querySelector(".hub-menu .hub-dropdown").classList.contains("show")`)));

    await send("Emulation.setDeviceMetricsOverride", {
        width: 390,
        height: 844,
        deviceScaleFactor: 1,
        mobile: true
    });
    await navigate("index.html");
    const toggler = await evaluate(`(() => {
        const button = document.querySelector(".navbar-toggler");
        const icon = document.querySelector(".navbar-toggler-icon");
        const buttonStyle = getComputedStyle(button);
        const iconStyle = getComputedStyle(icon);
        const rect = icon.getBoundingClientRect();
        return {
            displayed: buttonStyle.display !== "none",
            border: buttonStyle.borderColor,
            backgroundImage: iconStyle.backgroundImage,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            visible: rect.width >= 16 && rect.height >= 16 && iconStyle.visibility !== "hidden"
        };
    })()`);
    check("mobile navbar toggle is visible",
        toggler.displayed && toggler.visible && toggler.backgroundImage !== "none",
        JSON.stringify(toggler));
    await click(".navbar-toggler");
    await waitFor(`document.getElementById("mainNav").classList.contains("show")`);
    await click("#cyberHubDropdown");
    await sleep(350);
    const mobileMenu = await evaluate(`(() => {
        const dropdown = document.querySelector(".hub-menu .hub-dropdown");
        const rect = dropdown.getBoundingClientRect();
        return {
            open: dropdown.classList.contains("show"),
            visible: rect.width > 0 && rect.height > 0,
            fits: rect.left >= 0 && rect.right <= window.innerWidth + 1,
            links: dropdown.querySelectorAll("[data-hub-link]").length
        };
    })()`);
    check("mobile Hub menu expands and fits viewport",
        mobileMenu.open && mobileMenu.visible && mobileMenu.fits && mobileMenu.links === 6,
        JSON.stringify(mobileMenu));

    await send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: false
    });
}

async function testThreatIntelligence() {
    await navigate("threat-intelligence.html");
    await waitFor(`!document.getElementById("ti-source-pill").classList.contains("is-loading")`, 20000);
    const live = await evaluate(`(() => ({
        status: document.getElementById("ti-source-text").textContent.trim(),
        kevCount: document.querySelectorAll("#ti-kev-list .hub-incident").length,
        malware: document.getElementById("ti-stat-malware").textContent,
        phishing: document.getElementById("ti-stat-phishing").textContent,
        ransomware: document.getElementById("ti-stat-ransomware").textContent,
        chartRows: document.querySelectorAll("#ti-category-chart .hub-chart-row").length,
        trendSvg: document.querySelectorAll("#ti-trend-chart svg").length
    }))()`);
    check("threat dashboard receives live NVD/KEV data",
        live.status.includes("NVD KEV live") && live.kevCount > 0,
        `${live.status}; ${live.kevCount} records`);
    check("threat sample statistics render",
        Number(live.malware) > 0 && Number(live.phishing) > 0 && Number(live.ransomware) > 0,
        `${live.malware}/${live.phishing}/${live.ransomware}`);
    check("threat charts render", live.chartRows === 4 && live.trendSvg === 1);

    await setValue("#ti-category-filter", "phishing");
    await sleep(200);
    const filtered = await evaluate(`(() => ({
        malware: document.getElementById("ti-stat-malware").textContent,
        phishing: document.getElementById("ti-stat-phishing").textContent,
        summary: document.getElementById("ti-filter-summary").textContent
    }))()`);
    check("threat category filter works",
        filtered.malware === "0" && Number(filtered.phishing) > 0 && filtered.summary.includes("phishing"),
        JSON.stringify(filtered));

    await setValue("#ti-date-filter", "7");
    await sleep(200);
    check("threat date filter updates summary",
        (await evaluate(`document.getElementById("ti-filter-summary").textContent`)).includes("Last 7 days"));
    await click("#ti-reset-filters");
    await sleep(200);
    check("threat filters reset",
        (await evaluate(`document.getElementById("ti-filter-summary").textContent`)).includes("All dates"));

    await setValue("#ti-category-filter", "vulnerability");
    await sleep(200);
    check("live KEV records remain visible in vulnerability filter",
        (await evaluate(`document.querySelectorAll("#ti-kev-list .hub-incident").length`)) > 0);
    check("threat page has no console errors", pageErrors.length === 0, pageErrors.join(" | "));
}

async function testSimulator() {
    await navigate("simulator.html");
    await evaluate(`localStorage.removeItem("cyberlens.simulator.firewall.v1"); true`);
    await navigate("simulator.html");
    const initial = await evaluate(`(() => ({
        rules: document.querySelectorAll("#fw-rule-list .rule-item").length,
        count: document.getElementById("fw-rule-count").textContent
    }))()`);
    check("firewall starts with default rules", initial.rules === 4, initial.count);

    await setValue("#fw-rule-name", "E2E test rule");
    await setValue("#fw-direction", "inbound");
    await setValue("#fw-action", "block");
    await setValue("#fw-protocol", "TCP");
    await setValue("#fw-priority", "5");
    await setValue("#fw-source", "203.0.113.0/24");
    await setValue("#fw-destination", "192.0.2.10");
    await setValue("#fw-port", "8080");
    await evaluate(`document.getElementById("fw-rule-form").requestSubmit(); true`);
    await waitFor(`document.querySelectorAll("#fw-rule-list .rule-item").length === 5`);
    check("firewall rule can be created",
        (await evaluate(`document.querySelectorAll("#fw-rule-list .rule-item").length`)) === 5 &&
        (await evaluate(`document.querySelector("#fw-rule-list").textContent.includes("E2E test rule")`)));
    check("created firewall rule persists locally",
        (await evaluate(`JSON.parse(localStorage.getItem("cyberlens.simulator.firewall.v1")).length`)) === 5);

    const editClicked = await evaluate(`(() => {
        const item = Array.from(document.querySelectorAll("#fw-rule-list .rule-item"))
            .find((entry) => entry.textContent.includes("E2E test rule"));
        if (!item) {
            return false;
        }
        item.querySelector("[data-rule-edit]").click();
        return true;
    })()`);
    check("firewall edit form opens", editClicked &&
        (await evaluate(`document.getElementById("fw-rule-name").value`)) === "E2E test rule");
    await setValue("#fw-rule-name", "E2E updated rule");
    await evaluate(`document.querySelectorAll(".hub-toast").forEach((toast) => toast.remove()); document.getElementById("fw-rule-form").requestSubmit(); true`);
    await waitFor(`document.querySelector("#fw-rule-list").textContent.includes("E2E updated rule")`);
    check("firewall rule can be edited",
        (await evaluate(`document.querySelector("#fw-rule-list").textContent.includes("E2E updated rule")`)));
    check("firewall edit shows the correct notification",
        (await evaluate(`document.querySelector(".hub-toast")?.textContent || ""`)).includes("updated"));

    await evaluate(`window.confirm = () => true; true`);
    const deleteClicked = await evaluate(`(() => {
        const item = Array.from(document.querySelectorAll("#fw-rule-list .rule-item"))
            .find((entry) => entry.textContent.includes("E2E updated rule"));
        if (!item) {
            return false;
        }
        item.querySelector("[data-rule-delete]").click();
        return true;
    })()`);
    await waitFor(`document.querySelectorAll("#fw-rule-list .rule-item").length === 4`);
    check("firewall rule can be deleted", deleteClicked &&
        (await evaluate(`document.querySelectorAll("#fw-rule-list .rule-item").length`)) === 4);

    await setValue("#packet-direction", "inbound");
    await setValue("#packet-protocol", "TCP");
    await setValue("#packet-source", "203.0.113.24");
    await setValue("#packet-source-port", "51544");
    await setValue("#packet-destination", "192.168.1.10");
    await setValue("#packet-destination-port", "443");
    await evaluate(`document.getElementById("fw-packet-form").requestSubmit(); true`);
    await waitFor(`document.getElementById("fw-verdict").textContent.includes("ALLOW")`, 5000);
    const packet = await evaluate(`(() => ({
        verdict: document.getElementById("fw-verdict").textContent.trim(),
        details: document.getElementById("fw-packet-detail").textContent,
        steps: document.querySelectorAll("#fw-trace .trace-step").length
    }))()`);
    check("firewall ALLOW decision and trace work",
        packet.verdict.includes("ALLOW") && packet.details.includes("443") && packet.steps >= 3,
        `${packet.verdict}; ${packet.steps} steps`);

    await click("#sim-tab-vpn");
    await waitFor(`!document.getElementById("sim-panel-vpn").hidden`);
    await setValue("#vpn-payload", "CyberLens secure test payload");
    await click("#vpn-run");
    await waitFor(`document.getElementById("vpn-result").textContent.includes("completed successfully")`, 8000);
    const vpn = await evaluate(`(() => ({
        cipher: document.getElementById("vpn-cipher-view").textContent,
        decrypted: document.getElementById("vpn-decrypted-view").textContent,
        result: document.getElementById("vpn-result").textContent,
        steps: document.querySelectorAll("#vpn-trace .trace-step").length,
        mode: document.getElementById("vpn-mode-label").textContent
    }))()`);
    check("VPN encrypts, transmits, and decrypts payload",
        vpn.cipher.length > 16 &&
        vpn.decrypted.includes("CyberLens secure test payload") &&
        vpn.result.includes("completed successfully") &&
        vpn.steps >= 4,
        `${vpn.mode}; ${vpn.steps} stages`);

    await evaluate(`document.querySelector('[data-vpn-mode="normal"]').click(); true`);
    await click("#vpn-run");
    await waitFor(`document.getElementById("vpn-result").textContent.includes("without encryption")`, 8000);
    check("VPN normal-traffic comparison works",
        (await evaluate(`document.getElementById("vpn-mode-label").textContent`)) === "Normal traffic" &&
        (await evaluate(`document.getElementById("vpn-result").textContent.includes("without encryption")`)));

    await click("#sim-tab-scanner");
    await waitFor(`!document.getElementById("sim-panel-scanner").hidden`);
    await setValue("#scan-target", "web");
    await setValue("#scan-ports", "22,80,3306");
    await click("#scan-start");
    await waitFor(`document.getElementById("scan-result-summary").textContent.includes("open")`, 6000);
    const scan = await evaluate(`(() => ({
        summary: document.getElementById("scan-result-summary").textContent,
        states: Array.from(document.querySelectorAll("#scan-results-body .scan-state")).map((node) => node.textContent.trim()),
        log: document.getElementById("scan-log").textContent
    }))()`);
    check("virtual port scanner completes with OPEN/CLOSED/FILTERED results",
        scan.states.includes("OPEN") && scan.states.includes("FILTERED") && scan.log.includes("No packets leave the browser"),
        scan.summary);

    await setValue("#scan-ports", "21,22,80,443,3306,8080");
    await click("#scan-start");
    await sleep(420);
    await click("#scan-stop");
    await waitFor(`document.getElementById("scan-result-summary").textContent.includes("stopped")`, 3000);
    check("virtual port scanner can be stopped safely",
        (await evaluate(`document.getElementById("scan-log").textContent.includes("No real network activity")`)));
    check("simulator has no console errors", pageErrors.length === 0, pageErrors.join(" | "));
}

async function testCtf() {
    await navigate("ctf.html");
    await evaluate(`localStorage.removeItem("cyberlens.ctf.v1"); true`);
    await navigate("ctf.html");
    await click('[data-challenge-id="net-port-map"]');
    await waitFor(`Boolean(document.getElementById("ctf-flag-input"))`);
    check("CTF challenge can be opened",
        (await evaluate(`document.getElementById("ctf-detail-body").textContent.includes("Port by Numbers")`)));

    await setValue("#ctf-flag-input", "cyberlens{definitely_wrong}");
    await evaluate(`document.getElementById("ctf-flag-form").requestSubmit(); true`);
    await waitFor(`document.querySelector("#ctf-feedback .ctf-feedback--error")`);
    check("CTF rejects an incorrect flag",
        (await evaluate(`document.getElementById("ctf-feedback").textContent.includes("did not match")`)));

    await click("#ctf-show-hint");
    await waitFor(`!document.getElementById("ctf-hint").classList.contains("is-hidden")`);
    check("CTF hint reveals and counts",
        (await evaluate(`document.getElementById("ctf-hint-count").textContent`)).includes("1 hint"));

    await setValue("#ctf-flag-input", "cyberlens{ssh_dns_https}");
    await evaluate(`document.getElementById("ctf-flag-form").requestSubmit(); true`);
    await waitFor(`document.getElementById("ctf-points").textContent === "50"`);
    const ctf = await evaluate(`(() => ({
        points: document.getElementById("ctf-points").textContent,
        solved: document.getElementById("ctf-solved").textContent,
        success: document.querySelector("#ctf-feedback .ctf-feedback--success") !== null,
        leaderboard: document.getElementById("ctf-leaderboard-body").textContent,
        stored: JSON.parse(localStorage.getItem("cyberlens.ctf.v1") || "{}")
    }))()`);
    check("CTF accepts the correct flag and awards points",
        ctf.points === "50" && ctf.solved === "1" && ctf.success, `${ctf.points} points`);
    check("CTF progress persists locally",
        Boolean(ctf.stored.solved && ctf.stored.solved["net-port-map"]));
    check("CTF leaderboard updates", ctf.leaderboard.includes("50"));

    await setValue("#ctf-category-filter", "crypto");
    await sleep(200);
    check("CTF category filter works",
        (await evaluate(`document.querySelectorAll("[data-challenge-id]").length`)) === 3);
    await click("#ctf-clear-filters");
    await sleep(200);
    check("CTF filters clear",
        (await evaluate(`document.querySelectorAll("[data-challenge-id]").length`)) === 12);

    await navigate("ctf.html");
    check("CTF score survives a reload",
        (await evaluate(`document.getElementById("ctf-points").textContent`)) === "50");
    check("CTF page has no console errors", pageErrors.length === 0, pageErrors.join(" | "));
}

async function testLearning() {
    await navigate("learning.html");
    await evaluate(`localStorage.removeItem("cyberlens.lms.v1"); true`);
    await navigate("learning.html");
    check("LMS loads six courses",
        (await evaluate(`document.querySelectorAll("#lms-course-grid .lms-course-card").length`)) === 6);

    await click('[data-path-filter="intermediate"]');
    await sleep(200);
    check("LMS path filter works",
        (await evaluate(`document.querySelectorAll("#lms-course-grid .lms-course-card").length`)) === 2);
    await click('[data-path-filter="all"]');
    await sleep(200);
    await click("[data-course-open]");
    await waitFor(`!document.getElementById("lms-course-detail").classList.contains("is-hidden")`);
    await click("[data-lesson-open]");
    await waitFor(`Boolean(document.getElementById("lms-lesson-title"))`);
    check("LMS course and lesson open", true);

    await click("#lms-lesson-view [data-lesson-complete]");
    await sleep(200);
    const completedState = await evaluate(`JSON.parse(localStorage.getItem("cyberlens.lms.v1") || "{}")`);
    check("LMS marks a lesson complete",
        Object.keys(completedState.completed || {}).length === 1 &&
        (await evaluate(`document.getElementById("lms-completed-count").textContent`)) === "1");
    await click("#lms-lesson-view [data-lesson-bookmark]");
    await sleep(200);
    const bookmarkedState = await evaluate(`JSON.parse(localStorage.getItem("cyberlens.lms.v1") || "{}")`);
    check("LMS bookmarks a lesson",
        Object.keys(bookmarkedState.bookmarks || {}).length === 1 &&
        (await evaluate(`document.getElementById("lms-bookmark-count").textContent`)) === "1");

    await evaluate(`(() => {
        const saved = JSON.parse(localStorage.getItem("cyberlens.lms.v1") || "{}");
        saved.completed = Object.assign({}, saved.completed, {
            "lms-ip-packets": new Date().toISOString(),
            "lms-ports-protocols": new Date().toISOString(),
            "lms-cia-triad": new Date().toISOString(),
            "lms-phishing-basics": new Date().toISOString()
        });
        localStorage.setItem("cyberlens.lms.v1", JSON.stringify(saved));
        return true;
    })()`);
    await navigate("learning.html");
    check("LMS issues a beginner path certificate",
        (await evaluate(`document.getElementById("lms-certificate-count").textContent`)) === "1" &&
        !(await evaluate(`document.querySelector('[data-certificate-path="beginner"]').disabled`)));
    await click('[data-certificate-path="beginner"]');
    await waitFor(`document.getElementById("certificate-modal").classList.contains("show")`);
    check("LMS certificate opens with the learner name and disclaimer",
        (await evaluate(`document.getElementById("certificate-body").textContent.includes("Beginner Learning Path")`)) &&
        (await evaluate(`document.getElementById("certificate-body").textContent.includes("Not an accredited certification")`)));
    check("LMS has no console errors", pageErrors.length === 0, pageErrors.join(" | "));
}

async function testQuiz() {
    await navigate("quiz.html");
    check("quiz setup shows available questions by default",
        (await evaluate(`document.getElementById("quiz-available").textContent`)).includes("24 matching questions"));
    await setValue("#quiz-topic", "linux");
    await sleep(150);
    check("quiz setup preview updates when filters change",
        (await evaluate(`document.getElementById("quiz-available").textContent`)).includes("6 matching questions"));
    await evaluate(`localStorage.removeItem("cyberlens.quiz.v1"); true`);
    await navigate("quiz.html?topic=networking&difficulty=beginner&count=5");
    await waitFor(`!document.getElementById("quiz-session").classList.contains("is-hidden")`, 5000);
    const setup = await evaluate(`(() => ({
        topic: document.getElementById("quiz-topic").value,
        difficulty: document.getElementById("quiz-difficulty").value,
        count: document.getElementById("quiz-count").value,
        queryNote: document.getElementById("quiz-query-note").textContent,
        meta: document.getElementById("quiz-session-meta").textContent
    }))()`);
    check("quiz applies lesson query filters",
        setup.topic === "networking" && setup.difficulty === "beginner" && setup.count === "5" &&
        setup.queryNote.includes("Networking"), JSON.stringify(setup));

    const progressParts = setup.meta ? await evaluate(`document.getElementById("quiz-progress-text").textContent.split("/")`) : [];
    const totalQuestions = Math.max(1, Number(String(progressParts[1] || "").trim()) || 2);

    for (let index = 0; index < totalQuestions; index += 1) {
        await click("#quiz-options .quiz-option");
        await waitFor(`document.getElementById("quiz-feedback").textContent.trim().length > 0`);
        check(`quiz question ${index + 1} of ${totalQuestions} validates instantly`,
            (await evaluate(`document.getElementById("quiz-next").classList.contains("is-hidden") === false`)));
        if (index < totalQuestions - 1) {
            await click("#quiz-next");
            await waitFor(`document.getElementById("quiz-progress-text").textContent.startsWith("${index + 2} / ${totalQuestions}")`);
        }
    }
    await click("#quiz-next");
    await waitFor(`!document.getElementById("quiz-result").classList.contains("is-hidden")`);
    const quiz = await evaluate(`(() => ({
        fraction: document.getElementById("quiz-result-fraction").textContent,
        review: document.getElementById("quiz-review").textContent,
        historyRows: document.querySelectorAll("#quiz-history-body tr").length,
        sessions: document.getElementById("quiz-total-sessions").textContent,
        stored: JSON.parse(localStorage.getItem("cyberlens.quiz.v1") || "{}")
    }))()`);
    check("quiz completes with score and explanations",
        quiz.fraction.includes(`of ${totalQuestions}`) && quiz.review.includes("Your answer") && quiz.historyRows === 1,
        quiz.fraction);
    check("quiz history and statistics persist",
        quiz.sessions === "1" &&
        Array.isArray(quiz.stored.history) &&
        quiz.stored.history.length === 1);

    await navigate("quiz.html");
    check("quiz history survives a reload",
        (await evaluate(`document.querySelectorAll("#quiz-history-body tr").length`)) === 1);
    check("quiz page has no console errors", pageErrors.length === 0, pageErrors.join(" | "));
}

async function runTerminalCommand(command) {
    const set = await setValue("#terminal-input", command);
    if (!set) {
        throw new Error("Terminal input was not found");
    }
    await evaluate(`document.getElementById("terminal-form").requestSubmit(); true`);
    await sleep(140);
}

async function testPlayground() {
    await navigate("playground.html");
    await evaluate(`localStorage.removeItem("cyberlens.playground.v1"); true`);
    await navigate("playground.html");

    await runTerminalCommand("pwd");
    await runTerminalCommand("ls");
    await runTerminalCommand("mkdir notes");
    await runTerminalCommand("echo hello > notes/hello.txt");
    await runTerminalCommand("echo world >> notes/hello.txt");
    await runTerminalCommand("cat notes/hello.txt");
    await runTerminalCommand("nmap -sV -p 22,80,443 10.10.10.10");
    await waitFor(`document.getElementById("terminal-output").textContent.includes("Nmap done")`, 4000);
    let output = await evaluate(`document.getElementById("terminal-output").textContent`);
    check("terminal supports Linux navigation and files",
        output.includes("/home/student") && output.includes("Wrote 5 characters") &&
        output.includes("Appended 5 characters") && output.includes("hello") && output.includes("world"),
        output.slice(-300));
    check("terminal Nmap simulation returns virtual results",
        output.includes("Nmap scan report for web-lab.cyberlens.local") &&
        output.includes("22/tcp") && output.includes("443/tcp"));
    check("terminal guided exercises update",
        (await evaluate(`document.getElementById("exercise-count").textContent`)) === "6 / 6",
        await evaluate(`document.getElementById("exercise-percent").textContent`));

    await runTerminalCommand("nmap 127.0.0.1");
    await waitFor(`document.getElementById("terminal-output").textContent.includes("SAFETY STOP")`);
    check("terminal blocks non-lab Nmap targets safely",
        (await evaluate(`document.getElementById("terminal-output").textContent.includes("never scans real hosts")`)));

    await runTerminalCommand("history");
    check("terminal command history is recorded",
        (await evaluate(`document.getElementById("terminal-output").textContent.includes("nmap 127.0.0.1")`)) &&
        Boolean(await evaluate(`JSON.parse(localStorage.getItem("cyberlens.playground.v1")).commandHistory.length`)));

    await runTerminalCommand("clear");
    check("terminal clear removes display output",
        (await evaluate(`document.getElementById("terminal-output").textContent`)).startsWith("Terminal cleared"));

    await evaluate(`window.confirm = () => true; true`);
    await click("#reset-lab");
    await waitFor(`document.getElementById("terminal-output").textContent.includes("virtual Linux lab")`);
    check("terminal reset restores the virtual lab",
        (await evaluate(`JSON.parse(localStorage.getItem("cyberlens.playground.v1")).commandHistory.length`)) === 0);
    check("playground has no console errors", pageErrors.length === 0, pageErrors.join(" | "));
}

async function testExistingPagesAndMobile() {
    await navigate("index.html");
    const home = await evaluate(`(() => ({
        carouselSlides: document.querySelectorAll("#heroCarousel .carousel-item").length,
        toolCards: document.querySelectorAll(".tool-card").length,
        advancedCards: document.querySelectorAll("#advanced-tools .tool-card").length,
        kali: Boolean(document.getElementById("kali-linux")),
        hubLinks: document.querySelectorAll("[data-hub-link]").length
    }))()`);
    check("homepage carousel and tool cards remain intact",
        home.carouselSlides === 3 && home.toolCards === 13 && home.advancedCards === 7 && home.kali,
        JSON.stringify(home));

    await navigate("how-it-works.html");
    check("how-it-works sections remain intact",
        (await evaluate(`document.querySelectorAll(".step-item").length`)) > 0 &&
        (await evaluate(`document.querySelectorAll("section[id]").length`)) >= 13);

    await navigate("login.html");
    check("login form remains intact",
        (await evaluate(`document.querySelectorAll(".auth-form input").length`)) >= 2);
    await navigate("register.html");
    check("registration form remains intact",
        (await evaluate(`document.querySelectorAll(".auth-form input").length`)) >= 4);

    await send("Emulation.setDeviceMetricsOverride", {
        width: 390,
        height: 844,
        deviceScaleFactor: 1,
        mobile: true
    });
    for (const path of ["index.html", "threat-intelligence.html", "simulator.html", "ctf.html", "learning.html", "quiz.html", "playground.html"]) {
        await navigate(path);
        const mobile = await evaluate(`(() => ({
            overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
            width: document.documentElement.scrollWidth,
            viewport: window.innerWidth
        }))()`);
        check(`${path} fits a 390px mobile viewport`, !mobile.overflow, `${mobile.width}/${mobile.viewport}`);
    }
    await send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: false
    });
}

async function main() {
    const target = await getPageTarget();
    if (!target) {
        throw new Error("No local CyberLens page target found");
    }
    await connect(target);
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: false
    });

    const pages = [
        ["index.html", "CyberLens"],
        ["how-it-works.html", "How It Works"],
        ["login.html", "Login"],
        ["register.html", "Register"],
        ["threat-intelligence.html", "Threat Intelligence"],
        ["simulator.html", "Simulator"],
        ["ctf.html", "CTF"],
        ["learning.html", "Learning"],
        ["quiz.html", "Quiz"],
        ["playground.html", "Playground"]
    ];

    for (const [path, expected] of pages) {
        await navigate(path);
        const info = await evaluate(`(() => ({
            title: document.title,
            hubLinks: document.querySelectorAll("[data-hub-link]").length,
            navbars: document.querySelectorAll("nav.navbar").length,
            footers: document.querySelectorAll("footer").length,
            horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 2,
            activeHub: document.querySelectorAll("[data-hub-link].active").length
        }))()`);
        check(`${path} loads`, info.title.includes(expected), info.title);
        check(`${path} has six Hub links`, info.hubLinks === 6, String(info.hubLinks));
        check(`${path} keeps navbar and footer`, info.navbars === 1 && info.footers === 1);
        check(`${path} has no desktop horizontal overflow`, !info.horizontalOverflow);
        if (!["index.html", "how-it-works.html", "login.html", "register.html"].includes(path)) {
            check(`${path} highlights active Hub item`, info.activeHub === 1, String(info.activeHub));
        }
        check(`${path} has no console exceptions`, pageErrors.length === 0, pageErrors.join(" | "));
    }

    await testNavigation();
    await testThreatIntelligence();
    await testSimulator();
    await testCtf();
    await testLearning();
    await testQuiz();
    await testPlayground();
    await testExistingPagesAndMobile();

    console.log(JSON.stringify({
        passed: results.filter((item) => item.passed).length,
        failed: results.filter((item) => !item.passed).length
    }));
    ws.close();
}

main().catch((error) => {
    console.error(error.stack || error);
    if (ws) {
        ws.close();
    }
    process.exitCode = 1;
});
