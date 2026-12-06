/*
 * CyberLens — CTF Challenges
 * Toàn bộ thử thách và kiểm tra flag chạy cục bộ. Không có backend.
 */
(function () {
    "use strict";

    const TOOL = window.CyberLens;
    if (!TOOL) {
        return;
    }

    const CTF_KEY = TOOL.STORAGE_KEYS.ctf;

    const CHALLENGES = [
        {
            id: "net-port-map",
            title: "Port by Numbers",
            category: "network",
            difficulty: "beginner",
            points: 50,
            flag: "cyberlens{ssh_dns_https}",
            brief: "A network team gives you a short list of familiar ports:\n\n22, 53, 443\n\nIdentify the service names and combine them in this format: ssh_dns_https. Put the result inside cyberlens{...}.",
            objective: "Flag format: cyberlens{three_service_names}",
            hint: "22 is the secure remote shell, 53 resolves domain names, and 443 carries encrypted web traffic.",
            explanation: "SSH commonly uses port 22, DNS uses 53, and HTTPS uses 443. Recognising standard ports is useful during an authorized network review, but services can be moved to non-standard ports."
        },
        {
            id: "net-subnet-hosts",
            title: "Subnet Boundary",
            category: "network",
            difficulty: "intermediate",
            points: 100,
            flag: "cyberlens{30}",
            brief: "A lab network uses 192.168.10.0/26. How many usable IPv4 host addresses are available after reserving the network and broadcast addresses?\n\nSubmit the number inside cyberlens{...}.",
            objective: "Example format: cyberlens{number}",
            hint: "A /26 leaves 6 host bits. That gives 2^6 total addresses, minus two reserved addresses.",
            explanation: "A /26 has 32 addresses. Removing the network and broadcast addresses leaves 30 usable host addresses. In general, usable hosts = 2^(32-prefix) − 2 for IPv4 subnetworks."
        },
        {
            id: "net-rule-order",
            title: "Rule Order Matters",
            category: "network",
            difficulty: "advanced",
            points: 200,
            flag: "cyberlens{block_10.0.0.5}",
            brief: "A firewall evaluates these rules from top to bottom:\n\n1. ALLOW TCP any → 10.0.0.5:22\n2. BLOCK TCP any → 10.0.0.5:80\n3. ALLOW TCP any → 10.0.0.6:80\n\nA TCP packet is sent to 10.0.0.5:80. Which IP address is blocked by the first matching rule?\n\nSubmit: cyberlens{block_10.0.0.5}",
            objective: "Flag format: cyberlens{block_ip_address}",
            hint: "The packet destination does not match rule 1. Look at rule 2 before considering rule 3.",
            explanation: "Rule 2 matches first for traffic to 10.0.0.5 on port 80, so the packet is blocked. Rule order is critical: a broad rule placed too high can shadow a more specific rule below it."
        },
        {
            id: "web-cookie-clue",
            title: "Cookie Clue",
            category: "web",
            difficulty: "beginner",
            points: 50,
            flag: "cyberlens{session_lab}",
            brief: "A lab response includes this header:\n\nSet-Cookie: lab_session=Y3liZXJsZW5ze3Nlc3Npb25fbGFifQ==\n\nThe value after lab_session= is Base64. Decode it to find the flag.",
            objective: "Submit the decoded cyberlens{...} value.",
            hint: "Base64 is an encoding, not encryption. A browser console or a Base64 decoder can reveal the original text.",
            explanation: "The value decodes to cyberlens{session_lab}. Cookie values often contain encoded data, not secrets. Sensitive session identifiers should be random, protected with Secure and HttpOnly flags, and never exposed in lessons or logs."
        },
        {
            id: "web-robots-path",
            title: "The Forbidden Path",
            category: "web",
            difficulty: "intermediate",
            points: 100,
            flag: "cyberlens{old_admin}",
            brief: "A practice site publishes this robots.txt line:\n\nDisallow: /old-admin/\n\nThe directory name is not meant to protect data. Convert the path name to lowercase, remove the slashes, and replace the hyphen with an underscore. Place the result inside cyberlens{...}.",
            objective: "Flag format: cyberlens{name}",
            hint: "The word is “old-admin”. Lowercase it and remove punctuation: oldadmin is not the intended spelling—keep the underscore where the hyphen was.",
            explanation: "The answer is cyberlens{old_admin}. robots.txt is a crawling preference, not an access-control mechanism. A path listed there may still be publicly reachable, so authorization must be enforced by the application."
        },
        {
            id: "web-output-encoding",
            title: "Reflected Input",
            category: "web",
            difficulty: "advanced",
            points: 200,
            flag: "cyberlens{output_encoding}",
            brief: "A lab search page reflects the q parameter into HTML:\n\n?q=<script>alert(1)</script>\n\nThe page is vulnerable to cross-site scripting. What is the primary output-side defense called?\n\nSubmit: cyberlens{output_encoding}",
            objective: "Flag format: cyberlens{two_words}",
            hint: "Do not just remove < and >. Encode data for the exact output context so the browser displays it as text, not executable markup.",
            explanation: "Output encoding (context-aware escaping) prevents untrusted data from becoming executable HTML or JavaScript. Input validation and Content Security Policy can reduce risk, but encoding at the output boundary is the primary defense against reflected XSS. Nothing should be tested on third-party sites without permission."
        },
        {
            id: "linux-pwd",
            title: "Where Are You?",
            category: "linux",
            difficulty: "beginner",
            points: 50,
            flag: "cyberlens{/var/log}",
            brief: "A terminal starts in /home/student. The user runs:\n\ncd /var/log\npwd\n\nWhat absolute path does pwd print?\n\nSubmit it inside cyberlens{...}.",
            objective: "Flag format: cyberlens{/absolute/path}",
            hint: "pwd means “print working directory”. cd changes to the exact absolute path shown.",
            explanation: "The answer is cyberlens{/var/log}. An absolute path starts at the filesystem root (/). pwd prints the current working directory, which helps you confirm where a command will operate."
        },
        {
            id: "linux-permissions",
            title: "Read the Permissions",
            category: "linux",
            difficulty: "intermediate",
            points: 100,
            flag: "cyberlens{750}",
            brief: "A file has permissions rwxr-x---.\n\nConvert this symbolic mode to its three-digit octal form.\n\nSubmit: cyberlens{750}",
            objective: "Flag format: cyberlens{three_digits}",
            hint: "Each permission triad is worth: read=4, write=2, execute=1. Add the values for owner, group, and others.",
            explanation: "rwx = 7 for the owner, r-x = 5 for the group, and --- = 0 for others. The mode is 750. Least privilege means granting only the access each user or role actually needs."
        },
        {
            id: "linux-log-count",
            title: "Count the Failures",
            category: "linux",
            difficulty: "advanced",
            points: 200,
            flag: "cyberlens{5}",
            brief: "A lab log contains these SSH authentication failures:\n\nFeb 10 10:01:04 host sshd[411]: Failed password for student from 203.0.113.9\nFeb 10 10:01:08 host sshd[411]: Failed password for student from 203.0.113.9\nFeb 10 10:02:11 host sshd[412]: Failed password for admin from 203.0.113.9\nFeb 10 10:02:19 host sshd[412]: Failed password for admin from 203.0.113.9\nFeb 10 10:03:02 host sshd[413]: Failed password for root from 203.0.113.9\n\nHow many failed password events came from 203.0.113.9?\n\nSubmit: cyberlens{number}",
            objective: "Flag format: cyberlens{count}",
            hint: "Count every line containing “Failed password” for that source address.",
            explanation: "The answer is cyberlens{5}. In a real investigation you would also check the full time range, successful logins, service configuration, MFA events, and whether the source was expected—without taking action against a third party."
        },
        {
            id: "crypto-caesar",
            title: "Three Steps Back",
            category: "crypto",
            difficulty: "beginner",
            points: 50,
            flag: "cyberlens{crypto}",
            brief: "A three-letter Caesar shift was applied to the word:\n\nFUBSWR\n\nShift every letter back by 3 places to recover the plaintext. Place the lowercase word inside cyberlens{...}.",
            objective: "Flag format: cyberlens{plaintext}",
            hint: "F → C, U → R, B → Y. Continue the same backwards shift for each letter.",
            explanation: "The answer is cyberlens{crypto}. A Caesar cipher is a historical substitution cipher and is not secure for modern communication. Modern systems use authenticated encryption such as AES-GCM."
        },
        {
            id: "crypto-base64",
            title: "Encoding Is Not Encryption",
            category: "crypto",
            difficulty: "intermediate",
            points: 100,
            flag: "cyberlens{base64_is_fun}",
            brief: "Decode this Base64 string:\n\nY3liZXJsZW5ze2Jhc2U2NF9pc19mdW59\n\nThe result is already the full flag. Submit it exactly.",
            objective: "Flag format: cyberlens{...}",
            hint: "Base64 represents bytes with printable characters. It can be reversed by anyone; it provides no secrecy.",
            explanation: "The decoded value is cyberlens{base64_is_fun}. Base64 is useful for transporting binary data, but it is reversible encoding. It must never be treated as encryption or used to hide passwords."
        },
        {
            id: "crypto-xor",
            title: "Single-Byte XOR",
            category: "crypto",
            difficulty: "advanced",
            points: 200,
            flag: "cyberlens{xor_lab}",
            brief: "A teaching sample uses a single-byte XOR key of 0x2A.\n\nCiphertext (hex):\n4953484f58464f44595152455875464b4857\n\nXOR each ciphertext byte with 0x2A to recover the flag.",
            objective: "Submit the complete cyberlens{...} plaintext.",
            hint: "Each pair of hexadecimal characters is one byte. For example, 0x49 XOR 0x2A = 0x63, which is the character “c”.",
            explanation: "The plaintext is cyberlens{xor_lab}. Single-byte XOR is easy to brute-force when plaintext statistics are known, so it is only useful as a learning exercise, never for protecting real data."
        }
    ];

    const CATEGORY_META = {
        network: { label: "Network", icon: "bi-diagram-3" },
        web: { label: "Web", icon: "bi-window" },
        linux: { label: "Linux & CLI", icon: "bi-terminal" },
        crypto: { label: "Cryptography", icon: "bi-key" }
    };

    const state = {
        solved: {},
        hints: {},
        selectedId: "",
        category: "all",
        difficulty: "all",
        search: "",
        lastSolvedAt: ""
    };

    const elements = {
        playerName: document.getElementById("ctf-player-name"),
        saveName: document.getElementById("ctf-save-name"),
        resetProgress: document.getElementById("ctf-reset-progress"),
        points: document.getElementById("ctf-points"),
        pointsTotal: document.getElementById("ctf-points-total"),
        solved: document.getElementById("ctf-solved"),
        completion: document.getElementById("ctf-completion"),
        hintCount: document.getElementById("ctf-hint-count"),
        progress: document.getElementById("ctf-progress"),
        progressBar: document.getElementById("ctf-progress-bar"),
        progressText: document.getElementById("ctf-progress-text"),
        categoryFilter: document.getElementById("ctf-category-filter"),
        difficultyFilter: document.getElementById("ctf-difficulty-filter"),
        search: document.getElementById("ctf-search"),
        clearFilters: document.getElementById("ctf-clear-filters"),
        resultCount: document.getElementById("ctf-result-count"),
        challengeList: document.getElementById("ctf-challenge-list"),
        detailBody: document.getElementById("ctf-detail-body"),
        leaderboardBody: document.getElementById("ctf-leaderboard-body")
    };

    function totalPoints() {
        return CHALLENGES.reduce((sum, challenge) => sum + challenge.points, 0);
    }

    function loadState() {
        state.solved = {};
        state.hints = {};
        const saved = TOOL.readStorage(CTF_KEY, {});
        if (saved && typeof saved === "object") {
            if (saved.solved && typeof saved.solved === "object") {
                Object.entries(saved.solved).forEach(([id, value]) => {
                    if (CHALLENGES.some((challenge) => challenge.id === id) && value && value.solvedAt) {
                        state.solved[id] = {
                            solvedAt: String(value.solvedAt),
                            points: Number(value.points) || 0,
                            hintUsed: Boolean(value.hintUsed)
                        };
                    }
                });
            }
            if (saved.hints && typeof saved.hints === "object") {
                Object.keys(saved.hints).forEach((id) => {
                    if (CHALLENGES.some((challenge) => challenge.id === id)) {
                        state.hints[id] = true;
                    }
                });
            }
            if (typeof saved.selectedId === "string") {
                state.selectedId = saved.selectedId;
            }
        }
    }

    function saveState() {
        TOOL.writeStorage(CTF_KEY, {
            solved: state.solved,
            hints: state.hints,
            selectedId: state.selectedId,
            updatedAt: new Date().toISOString()
        });
    }

    function getScore() {
        return Object.values(state.solved).reduce((sum, entry) => sum + (Number(entry.points) || 0), 0);
    }

    function lastSolvedDate() {
        const dates = Object.values(state.solved)
            .map((entry) => new Date(entry.solvedAt))
            .filter((date) => !Number.isNaN(date.getTime()))
            .sort((a, b) => b - a);
        return dates.length ? dates[0] : null;
    }

    function renderStats() {
        const solvedCount = Object.keys(state.solved).length;
        const score = getScore();
        const percent = Math.round((solvedCount / CHALLENGES.length) * 100);
        const hintTotal = Object.keys(state.hints).length;
        elements.points.textContent = score.toLocaleString("en");
        elements.pointsTotal.textContent = `of ${totalPoints().toLocaleString("en")}`;
        elements.solved.textContent = String(solvedCount);
        elements.completion.textContent = `${percent}%`;
        elements.hintCount.textContent = `${hintTotal} hint${hintTotal === 1 ? "" : "s"} used`;
        elements.progressBar.style.width = `${percent}%`;
        elements.progress.setAttribute("aria-valuenow", String(percent));
        elements.progressText.textContent = `${solvedCount} / ${CHALLENGES.length}`;
    }

    function renderLeaderboard() {
        const profile = TOOL.getLearnerProfile();
        const solvedCount = Object.keys(state.solved).length;
        const lastDate = lastSolvedDate();
        elements.leaderboardBody.innerHTML = `
            <tr>
                <td><span class="leaderboard-rank">#1</span></td>
                <td>
                    <strong class="d-block">${TOOL.escapeHtml(profile.name)}</strong>
                    <span class="hub-small hub-muted">This browser</span>
                </td>
                <td class="hub-mono">${getScore().toLocaleString("en")}</td>
                <td>${solvedCount} / ${CHALLENGES.length}</td>
                <td>${lastDate ? TOOL.escapeHtml(TOOL.formatDateTime(lastDate)) : '<span class="hub-muted">No solves yet</span>'}</td>
            </tr>`;
    }

    function filteredChallenges() {
        const query = state.search.trim().toLowerCase();
        return CHALLENGES.filter((challenge) => {
            if (state.category !== "all" && challenge.category !== state.category) {
                return false;
            }
            if (state.difficulty !== "all" && challenge.difficulty !== state.difficulty) {
                return false;
            }
            if (query) {
                const haystack = `${challenge.title} ${challenge.brief} ${CATEGORY_META[challenge.category].label}`.toLowerCase();
                if (!haystack.includes(query)) {
                    return false;
                }
            }
            return true;
        });
    }

    function difficultyBadge(difficulty) {
        return `<span class="hub-badge hub-badge--${difficulty}">${TOOL.escapeHtml(difficulty)}</span>`;
    }

    function renderChallengeList() {
        const challenges = filteredChallenges();
        elements.resultCount.textContent = `Showing ${challenges.length} of ${CHALLENGES.length} challenges`;
        elements.challengeList.innerHTML = challenges.length
            ? challenges.map((challenge) => {
                const solved = Boolean(state.solved[challenge.id]);
                const category = CATEGORY_META[challenge.category];
                return `
                    <button class="ctf-challenge${solved ? " is-solved" : ""}${state.selectedId === challenge.id ? " is-active" : ""}"
                            type="button" data-challenge-id="${TOOL.escapeHtml(challenge.id)}">
                        <div class="ctf-challenge-head">
                            <div>
                                <h3>${TOOL.escapeHtml(challenge.title)}</h3>
                                <p>${TOOL.escapeHtml(challenge.brief.split("\n")[0])}</p>
                            </div>
                            ${solved ? '<span class="hub-chip hub-chip--accent"><i class="bi bi-check2" aria-hidden="true"></i> Solved</span>' : ""}
                        </div>
                        <div class="ctf-challenge-meta">
                            <span class="hub-chip"><i class="bi ${category.icon}" aria-hidden="true"></i> ${TOOL.escapeHtml(category.label)}</span>
                            ${difficultyBadge(challenge.difficulty)}
                            <span class="hub-chip hub-chip--cyan">${challenge.points} pts</span>
                        </div>
                    </button>`;
            }).join("")
            : '<div class="hub-empty"><i class="bi bi-search" aria-hidden="true"></i><p>No challenges match these filters.</p></div>';
    }

    function renderDetail() {
        const challenge = CHALLENGES.find((item) => item.id === state.selectedId);
        if (!challenge) {
            elements.detailBody.innerHTML = `
                <div class="hub-empty">
                    <i class="bi bi-flag" aria-hidden="true"></i>
                    <p>Select a challenge from the list to begin.</p>
                </div>`;
            return;
        }

        const category = CATEGORY_META[challenge.category];
        const solved = Boolean(state.solved[challenge.id]);
        const hintVisible = Boolean(state.hints[challenge.id]);
        const solvedEntry = state.solved[challenge.id];
        elements.detailBody.innerHTML = `
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span class="hub-chip"><i class="bi ${category.icon}" aria-hidden="true"></i> ${TOOL.escapeHtml(category.label)}</span>
                ${difficultyBadge(challenge.difficulty)}
                <span class="hub-chip hub-chip--cyan">${challenge.points} pts</span>
                ${solved ? '<span class="hub-chip hub-chip--accent"><i class="bi bi-check2-circle" aria-hidden="true"></i> Solved</span>' : ""}
            </div>
            <h3 class="h5">${TOOL.escapeHtml(challenge.title)}</h3>
            <p class="hub-small hub-muted" style="white-space:pre-line">${TOOL.escapeHtml(challenge.brief)}</p>
            <div class="hub-notice mb-3">
                <i class="bi bi-crosshair" aria-hidden="true"></i>
                <span>${TOOL.escapeHtml(challenge.objective)}</span>
            </div>
            ${solved ? `
                <div class="ctf-feedback ctf-feedback--success">
                    <strong><i class="bi bi-check2-circle" aria-hidden="true"></i> Challenge solved.</strong>
                    ${solvedEntry ? ` Recorded ${TOOL.escapeHtml(TOOL.formatDateTime(solvedEntry.solvedAt))}.` : ""}
                </div>
            ` : `
                <form id="ctf-flag-form" novalidate>
                    <label class="hub-form-label" for="ctf-flag-input">Submit flag</label>
                    <div class="ctf-flag-row">
                        <input class="form-control hub-form-control" id="ctf-flag-input" type="text"
                               autocomplete="off" spellcheck="false" placeholder="cyberlens{...}" required>
                        <button class="btn btn-accent" type="submit">Submit flag</button>
                    </div>
                </form>
            `}
            <div class="d-flex flex-wrap gap-2 mt-3">
                <button class="btn btn-hub-ghost btn-sm" type="button" id="ctf-show-hint">
                    <i class="bi bi-lightbulb" aria-hidden="true"></i>
                    ${hintVisible ? "Hide hint" : "Reveal hint"}
                </button>
            </div>
            <div id="ctf-hint" class="${hintVisible ? "ctf-hint mt-2" : "is-hidden"}">
                <strong>Hint:</strong> ${TOOL.escapeHtml(challenge.hint)}
            </div>
            <div class="mt-3" id="ctf-feedback" aria-live="polite"></div>
            ${solved ? `
                <hr class="hub-divider">
                <p class="hub-form-label mb-1">Why this works</p>
                <p class="hub-small hub-muted mb-0">${TOOL.escapeHtml(challenge.explanation)}</p>
            ` : ""}`;
    }

    function bindDetailEvents() {
        elements.detailBody.addEventListener("click", (event) => {
            if (!event.target.closest("#ctf-show-hint")) {
                return;
            }
            const challenge = CHALLENGES.find((item) => item.id === state.selectedId);
            if (!challenge) {
                return;
            }
            if (!state.hints[challenge.id]) {
                state.hints[challenge.id] = true;
                saveState();
                renderStats();
                TOOL.notify("Hint revealed. It remains available for this challenge.", "info");
            } else {
                delete state.hints[challenge.id];
                saveState();
                renderStats();
            }
            renderDetail();
        });

        elements.detailBody.addEventListener("submit", (event) => {
            if (event.target.id !== "ctf-flag-form") {
                return;
            }
            event.preventDefault();
            submitFlag();
        });
    }

    function submitFlag() {
        const challenge = CHALLENGES.find((item) => item.id === state.selectedId);
        if (!challenge) {
            return;
        }
        if (state.solved[challenge.id]) {
            TOOL.notify("This challenge is already solved.", "info");
            return;
        }
        const input = document.getElementById("ctf-flag-input");
        if (!input) {
            return;
        }
        const answer = TOOL.normalizeFlag(input.value);
        if (!answer) {
            input.classList.add("is-invalid");
            return;
        }
        input.classList.remove("is-invalid");

        if (answer === TOOL.normalizeFlag(challenge.flag)) {
            state.solved[challenge.id] = {
                solvedAt: new Date().toISOString(),
                points: challenge.points,
                hintUsed: Boolean(state.hints[challenge.id])
            };
            state.lastSolvedAt = new Date().toISOString();
            saveState();
            renderStats();
            renderChallengeList();
            renderLeaderboard();
            renderDetail();
            const feedback = document.getElementById("ctf-feedback");
            if (feedback) {
                feedback.innerHTML = `
                    <div class="ctf-feedback ctf-feedback--success">
                        Correct. The explanation is now visible below.
                    </div>`;
            }
            TOOL.notify(`Flag accepted — ${challenge.points} points added.`, "info");
        } else {
            const feedback = document.getElementById("ctf-feedback");
            if (feedback) {
                feedback.innerHTML = `
                    <div class="ctf-feedback ctf-feedback--error">
                        That flag did not match. Check the required format, then try the hint if needed.
                    </div>`;
            }
            input.select();
        }
    }

    function bindFilters() {
        elements.categoryFilter.addEventListener("change", () => {
            state.category = elements.categoryFilter.value;
            renderChallengeList();
        });
        elements.difficultyFilter.addEventListener("change", () => {
            state.difficulty = elements.difficultyFilter.value;
            renderChallengeList();
        });
        elements.search.addEventListener("input", () => {
            state.search = elements.search.value;
            renderChallengeList();
        });
        elements.clearFilters.addEventListener("click", () => {
            state.category = "all";
            state.difficulty = "all";
            state.search = "";
            elements.categoryFilter.value = "all";
            elements.difficultyFilter.value = "all";
            elements.search.value = "";
            renderChallengeList();
        });

        elements.challengeList.addEventListener("click", (event) => {
            const button = event.target.closest("[data-challenge-id]");
            if (!button) {
                return;
            }
            state.selectedId = button.dataset.challengeId;
            saveState();
            renderChallengeList();
            renderDetail();
            if (window.matchMedia("(max-width: 991.98px)").matches) {
                document.getElementById("ctf-detail-title").scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    function bindProfile() {
        const profile = TOOL.getLearnerProfile();
        elements.playerName.value = profile.name;
        elements.saveName.addEventListener("click", () => {
            const savedName = TOOL.setLearnerName(elements.playerName.value);
            elements.playerName.value = savedName;
            renderLeaderboard();
            TOOL.notify(`Display name saved as “${savedName}”.`, "info");
        });
        elements.playerName.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                elements.saveName.click();
            }
        });
        elements.resetProgress.addEventListener("click", () => {
            if (!window.confirm("Reset every solved challenge and hint in this browser?")) {
                return;
            }
            state.solved = {};
            state.hints = {};
            state.selectedId = "";
            saveState();
            renderStats();
            renderLeaderboard();
            renderChallengeList();
            renderDetail();
            TOOL.notify("CTF progress reset.", "info");
        });
    }

    loadState();
    elements.pointsTotal.textContent = `of ${totalPoints().toLocaleString("en")}`;
    bindProfile();
    bindFilters();
    bindDetailEvents();
    renderStats();
    renderLeaderboard();
    renderChallengeList();
    renderDetail();
})();
