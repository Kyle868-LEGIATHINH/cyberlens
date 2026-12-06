/*
 * CyberLens — Cybersecurity Quiz
 * Ngân hàng câu hỏi cục bộ, trộn câu hỏi/đáp án, lưu lịch sử bằng localStorage.
 */
(function () {
    "use strict";

    const TOOL = window.CyberLens;
    if (!TOOL) {
        return;
    }

    const QUIZ_KEY = TOOL.STORAGE_KEYS.quiz;
    const TOPIC_LABELS = {
        networking: "Networking",
        linux: "Linux",
        "ethical-hacking": "Ethical hacking",
        "security-tools": "Security tools"
    };
    const DIFFICULTY_LABELS = {
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced"
    };

    const QUESTIONS = [
        {
            id: "net-b-1",
            topic: "networking",
            difficulty: "beginner",
            prompt: "Which TCP port is used by HTTPS by default?",
            options: ["21", "22", "80", "443"],
            answerIndex: 3,
            explanation: "HTTPS uses TCP port 443 by default. Port 80 is normally plain HTTP, 22 is SSH, and 21 is FTP control."
        },
        {
            id: "net-b-2",
            topic: "networking",
            difficulty: "beginner",
            prompt: "Which device forwards packets between different IP networks?",
            options: ["Router", "Switch", "Hub", "Repeater"],
            answerIndex: 0,
            explanation: "A router chooses a path between networks. A switch mostly forwards frames within a local network, while a hub and repeater operate at lower layers without routing decisions."
        },
        {
            id: "net-i-1",
            topic: "networking",
            difficulty: "intermediate",
            prompt: "How many usable IPv4 host addresses are available in a /27 subnet?",
            options: ["30", "32", "62", "126"],
            answerIndex: 0,
            explanation: "A /27 contains 32 addresses. Subtract the network and broadcast addresses, leaving 30 usable host addresses."
        },
        {
            id: "net-i-2",
            topic: "networking",
            difficulty: "intermediate",
            prompt: "Which transport protocol is connectionless and commonly used for DNS queries?",
            options: ["TCP", "UDP", "ICMP", "ARP"],
            answerIndex: 1,
            explanation: "DNS commonly uses UDP port 53 for ordinary queries because it is lightweight and connectionless. DNS can use TCP for larger responses or zone transfers."
        },
        {
            id: "net-a-1",
            topic: "networking",
            difficulty: "advanced",
            prompt: "A firewall evaluates rules top to bottom. Rule 1 blocks TCP to 10.0.0.5:80. Rule 2 allows TCP to 10.0.0.5:80. What happens to a packet to 10.0.0.5:80?",
            options: ["Allowed by rule 2", "Blocked by rule 1", "Dropped by default deny", "Forwarded to rule 3"],
            answerIndex: 1,
            explanation: "The first matching rule wins. Rule 1 matches before rule 2 can be considered, so the packet is blocked. Rule order can create unintended shadowing."
        },
        {
            id: "net-a-2",
            topic: "networking",
            difficulty: "advanced",
            prompt: "A packet starts with TTL 64 and arrives with TTL 61. How many router hops did it traverse?",
            options: ["1", "2", "3", "4"],
            answerIndex: 2,
            explanation: "Each router that forwards an IPv4 packet normally decreases TTL by one. A drop from 64 to 61 means three hops."
        },
        {
            id: "linux-b-1",
            topic: "linux",
            difficulty: "beginner",
            prompt: "What does the pwd command display?",
            options: ["The current working directory", "The current user name", "Open network ports", "The last command"],
            answerIndex: 0,
            explanation: "pwd stands for print working directory. It displays the absolute path of the directory the shell is currently using."
        },
        {
            id: "linux-b-2",
            topic: "linux",
            difficulty: "beginner",
            prompt: "Which command creates a new directory?",
            options: ["touch", "mkdir", "cat", "pwd"],
            answerIndex: 1,
            explanation: "mkdir creates a directory. touch commonly creates an empty file or updates a file timestamp; cat displays file content."
        },
        {
            id: "linux-i-1",
            topic: "linux",
            difficulty: "intermediate",
            prompt: "Which symbolic permission set is equivalent to chmod 750?",
            options: ["rwxr-x---", "rwxrwxrwx", "rw-r--r--", "rwx---rwx"],
            answerIndex: 0,
            explanation: "7 = rwx for the owner, 5 = r-x for the group, and 0 = no permissions for others. The result is rwxr-x---."
        },
        {
            id: "linux-i-2",
            topic: "linux",
            difficulty: "intermediate",
            prompt: "What does grep \"failed\" auth.log do?",
            options: ["Deletes failed log lines", "Prints lines containing failed", "Counts only successful logins", "Encrypts auth.log"],
            answerIndex: 1,
            explanation: "grep filters text and prints matching lines by default. The pattern is case-sensitive unless you add an option such as -i."
        },
        {
            id: "linux-a-1",
            topic: "linux",
            difficulty: "advanced",
            prompt: "Which find command lists regular files with the setuid bit set?",
            options: ["find / -perm -4000 -type f 2>/dev/null", "ls -la /etc/passwd", "cat /var/log/syslog", "pwd -P"],
            answerIndex: 0,
            explanation: "The permission test -4000 matches the setuid bit, and -type f limits results to regular files. Redirecting stderr is a common way to hide permission-denied noise during a review."
        },
        {
            id: "linux-a-2",
            topic: "linux",
            difficulty: "advanced",
            prompt: "Which command is designed to show TCP sockets that are listening on a Linux host?",
            options: ["ss -ltnp", "pwd", "cat /etc/passwd", "chmod 750 file"],
            answerIndex: 0,
            explanation: "ss can display socket statistics. The -l option shows listening sockets, -t limits output to TCP, -n avoids name resolution, and -p may show the owning process when permissions allow."
        },
        {
            id: "eth-b-1",
            topic: "ethical-hacking",
            difficulty: "beginner",
            prompt: "What must you have before testing any system that you do not own?",
            options: ["A faster computer", "Written authorization and a clear scope", "A public IP address", "A social media account"],
            answerIndex: 1,
            explanation: "Authorization and scope are essential. Even a harmless scan can violate policy or law when it is not explicitly permitted."
        },
        {
            id: "eth-b-2",
            topic: "ethical-hacking",
            difficulty: "beginner",
            prompt: "Which part of the CIA triad focuses on keeping a service available to legitimate users?",
            options: ["Confidentiality", "Integrity", "Availability", "Anonymity"],
            answerIndex: 2,
            explanation: "Availability means legitimate users can access systems and data when needed. Confidentiality concerns disclosure, and integrity concerns unauthorized or undetected changes."
        },
        {
            id: "eth-i-1",
            topic: "ethical-hacking",
            difficulty: "intermediate",
            prompt: "What is Nmap primarily used for during an authorized assessment?",
            options: ["Discovering hosts, ports, and services", "Editing spreadsheets", "Recovering deleted photos", "Writing database backups"],
            answerIndex: 0,
            explanation: "Nmap maps hosts and services by sending probes and interpreting responses. It should only be used on systems and networks covered by explicit authorization."
        },
        {
            id: "eth-i-2",
            topic: "ethical-hacking",
            difficulty: "intermediate",
            prompt: "What is the primary defence against SQL injection?",
            options: ["Parameterized queries", "Longer table names", "Hiding the login page", "Client-side JavaScript only"],
            answerIndex: 0,
            explanation: "Parameterized queries separate SQL code from data values, preventing user input from changing the query structure. Validation and least privilege add further defence."
        },
        {
            id: "eth-a-1",
            topic: "ethical-hacking",
            difficulty: "advanced",
            prompt: "Which item belongs in rules of engagement for a penetration test?",
            options: ["Only the tester's favourite tools", "Scope, timing, prohibited actions, and contacts", "Public exploit links", "A list of unrelated targets"],
            answerIndex: 1,
            explanation: "Rules of engagement define exactly what may be tested, when, by whom, what is prohibited, and who to contact if something goes wrong. They protect both the client and the tester."
        },
        {
            id: "eth-a-2",
            topic: "ethical-hacking",
            difficulty: "advanced",
            prompt: "How should sensitive evidence from an assessment be handled?",
            options: ["Post it publicly for verification", "Redact secrets and store only what is necessary", "Share credentials with the whole team", "Keep every copy forever"],
            answerIndex: 1,
            explanation: "Evidence should be minimized, protected, and accurately recorded. Credentials, personal data, and unrelated third-party information should be redacted when they are not needed to explain a finding."
        },
        {
            id: "tools-b-1",
            topic: "security-tools",
            difficulty: "beginner",
            prompt: "What is the main purpose of a password manager?",
            options: ["Generate and store unique passwords in an encrypted vault", "Scan every open network port", "Replace all antivirus software", "Make passwords public"],
            answerIndex: 0,
            explanation: "A password manager generates, stores, and fills unique credentials. Its vault must be protected with a strong master password and multi-factor authentication where available."
        },
        {
            id: "tools-b-2",
            topic: "security-tools",
            difficulty: "beginner",
            prompt: "What does antivirus software usually look for?",
            options: ["Known malicious signatures and suspicious behaviour", "Only misspelled file names", "Open Wi-Fi networks", "Unused browser tabs"],
            answerIndex: 0,
            explanation: "Antivirus products use signatures, heuristics, behavioural analysis, and reputation data. No scanner catches everything, so updates and layered controls still matter."
        },
        {
            id: "tools-i-1",
            topic: "security-tools",
            difficulty: "intermediate",
            prompt: "Which tool is designed to intercept, inspect, and replay HTTP requests during authorized web testing?",
            options: ["Burp Suite", "Wireshark", "Hashcat", "Gobuster"],
            answerIndex: 0,
            explanation: "Burp Suite is an interception proxy for web application testing. Wireshark captures packets, Hashcat tests password candidates, and Gobuster discovers paths or subdomains."
        },
        {
            id: "tools-i-2",
            topic: "security-tools",
            difficulty: "intermediate",
            prompt: "What does Wireshark primarily do?",
            options: ["Capture and analyze network packets", "Crack every password instantly", "Manage firewall rules automatically", "Create database backups"],
            answerIndex: 0,
            explanation: "Wireshark is a packet analyzer. It can inspect protocols and traffic flow on a network you are authorized to monitor; encrypted payloads may still be unreadable."
        },
        {
            id: "tools-a-1",
            topic: "security-tools",
            difficulty: "advanced",
            prompt: "What is Hashcat commonly used for in an authorized password audit?",
            options: ["Testing password candidates against captured hashes", "Mapping web directories", "Capturing live packets", "Scanning for open UDP ports"],
            answerIndex: 0,
            explanation: "Hashcat is a high-speed password recovery and candidate-testing tool that can use GPUs. It should only be used with hashes you are authorized to audit, and password hashes should be protected."
        },
        {
            id: "tools-a-2",
            topic: "security-tools",
            difficulty: "advanced",
            prompt: "What is OWASP ZAP primarily used for?",
            options: ["Finding web application security issues in authorized tests", "Editing firewall rules on routers", "Recovering deleted disk partitions", "Managing VPN subscriptions"],
            answerIndex: 0,
            explanation: "OWASP ZAP is an open-source web application security scanner and proxy. Findings require interpretation, and testing must stay within written scope."
        }
    ];

    const state = {
        history: [],
        session: null,
        questionIndex: 0,
        score: 0,
        answered: false,
        startedAt: 0,
        topic: "all",
        difficulty: "all"
    };

    const elements = {
        setup: document.getElementById("quiz-setup"),
        setupForm: document.getElementById("quiz-setup-form"),
        topic: document.getElementById("quiz-topic"),
        difficulty: document.getElementById("quiz-difficulty"),
        count: document.getElementById("quiz-count"),
        available: document.getElementById("quiz-available"),
        context: document.getElementById("quiz-context"),
        queryNote: document.getElementById("quiz-query-note"),
        session: document.getElementById("quiz-session"),
        questionTitle: document.getElementById("quiz-question-title"),
        sessionMeta: document.getElementById("quiz-session-meta"),
        sessionScore: document.getElementById("quiz-session-score"),
        progressText: document.getElementById("quiz-progress-text"),
        progress: document.getElementById("quiz-progress"),
        progressBar: document.getElementById("quiz-progress-bar"),
        scoreValue: document.getElementById("quiz-score-value"),
        questionContainer: document.getElementById("quiz-question-container"),
        feedback: document.getElementById("quiz-feedback"),
        next: document.getElementById("quiz-next"),
        quit: document.getElementById("quiz-quit"),
        result: document.getElementById("quiz-result"),
        resultMeta: document.getElementById("quiz-result-meta"),
        resultBadge: document.getElementById("quiz-result-badge"),
        resultScore: document.getElementById("quiz-result-score"),
        resultFraction: document.getElementById("quiz-result-fraction"),
        resultMessage: document.getElementById("quiz-result-message"),
        review: document.getElementById("quiz-review"),
        retry: document.getElementById("quiz-retry"),
        newSettings: document.getElementById("quiz-new-settings"),
        totalSessions: document.getElementById("quiz-total-sessions"),
        bestScore: document.getElementById("quiz-best-score"),
        averageScore: document.getElementById("quiz-average-score"),
        totalCorrect: document.getElementById("quiz-total-correct"),
        totalAnswered: document.getElementById("quiz-total-answered"),
        historyBody: document.getElementById("quiz-history-body"),
        clearHistory: document.getElementById("quiz-clear-history"),
        leaderboardBody: document.getElementById("quiz-leaderboard-body"),
        playerName: document.getElementById("quiz-player-name"),
        saveName: document.getElementById("quiz-save-name")
    };

    function loadHistory() {
        const saved = TOOL.readStorage(QUIZ_KEY, {});
        if (!saved || !Array.isArray(saved.history)) {
            return;
        }
        state.history = saved.history
            .filter((entry) => (
                entry &&
                typeof entry.completedAt === "string" &&
                Number.isFinite(Number(entry.score)) &&
                Number.isFinite(Number(entry.total))
            ))
            .slice(0, 100)
            .map((entry) => ({
                id: String(entry.id || `${entry.completedAt}-${entry.score}`),
                completedAt: entry.completedAt,
                topic: TOPIC_LABELS[entry.topic] ? entry.topic : "all",
                difficulty: DIFFICULTY_LABELS[entry.difficulty] ? entry.difficulty : "all",
                score: Math.max(0, Number(entry.score)),
                total: Math.max(0, Number(entry.total)),
                percent: Math.max(0, Math.min(100, Number(entry.percent) || 0)),
                durationSeconds: Math.max(0, Number(entry.durationSeconds) || 0)
            }));
    }

    function saveHistory() {
        TOOL.writeStorage(QUIZ_KEY, {
            history: state.history.slice(0, 100),
            updatedAt: new Date().toISOString()
        });
    }

    function filteredQuestions() {
        return QUESTIONS.filter((question) => {
            if (state.topic !== "all" && question.topic !== state.topic) {
                return false;
            }
            if (state.difficulty !== "all" && question.difficulty !== state.difficulty) {
                return false;
            }
            return true;
        });
    }

    function currentRequestedCount() {
        return Number(elements.count.value) || 8;
    }

    function updateAvailable() {
        const available = filteredQuestions().length;
        const requested = currentRequestedCount();
        const actual = Math.min(available, requested);
        elements.available.textContent = available
            ? `${available} matching question${available === 1 ? "" : "s"} · this session will use ${actual}`
            : "No questions match these filters";
        elements.available.classList.toggle("text-warning", available < requested);
    }

    function updateSetupContext() {
        const topic = elements.topic.value;
        const difficulty = elements.difficulty.value;
        state.topic = topic;
        state.difficulty = difficulty;
        const topicText = topic === "all" ? "All topics" : TOPIC_LABELS[topic];
        const difficultyText = difficulty === "all" ? "All levels" : DIFFICULTY_LABELS[difficulty];
        elements.context.textContent = `${topicText} · ${difficultyText}`;
        updateAvailable();
    }

    function setVisibleSection(section) {
        elements.setup.classList.toggle("is-hidden", section !== "setup");
        elements.session.classList.toggle("is-hidden", section !== "session");
        elements.result.classList.toggle("is-hidden", section !== "result");
    }

    function startQuiz() {
        state.topic = elements.topic.value;
        state.difficulty = elements.difficulty.value;
        const available = filteredQuestions();
        if (!available.length) {
            TOOL.notify("No questions match these filters. Choose another topic or level.", "warning");
            return;
        }
        const requested = currentRequestedCount();
        const count = Math.min(available.length, requested);
        const selected = TOOL.shuffle(available).slice(0, count).map((question) => ({
            ...question,
            sessionOptions: TOOL.shuffle(question.options.map((text, index) => ({
                text,
                correct: index === question.answerIndex
            })))
        }));

        state.session = {
            questions: selected,
            answers: [],
            topic: state.topic,
            difficulty: state.difficulty
        };
        state.questionIndex = 0;
        state.score = 0;
        state.answered = false;
        state.startedAt = Date.now();
        elements.next.classList.add("is-hidden");
        setVisibleSection("session");
        renderQuestion();
        elements.session.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderQuestion() {
        const session = state.session;
        if (!session) {
            return;
        }
        const question = session.questions[state.questionIndex];
        if (!question) {
            finishQuiz();
            return;
        }
        state.answered = false;
        const total = session.questions.length;
        const percent = Math.round((state.questionIndex / total) * 100);
        elements.questionTitle.textContent = `Question ${state.questionIndex + 1}`;
        elements.sessionMeta.textContent = `${TOPIC_LABELS[question.topic]} · ${DIFFICULTY_LABELS[question.difficulty]}`;
        elements.sessionScore.textContent = `${state.score} point${state.score === 1 ? "" : "s"}`;
        elements.progressText.textContent = `${state.questionIndex + 1} / ${total}`;
        elements.progressBar.style.width = `${percent}%`;
        elements.progress.setAttribute("aria-valuenow", String(percent));
        elements.scoreValue.textContent = String(state.score);
        elements.feedback.innerHTML = "";
        elements.next.classList.add("is-hidden");
        elements.next.innerHTML = state.questionIndex === total - 1
            ? 'Finish quiz <i class="bi bi-check2-circle" aria-hidden="true"></i>'
            : 'Next question <i class="bi bi-arrow-right" aria-hidden="true"></i>';

        elements.questionContainer.innerHTML = `
            <p class="h6 mb-3">${TOOL.escapeHtml(question.prompt)}</p>
            <div class="quiz-options" id="quiz-options">
                ${question.sessionOptions.map((option, index) => `
                    <button class="quiz-option" type="button" data-answer-index="${index}">
                        <span class="quiz-option-key">${String.fromCharCode(65 + index)}</span>
                        <span>${TOOL.escapeHtml(option.text)}</span>
                    </button>`).join("")}
            </div>`;
    }

    function answerQuestion(selectedIndex) {
        if (state.answered || !state.session) {
            return;
        }
        const question = state.session.questions[state.questionIndex];
        const selected = question.sessionOptions[selectedIndex];
        if (!selected) {
            return;
        }
        state.answered = true;
        const correct = Boolean(selected.correct);
        if (correct) {
            state.score += 1;
        }
        const correctOption = question.sessionOptions.find((option) => option.correct);
        state.session.answers.push({
            questionId: question.id,
            prompt: question.prompt,
            selectedText: selected.text,
            correctText: correctOption ? correctOption.text : "",
            correct,
            explanation: question.explanation
        });

        document.querySelectorAll("#quiz-options .quiz-option").forEach((button) => {
            const index = Number(button.dataset.answerIndex);
            const option = question.sessionOptions[index];
            button.disabled = true;
            if (option.correct) {
                button.classList.add("is-correct");
            }
            if (index === selectedIndex && !option.correct) {
                button.classList.add("is-incorrect");
            }
        });

        elements.scoreValue.textContent = String(state.score);
        elements.sessionScore.textContent = `${state.score} point${state.score === 1 ? "" : "s"}`;
        elements.feedback.innerHTML = `
            <div class="quiz-explanation">
                <strong class="${correct ? "text-accent" : "text-danger"}">
                    ${correct ? "Correct." : "Not quite."}
                </strong>
                ${!correct && correctOption ? ` The correct answer is “${TOOL.escapeHtml(correctOption.text)}”.` : ""}
                ${TOOL.escapeHtml(question.explanation)}
            </div>`;
        elements.next.classList.remove("is-hidden");
        elements.next.focus();
    }

    function nextQuestion() {
        if (!state.session || !state.answered) {
            return;
        }
        if (state.questionIndex >= state.session.questions.length - 1) {
            finishQuiz();
            return;
        }
        state.questionIndex += 1;
        renderQuestion();
    }

    function finishQuiz() {
        if (!state.session) {
            return;
        }
        const answers = state.session.answers;
        const total = state.session.questions.length;
        const score = answers.filter((answer) => answer.correct).length;
        const percent = total ? Math.round((score / total) * 100) : 0;
        const durationSeconds = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
        const record = {
            id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            completedAt: new Date().toISOString(),
            topic: state.session.topic,
            difficulty: state.session.difficulty,
            score,
            total,
            percent,
            durationSeconds
        };
        state.history.unshift(record);
        state.history = state.history.slice(0, 100);
        saveHistory();

        elements.resultMeta.textContent =
            `${TOPIC_LABELS[record.topic] || "All topics"} · ${DIFFICULTY_LABELS[record.difficulty] || "All levels"}`;
        elements.resultBadge.textContent = percent >= 70 ? "Strong result" : "Keep practising";
        elements.resultBadge.classList.toggle("hub-chip--accent", percent >= 70);
        elements.resultBadge.classList.toggle("hub-chip--cyan", percent < 70);
        elements.resultScore.textContent = `${percent}%`;
        elements.resultFraction.textContent = `${score} of ${total} correct`;
        elements.resultMessage.textContent = percent >= 90
            ? "Excellent. Review the explanations to keep the details sharp."
            : percent >= 70
                ? "Good foundation. Review the missed explanations before another attempt."
                : "Use the answer review and lesson paths, then try a new randomized session.";
        elements.review.innerHTML = answers.map((answer, index) => `
            <div class="hub-incident mb-2">
                <div class="hub-incident-head">
                    <h3>${index + 1}. ${TOOL.escapeHtml(answer.prompt)}</h3>
                    <span class="hub-badge ${answer.correct ? "hub-badge--beginner" : "hub-badge--critical"}">
                        ${answer.correct ? "Correct" : "Review"}
                    </span>
                </div>
                <p>
                    Your answer: ${TOOL.escapeHtml(answer.selectedText)}
                    ${answer.correct ? "" : `<br>Correct answer: ${TOOL.escapeHtml(answer.correctText)}`}
                </p>
                <p class="mb-0">${TOOL.escapeHtml(answer.explanation)}</p>
            </div>`).join("");
        setVisibleSection("result");
        renderStats();
        renderHistory();
        renderLeaderboard();
        elements.result.scrollIntoView({ behavior: "smooth", block: "start" });
        TOOL.notify(`Quiz complete — ${score}/${total} correct.`, "info");
    }

    function exitQuiz() {
        if (!window.confirm("Exit this quiz? The current incomplete attempt will not be saved.")) {
            return;
        }
        state.session = null;
        setVisibleSection("setup");
        elements.setup.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderStats() {
        const sessions = state.history.length;
        const totalQuestions = state.history.reduce((sum, entry) => sum + entry.total, 0);
        const totalCorrect = state.history.reduce((sum, entry) => sum + entry.score, 0);
        const best = sessions ? Math.max(...state.history.map((entry) => entry.percent)) : 0;
        const average = sessions
            ? Math.round(state.history.reduce((sum, entry) => sum + entry.percent, 0) / sessions)
            : 0;
        elements.totalSessions.textContent = String(sessions);
        elements.bestScore.textContent = `${best}%`;
        elements.averageScore.textContent = `${average}%`;
        elements.totalCorrect.textContent = String(totalCorrect);
        elements.totalAnswered.textContent = `of ${totalQuestions} answers`;
    }

    function formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainder = seconds % 60;
        return minutes ? `${minutes}m ${remainder}s` : `${remainder}s`;
    }

    function renderHistory() {
        elements.historyBody.innerHTML = state.history.length
            ? state.history.map((entry) => `
                <tr>
                    <td>${TOOL.escapeHtml(TOOL.formatDateTime(entry.completedAt))}</td>
                    <td>${TOOL.escapeHtml(TOPIC_LABELS[entry.topic] || "All topics")}</td>
                    <td>${TOOL.escapeHtml(DIFFICULTY_LABELS[entry.difficulty] || "All levels")}</td>
                    <td class="hub-mono">${entry.score}/${entry.total}</td>
                    <td><span class="hub-badge ${entry.percent >= 70 ? "hub-badge--beginner" : "hub-badge--high"}">${entry.percent}%</span></td>
                    <td class="hub-muted">${formatDuration(entry.durationSeconds)}</td>
                </tr>`).join("")
            : '<tr><td colspan="6" class="text-center hub-muted py-4">No quiz history yet.</td></tr>';
    }

    function renderLeaderboard() {
        const profile = TOOL.getLearnerProfile();
        const best = state.history.length
            ? Math.max(...state.history.map((entry) => entry.percent))
            : 0;
        elements.leaderboardBody.innerHTML = `
            <tr>
                <td><span class="leaderboard-rank">#1</span></td>
                <td><strong>${TOOL.escapeHtml(profile.name)}</strong><br><span class="hub-small hub-muted">This browser</span></td>
                <td class="hub-mono">${best}%</td>
                <td>${state.history.length}</td>
            </tr>`;
    }

    function bindEvents() {
        [elements.topic, elements.difficulty, elements.count].forEach((control) => {
            control.addEventListener("change", updateSetupContext);
        });

        elements.setupForm.addEventListener("submit", (event) => {
            event.preventDefault();
            startQuiz();
        });

        elements.questionContainer.addEventListener("click", (event) => {
            const button = event.target.closest("[data-answer-index]");
            if (button) {
                answerQuestion(Number(button.dataset.answerIndex));
            }
        });

        elements.next.addEventListener("click", nextQuestion);
        elements.quit.addEventListener("click", exitQuiz);

        elements.retry.addEventListener("click", () => {
            startQuiz();
        });

        elements.newSettings.addEventListener("click", () => {
            setVisibleSection("setup");
            updateSetupContext();
            elements.setup.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        elements.clearHistory.addEventListener("click", () => {
            if (!window.confirm("Delete all quiz history stored in this browser?")) {
                return;
            }
            state.history = [];
            saveHistory();
            renderStats();
            renderHistory();
            renderLeaderboard();
            TOOL.notify("Quiz history cleared.", "info");
        });

        const profile = TOOL.getLearnerProfile();
        elements.playerName.value = profile.name;
        elements.saveName.addEventListener("click", () => {
            const saved = TOOL.setLearnerName(elements.playerName.value);
            elements.playerName.value = saved;
            renderLeaderboard();
            TOOL.notify(`Quiz profile saved as “${saved}”.`, "info");
        });
        elements.playerName.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                elements.saveName.click();
            }
        });
    }

    function applyQueryParameters() {
        const params = new URLSearchParams(window.location.search);
        const topic = params.get("topic");
        const difficulty = params.get("difficulty");
        const count = params.get("count");
        let applied = false;
        if (topic && TOPIC_LABELS[topic]) {
            elements.topic.value = topic;
            applied = true;
        }
        if (difficulty && DIFFICULTY_LABELS[difficulty]) {
            elements.difficulty.value = difficulty;
            applied = true;
        }
        if (count && ["5", "8", "10"].includes(count)) {
            elements.count.value = count;
        }
        updateSetupContext();

        if (applied) {
            const topicText = elements.topic.value === "all" ? "all topics" : TOPIC_LABELS[elements.topic.value];
            const difficultyText = elements.difficulty.value === "all"
                ? "all levels"
                : DIFFICULTY_LABELS[elements.difficulty.value];
            elements.queryNote.innerHTML = `
                <div class="hub-notice mb-3">
                    <i class="bi bi-mortarboard" aria-hidden="true"></i>
                    <span>Lesson context detected. This quiz is filtered to <strong>${TOOL.escapeHtml(topicText)}</strong>
                    at <strong>${TOOL.escapeHtml(difficultyText)}</strong>.</span>
                </div>`;
            if (params.get("topic") && params.get("difficulty")) {
                startQuiz();
            }
        }
    }

    loadHistory();
    bindEvents();
    applyQueryParameters();
    renderStats();
    renderHistory();
    renderLeaderboard();
})();
