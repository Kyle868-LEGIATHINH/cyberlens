/*
 * CyberLens — Command Playground
 * Bộ thông dịch mô phỏng chạy hoàn toàn trong trình duyệt.
 * Không dùng eval, Function, shell, fetch tới máy chủ đích hoặc File System API.
 */
(function () {
    "use strict";

    const TOOL = window.CyberLens;
    if (!TOOL) {
        return;
    }

    const PG_KEY = TOOL.STORAGE_KEYS.playground;
    const HOME = "/home/student";
    const MAX_HISTORY = 100;

    const INITIAL_FS = {
        type: "dir",
        children: {
            home: {
                type: "dir",
                children: {
                    student: {
                        type: "dir",
                        children: {
                            "readme.txt": {
                                type: "file",
                                content: "Welcome to the CyberLens virtual lab.\nUse help to see commands and man <command> for details.\nTry the guided exercises on the right."
                            },
                            "lab-notes.txt": {
                                type: "file",
                                content: "Safety note: never scan or test a system without written permission.\nThe network 10.10.10.0/24 in this lesson is fictional."
                            },
                            scripts: {
                                type: "dir",
                                children: {
                                    "hello.sh": {
                                        type: "file",
                                        content: "#!/bin/sh\n# This text is displayed only; no shell executes it.\necho 'Hello from the CyberLens lab'"
                                    }
                                }
                            }
                        }
                    }
                }
            },
            etc: {
                type: "dir",
                children: {
                    hosts: {
                        type: "file",
                        content: "127.0.0.1 localhost\n10.10.10.10 web-lab.cyberlens.local\n10.10.10.20 db-lab.cyberlens.local\n10.10.10.30 admin-lab.cyberlens.local"
                    },
                    passwd: {
                        type: "file",
                        content: "root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Student:/home/student:/bin/bash"
                    }
                }
            },
            var: {
                type: "dir",
                children: {
                    log: {
                        type: "dir",
                        children: {
                            "auth.log": {
                                type: "file",
                                content: "Feb 10 10:01:04 host sshd[411]: Failed password for student from 203.0.113.9\nFeb 10 10:02:11 host sshd[412]: Failed password for admin from 203.0.113.9\nFeb 10 10:03:02 host sshd[413]: Accepted password for student from 192.0.2.24"
                            }
                        }
                    },
                    www: {
                        type: "dir",
                        children: {}
                    }
                }
            },
            tmp: {
                type: "dir",
                children: {}
            },
            usr: {
                type: "dir",
                children: {
                    share: {
                        type: "dir",
                        children: {
                            wordlists: {
                                type: "dir",
                                children: {
                                    "small.txt": {
                                        type: "file",
                                        content: "admin\nstudent\npassword\nwelcome\ncyberlens"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    };

    const VIRTUAL_HOSTS = {
        "10.10.10.1": {
            hostname: "gateway.cyberlens.local",
            ports: {
                22: { state: "closed", service: "ssh" },
                80: { state: "closed", service: "http" },
                443: { state: "open", service: "https", version: "Lab Gateway 2.1 (simulated)" },
                8080: { state: "filtered", service: "http-alt" }
            }
        },
        "10.10.10.10": {
            hostname: "web-lab.cyberlens.local",
            ports: {
                22: { state: "open", service: "ssh", version: "OpenSSH 9.6 (simulated)" },
                80: { state: "open", service: "http", version: "nginx 1.24 (simulated)" },
                443: { state: "open", service: "https", version: "nginx 1.24 TLS (simulated)" },
                3306: { state: "filtered", service: "mysql" },
                8080: { state: "open", service: "http-alt", version: "Python test server (simulated)" }
            }
        },
        "10.10.10.20": {
            hostname: "db-lab.cyberlens.local",
            ports: {
                22: { state: "open", service: "ssh", version: "OpenSSH 9.6 (simulated)" },
                80: { state: "closed", service: "http" },
                443: { state: "closed", service: "https" },
                3306: { state: "open", service: "mysql", version: "MySQL 8.0 (simulated)" },
                5432: { state: "filtered", service: "postgresql" }
            }
        },
        "10.10.10.30": {
            hostname: "admin-lab.cyberlens.local",
            ports: {
                22: { state: "filtered", service: "ssh" },
                80: { state: "open", service: "http", version: "Apache 2.4 (simulated)" },
                443: { state: "open", service: "https", version: "Apache 2.4 TLS (simulated)" },
                3389: { state: "filtered", service: "rdp" }
            }
        }
    };

    const HOST_ALIASES = {
        "gateway.cyberlens.local": "10.10.10.1",
        "web-lab.cyberlens.local": "10.10.10.10",
        "db-lab.cyberlens.local": "10.10.10.20",
        "admin-lab.cyberlens.local": "10.10.10.30"
    };

    const MAN_PAGES = {
        ls: "ls [path]\nList directory contents. Folders end with a slash in this simulator.",
        pwd: "pwd\nPrint the current working directory as an absolute path.",
        cd: "cd [path]\nChange the current directory. cd alone returns to /home/student. Use .. for the parent directory.",
        mkdir: "mkdir [directory]\nCreate one directory in an existing parent directory.",
        touch: "touch [file]\nCreate an empty file if it does not exist.",
        cat: "cat [file]\nPrint the contents of a virtual text file.",
        echo: "echo [text] [> file | >> file]\nPrint text, or redirect it into a virtual file. > replaces content and >> appends.",
        clear: "clear\nClear the terminal output without deleting command history or files.",
        whoami: "whoami\nDisplay the simulated user name. The answer is always student.",
        history: "history\nShow recent commands entered in this browser.",
        help: "help\nList the supported commands and a short reminder about safe use.",
        man: "man [command]\nDisplay the teaching manual for a supported command, for example: man nmap.",
        nmap: "nmap [options] [virtual-target]\nSimulate host and port discovery only against the predefined 10.10.10.0/24 lab.\n\nOptions:\n  -sT   TCP connect scan\n  -sV   simulated service/version detection\n  -p    comma-separated ports or ranges, e.g. 22,80,443 or 8000-8005\n\nExamples:\n  nmap -sV -p 22,80,443 10.10.10.10\n  nmap 10.10.10.0/24"
    };

    const EXERCISES = [
        {
            id: "pwd",
            label: "Run pwd to print your current directory.",
            test: ({ command }) => command === "pwd"
        },
        {
            id: "ls",
            label: "Run ls to inspect the files in your home folder.",
            test: ({ command }) => command === "ls"
        },
        {
            id: "mkdir",
            label: "Create a folder called notes.",
            test: () => Boolean(getNode(["/home/student/notes"].join("").split("/").filter(Boolean)))
        },
        {
            id: "write",
            label: "Write “hello” into notes/hello.txt using echo and >.",
            test: () => {
                const node = getNode(["home", "student", "notes", "hello.txt"]);
                return Boolean(node && node.type === "file" && node.content.toLowerCase().includes("hello"));
            }
        },
        {
            id: "cat",
            label: "Read notes/hello.txt with cat.",
            test: ({ command, args }) => {
                if (command !== "cat" || !args[0]) {
                    return false;
                }
                const resolved = resolvePath(args[0]);
                return resolved.path === "/home/student/notes/hello.txt";
            }
        },
        {
            id: "nmap",
            label: "Run an Nmap simulation against 10.10.10.10.",
            test: ({ command, args }) => command === "nmap" && args.join(" ").includes("10.10.10.10")
        }
    ];

    const state = {
        fs: null,
        cwd: HOME,
        commandHistory: [],
        exerciseHistory: {},
        navigationIndex: 0
    };

    const elements = {
        body: document.getElementById("terminal-body"),
        output: document.getElementById("terminal-output"),
        form: document.getElementById("terminal-form"),
        input: document.getElementById("terminal-input"),
        prompt: document.getElementById("terminal-prompt"),
        barTitle: document.getElementById("terminal-title"),
        focus: document.getElementById("focus-terminal"),
        clearTerminal: document.getElementById("clear-terminal"),
        resetLab: document.getElementById("reset-lab"),
        exerciseList: document.getElementById("exercise-list"),
        exerciseCount: document.getElementById("exercise-count"),
        exercisePercent: document.getElementById("exercise-percent"),
        exerciseProgress: document.getElementById("exercise-progress"),
        exerciseBar: document.getElementById("exercise-progress-bar"),
        historyModal: document.getElementById("terminal-history-modal"),
        historyList: document.getElementById("terminal-history-list"),
        openHistory: document.getElementById("open-history"),
        clearHistory: document.getElementById("clear-history")
    };

    function cloneFs() {
        return JSON.parse(JSON.stringify(INITIAL_FS));
    }

    function segmentsFromPath(path) {
        return String(path).split("/").filter(Boolean);
    }

    function normalizePathInput(input) {
        if (!input) {
            return HOME;
        }
        if (input === "~" || input.startsWith("~/")) {
            return `${HOME}${input.slice(1)}`;
        }
        return input;
    }

    function resolvePath(input) {
        const normalized = normalizePathInput(String(input ?? "."));
        const parts = normalized.startsWith("/")
            ? []
            : state.cwd.split("/").filter(Boolean);
        normalized.split("/").forEach((part) => {
            if (!part || part === ".") {
                return;
            }
            if (part === "..") {
                parts.pop();
                return;
            }
            parts.push(part);
        });
        return {
            segments: parts,
            path: `/${parts.join("/")}`.replace(/\/+$/, "") || "/"
        };
    }

    function getNode(segments) {
        let node = state.fs;
        for (const segment of segments) {
            if (!node || node.type !== "dir" || !node.children || !node.children[segment]) {
                return null;
            }
            node = node.children[segment];
        }
        return node;
    }

    function getParentNode(segments) {
        return segments.length ? getNode(segments.slice(0, -1)) : null;
    }

    function shortPath(path) {
        if (path === HOME) {
            return "~";
        }
        if (path.startsWith(`${HOME}/`)) {
            return `~${path.slice(HOME.length)}`;
        }
        return path;
    }

    function updatePrompt() {
        const prompt = `student@cyberlens:${shortPath(state.cwd)}$`;
        elements.prompt.textContent = prompt;
        elements.barTitle.textContent = `student@cyberlens: ${shortPath(state.cwd)}`;
    }

    function saveState() {
        TOOL.writeStorage(PG_KEY, {
            fs: state.fs,
            cwd: state.cwd,
            commandHistory: state.commandHistory.slice(-MAX_HISTORY),
            exerciseHistory: state.exerciseHistory,
            updatedAt: new Date().toISOString()
        });
    }

    function loadState() {
        const saved = TOOL.readStorage(PG_KEY, null);
        if (
            saved &&
            saved.fs &&
            saved.fs.type === "dir" &&
            saved.fs.children &&
            typeof saved.cwd === "string"
        ) {
            state.fs = saved.fs;
            const cwdSegments = segmentsFromPath(saved.cwd);
            const cwdNode = getNode(cwdSegments);
            state.cwd = cwdNode && cwdNode.type === "dir" ? saved.cwd : HOME;
            state.commandHistory = Array.isArray(saved.commandHistory)
                ? saved.commandHistory.filter((item) => typeof item === "string").slice(-MAX_HISTORY)
                : [];
            state.exerciseHistory = saved.exerciseHistory && typeof saved.exerciseHistory === "object"
                ? saved.exerciseHistory
                : {};
        } else {
            state.fs = cloneFs();
            state.cwd = HOME;
        }
        state.navigationIndex = state.commandHistory.length;
        updatePrompt();
    }

    function print(text, className) {
        const value = String(text ?? "");
        const lines = value.split("\n");
        lines.forEach((line) => {
            const paragraph = document.createElement("p");
            paragraph.className = `terminal-line${className ? ` ${className}` : ""}`;
            paragraph.textContent = line || " ";
            elements.output.appendChild(paragraph);
        });
        scrollTerminal();
    }

    function printBlank() {
        const spacer = document.createElement("p");
        spacer.className = "terminal-line";
        spacer.textContent = " ";
        elements.output.appendChild(spacer);
    }

    function scrollTerminal() {
        elements.body.scrollTop = elements.body.scrollHeight;
    }

    function tokenize(input) {
        const tokens = [];
        let current = "";
        let quote = "";
        let escaping = false;
        const text = String(input);
        for (let index = 0; index < text.length; index += 1) {
            const character = text[index];
            if (escaping) {
                current += character;
                escaping = false;
                continue;
            }
            if (character === "\\" && quote !== "'") {
                escaping = true;
                continue;
            }
            if (quote) {
                if (character === quote) {
                    quote = "";
                } else {
                    current += character;
                }
                continue;
            }
            if (character === "'" || character === "\"") {
                quote = character;
                continue;
            }
            if (/\s/.test(character)) {
                if (current) {
                    tokens.push(current);
                    current = "";
                }
                continue;
            }
            if (character === ">") {
                if (current) {
                    tokens.push(current);
                    current = "";
                }
                if (text[index + 1] === ">") {
                    tokens.push(">>");
                    index += 1;
                } else {
                    tokens.push(">");
                }
                continue;
            }
            current += character;
        }
        if (current) {
            tokens.push(current);
        }
        return tokens;
    }

    function commandLogic(command, args) {
        switch (command) {
            case "help":
                print("CyberLens Command Playground", "is-accent");
                print("Supported commands:");
                print("  ls, pwd, cd, mkdir, touch, cat, echo, clear, whoami, help, man, history, nmap");
                print("Use man <command> for options and examples.");
                print("Only the virtual filesystem and predefined Nmap lab are available.", "is-warning");
                return;
            case "pwd":
                print(state.cwd);
                return;
            case "whoami":
                print("student");
                return;
            case "ls": {
                const targetInput = args.find((arg) => !arg.startsWith("-")) || ".";
                const resolved = resolvePath(targetInput);
                const node = getNode(resolved.segments);
                if (!node) {
                    print(`ls: cannot access '${targetInput}': No such file or directory`, "is-danger");
                    return;
                }
                if (node.type === "file") {
                    print(targetInput);
                    return;
                }
                const entries = Object.entries(node.children || {}).sort(([a], [b]) => a.localeCompare(b));
                if (!entries.length) {
                    print("(empty directory)", "is-muted");
                    return;
                }
                entries.forEach(([name, child]) => {
                    print(child.type === "dir" ? `${name}/` : name, child.type === "dir" ? "is-accent" : "");
                });
                return;
            }
            case "cd": {
                const targetInput = args[0] || HOME;
                const resolved = resolvePath(targetInput);
                const node = getNode(resolved.segments);
                if (!node) {
                    print(`cd: ${targetInput}: No such file or directory`, "is-danger");
                    return;
                }
                if (node.type !== "dir") {
                    print(`cd: ${targetInput}: Not a directory`, "is-danger");
                    return;
                }
                state.cwd = resolved.path;
                updatePrompt();
                return;
            }
            case "mkdir": {
                const targetInput = args[0];
                if (!targetInput) {
                    print("mkdir: missing directory name. Example: mkdir notes", "is-warning");
                    return;
                }
                const resolved = resolvePath(targetInput);
                if (!resolved.segments.length) {
                    print("mkdir: cannot create the root directory", "is-danger");
                    return;
                }
                const parent = getParentNode(resolved.segments);
                const name = resolved.segments[resolved.segments.length - 1];
                if (!parent || parent.type !== "dir") {
                    print(`mkdir: ${targetInput}: Parent directory does not exist`, "is-danger");
                    return;
                }
                if (parent.children[name]) {
                    print(`mkdir: ${targetInput}: File exists`, "is-danger");
                    return;
                }
                parent.children[name] = { type: "dir", children: {} };
                print(`Created directory ${resolved.path}`, "is-accent");
                saveState();
                return;
            }
            case "touch": {
                const targetInput = args[0];
                if (!targetInput) {
                    print("touch: missing file name. Example: touch notes/lab.txt", "is-warning");
                    return;
                }
                const resolved = resolvePath(targetInput);
                if (!resolved.segments.length) {
                    print("touch: cannot use the root directory as a file", "is-danger");
                    return;
                }
                const parent = getParentNode(resolved.segments);
                const name = resolved.segments[resolved.segments.length - 1];
                if (!parent || parent.type !== "dir") {
                    print(`touch: ${targetInput}: Parent directory does not exist`, "is-danger");
                    return;
                }
                if (!parent.children[name]) {
                    parent.children[name] = { type: "file", content: "" };
                    print(`Created empty file ${resolved.path}`, "is-accent");
                }
                saveState();
                return;
            }
            case "cat": {
                const targetInput = args[0];
                if (!targetInput) {
                    print("cat: missing file name. Example: cat readme.txt", "is-warning");
                    return;
                }
                const resolved = resolvePath(targetInput);
                const node = getNode(resolved.segments);
                if (!node) {
                    print(`cat: ${targetInput}: No such file or directory`, "is-danger");
                    return;
                }
                if (node.type !== "file") {
                    print(`cat: ${targetInput}: Is a directory`, "is-danger");
                    return;
                }
                print(node.content || "(empty file)", "is-muted");
                return;
            }
            case "echo": {
                const redirectIndex = args.findIndex((arg) => arg === ">" || arg === ">>");
                if (redirectIndex === -1) {
                    print(args.join(" "));
                    return;
                }
                const append = args[redirectIndex] === ">>";
                const targetInput = args[redirectIndex + 1];
                if (!targetInput) {
                    print("echo: redirection needs a file path", "is-warning");
                    return;
                }
                const content = args.slice(0, redirectIndex).join(" ");
                const resolved = resolvePath(targetInput);
                const parent = getParentNode(resolved.segments);
                const name = resolved.segments[resolved.segments.length - 1];
                if (!parent || parent.type !== "dir") {
                    print(`echo: ${targetInput}: Parent directory does not exist`, "is-danger");
                    return;
                }
                if (parent.children[name] && parent.children[name].type === "dir") {
                    print(`echo: ${targetInput}: Is a directory`, "is-danger");
                    return;
                }
                const previousContent = append && parent.children[name]
                    ? parent.children[name].content
                    : "";
                parent.children[name] = { type: "file", content: `${previousContent}${content}\n` };
                print(`${append ? "Appended" : "Wrote"} ${content.length} characters to ${resolved.path}`, "is-accent");
                saveState();
                return;
            }
            case "history":
                if (!state.commandHistory.length) {
                    print("No command history yet.", "is-muted");
                    return;
                }
                state.commandHistory.forEach((entry, index) => {
                    print(`${String(index + 1).padStart(3, " ")}  ${entry}`);
                });
                return;
            case "man": {
                const target = args[0];
                if (!target) {
                    print("Available manuals:");
                    print(Object.keys(MAN_PAGES).join(", "), "is-accent");
                    print("Example: man nmap");
                    return;
                }
                if (!MAN_PAGES[target]) {
                    print(`No manual entry for ${target}. Try help.`, "is-warning");
                    return;
                }
                print(MAN_PAGES[target]);
                return;
            }
            case "nmap":
                return runNmap(args);
            case "clear":
                return { clear: true };
            default:
                print(`${command}: command not found. Type help to see supported commands.`, "is-danger");
        }
    }

    function parsePortList(raw) {
        const tokens = String(raw).split(",").filter(Boolean);
        const ports = new Set();
        tokens.forEach((token) => {
            if (/^\d+$/.test(token)) {
                const port = Number(token);
                if (port < 1 || port > 65535) {
                    throw new Error(`invalid port ${token}`);
                }
                ports.add(port);
                return;
            }
            const range = token.match(/^(\d+)-(\d+)$/);
            if (!range) {
                throw new Error(`invalid port expression ${token}`);
            }
            const start = Number(range[1]);
            const end = Number(range[2]);
            if (start < 1 || end > 65535 || start > end || end - start > 19) {
                throw new Error(`invalid or oversized range ${token}`);
            }
            for (let port = start; port <= end; port += 1) {
                ports.add(port);
            }
        });
        const result = Array.from(ports).sort((a, b) => a - b);
        if (result.length > 20) {
            throw new Error("the simulator accepts at most 20 ports per scan");
        }
        return result;
    }

    function resolveNmapTargets(target) {
        if (!target) {
            return [];
        }
        if (target === "10.10.10.0/24") {
            return Object.keys(VIRTUAL_HOSTS);
        }
        const ip = HOST_ALIASES[target] || target;
        return VIRTUAL_HOSTS[ip] ? [ip] : [];
    }

    async function runNmap(args) {
        let serviceDetection = false;
        let requestedPorts = null;
        let target = "";
        let invalidOption = "";

        for (let index = 0; index < args.length; index += 1) {
            const token = args[index];
            if (token === "-sV") {
                serviceDetection = true;
            } else if (token === "-sT") {
                /* Chế độ TCP connect mô phỏng, không có thay đổi đầu ra. */
            } else if (token === "-p") {
                const rawPorts = args[index + 1];
                if (!rawPorts) {
                    print("nmap: -p needs a port list, for example -p 22,80,443", "is-warning");
                    return;
                }
                try {
                    requestedPorts = parsePortList(rawPorts);
                } catch (error) {
                    print(`nmap: ${error.message}`, "is-danger");
                    return;
                }
                index += 1;
            } else if (token.startsWith("-")) {
                invalidOption = token;
            } else if (!target) {
                target = token;
            }
        }

        if (invalidOption) {
            print(`nmap: option ${invalidOption} is not available in this simulator.`, "is-warning");
            print("Supported options: -sT (default TCP scan), -sV (simulated versions), -p (ports).");
            return;
        }
        if (!target) {
            print("nmap: missing virtual target. Example: nmap -sV -p 22,80,443 10.10.10.10", "is-warning");
            return;
        }

        const targets = resolveNmapTargets(target);
        if (!targets.length) {
            print("SAFETY STOP", "is-danger");
            print(`The target “${target}” is not part of the predefined 10.10.10.0/24 virtual lab.`);
            print("This playground never scans real hosts. Use 10.10.10.10, 10.10.10.0/24, or a lab hostname.");
            return;
        }

        print("Starting Nmap simulation (browser-only; no packets sent)…", "is-accent");
        print(`Options: ${serviceDetection ? "-sV " : ""}${requestedPorts ? `-p ${requestedPorts.join(",")}` : "default lab ports"}`);
        print("Scanning virtual tables…", "is-muted");
        await new Promise((resolve) => window.setTimeout(resolve, 420));

        targets.forEach((ip) => {
            const host = VIRTUAL_HOSTS[ip];
            const ports = requestedPorts || Object.keys(host.ports).map(Number);
            printBlank();
            print(`Nmap scan report for ${host.hostname} (${ip})`, "is-accent");
            print("Host is up (simulated).");
            if (serviceDetection) {
                print("PORT      STATE      SERVICE     VERSION");
            } else {
                print("PORT      STATE      SERVICE");
            }
            ports.forEach((port) => {
                const data = host.ports[port] || { state: "closed", service: "unknown" };
                if (serviceDetection) {
                    print(`${`${port}/tcp`.padEnd(10)}${data.state.padEnd(11)}${data.service.padEnd(12)}${data.state === "open" ? (data.version || "unknown") : ""}`);
                } else {
                    print(`${`${port}/tcp`.padEnd(10)}${data.state.padEnd(11)}${data.service}`);
                }
            });
        });

        printBlank();
        print(`Nmap done: ${targets.length} IP address${targets.length === 1 ? "" : "es"} scanned (virtual).`, "is-accent");
        print("[teaching note] -sV asks for version detection; -p limits which ports are checked. This output is fabricated locally for practice.", "is-muted");
    }

    function evaluateExercises(context) {
        let newlyCompleted = false;
        EXERCISES.forEach((exercise) => {
            if (state.exerciseHistory[exercise.id]) {
                return;
            }
            let passed = false;
            try {
                passed = Boolean(exercise.test(context));
            } catch (error) {
                passed = false;
            }
            if (passed) {
                state.exerciseHistory[exercise.id] = new Date().toISOString();
                newlyCompleted = true;
            }
        });
        if (newlyCompleted) {
            saveState();
            renderExercises();
            const completed = EXERCISES.filter((exercise) => state.exerciseHistory[exercise.id]).length;
            TOOL.notify(
                completed === EXERCISES.length
                    ? "All guided exercises complete. Nice work."
                    : "Guided exercise completed.",
                "info"
            );
        }
    }

    function executeCommand(rawCommand) {
        const raw = String(rawCommand).trim();
        if (!raw) {
            return;
        }
        const tokens = tokenize(raw);
        if (!tokens.length) {
            return;
        }
        const command = tokens[0];
        const args = tokens.slice(1);

        print(`student@cyberlens:${shortPath(state.cwd)}$ ${raw}`, "is-accent");
        state.commandHistory.push(raw);
        state.commandHistory = state.commandHistory.slice(-MAX_HISTORY);
        state.navigationIndex = state.commandHistory.length;
        const result = commandLogic(command, args);
        if (result && result.clear) {
            elements.output.innerHTML = "";
            print("Terminal cleared. Files and command history are still available.", "is-muted");
        }
        saveState();
        evaluateExercises({ command, args, raw });
        scrollTerminal();
    }

    function renderExercises() {
        const completed = EXERCISES.filter((exercise) => state.exerciseHistory[exercise.id]).length;
        const percent = Math.round((completed / EXERCISES.length) * 100);
        elements.exerciseCount.textContent = `${completed} / ${EXERCISES.length}`;
        elements.exercisePercent.textContent = `${percent}%`;
        elements.exerciseBar.style.width = `${percent}%`;
        elements.exerciseProgress.setAttribute("aria-valuenow", String(percent));
        elements.exerciseList.innerHTML = EXERCISES.map((exercise, index) => {
            const done = Boolean(state.exerciseHistory[exercise.id]);
            return `
                <li class="exercise-item${done ? " is-complete" : ""}">
                    <span class="exercise-check" aria-hidden="true">
                        <i class="bi ${done ? "bi-check-lg" : "bi-circle"}"></i>
                    </span>
                    <span><strong>${index + 1}.</strong> ${TOOL.escapeHtml(exercise.label)}</span>
                </li>`;
        }).join("");
    }

    function renderHistory() {
        if (!state.commandHistory.length) {
            elements.historyList.innerHTML = '<p class="hub-small hub-muted mb-0">No commands yet.</p>';
            return;
        }
        elements.historyList.innerHTML = state.commandHistory
            .slice()
            .reverse()
            .map((command) => `
                <div class="command-chip">
                    <code>${TOOL.escapeHtml(command)}</code>
                    <button type="button" data-history-command="${TOOL.escapeHtml(command)}">Use</button>
                </div>`).join("");
    }

    function focusTerminal() {
        elements.input.focus();
        const length = elements.input.value.length;
        elements.input.setSelectionRange(length, length);
    }

    function openHistory() {
        renderHistory();
        if (window.bootstrap && window.bootstrap.Modal) {
            window.bootstrap.Modal.getOrCreateInstance(elements.historyModal).show();
        }
    }

    function resetLab() {
        if (!window.confirm("Reset the virtual filesystem, guided exercises, and command history?")) {
            return;
        }
        state.fs = cloneFs();
        state.cwd = HOME;
        state.commandHistory = [];
        state.exerciseHistory = {};
        state.navigationIndex = 0;
        saveState();
        elements.output.innerHTML = "";
        updatePrompt();
        renderExercises();
        printWelcome();
        TOOL.notify("Command playground reset.", "info");
        focusTerminal();
    }

    function printWelcome() {
        print("CyberLens Command Playground — virtual Linux lab", "is-accent");
        print("Type help for commands, or man <command> for a detailed manual.");
        print("Try: ls, pwd, cd /var/log, man nmap", "is-muted");
        print("Every file and host below is fictional and exists only in this browser.", "is-warning");
        printBlank();
    }

    function bindTerminalEvents() {
        elements.form.addEventListener("submit", (event) => {
            event.preventDefault();
            const value = elements.input.value;
            elements.input.value = "";
            executeCommand(value);
            focusTerminal();
        });

        elements.input.addEventListener("keydown", (event) => {
            if (event.key === "ArrowUp") {
                event.preventDefault();
                if (!state.commandHistory.length) {
                    return;
                }
                state.navigationIndex = Math.max(0, state.navigationIndex - 1);
                elements.input.value = state.commandHistory[state.navigationIndex] || "";
                window.setTimeout(() => {
                    const length = elements.input.value.length;
                    elements.input.setSelectionRange(length, length);
                }, 0);
            } else if (event.key === "ArrowDown") {
                event.preventDefault();
                state.navigationIndex = Math.min(state.commandHistory.length, state.navigationIndex + 1);
                elements.input.value = state.commandHistory[state.navigationIndex] || "";
            } else if (event.key === "l" && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                elements.output.innerHTML = "";
                print("Terminal cleared. Files and history remain.", "is-muted");
            }
        });

        elements.body.addEventListener("click", (event) => {
            if (!event.target.closest("button, a, input, code")) {
                focusTerminal();
            }
        });
        elements.focus.addEventListener("click", focusTerminal);
        elements.clearTerminal.addEventListener("click", () => {
            elements.output.innerHTML = "";
            print("Terminal cleared. Files and history remain.", "is-muted");
            focusTerminal();
        });
        elements.resetLab.addEventListener("click", resetLab);

        document.querySelectorAll("[data-command]").forEach((button) => {
            button.addEventListener("click", () => {
                elements.input.value = button.dataset.command;
                focusTerminal();
                elements.input.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
        });

        elements.openHistory.addEventListener("click", openHistory);
        elements.historyList.addEventListener("click", (event) => {
            const button = event.target.closest("[data-history-command]");
            if (!button) {
                return;
            }
            elements.input.value = button.dataset.historyCommand;
            if (window.bootstrap && window.bootstrap.Modal) {
                window.bootstrap.Modal.getOrCreateInstance(elements.historyModal).hide();
            }
            focusTerminal();
        });
        elements.clearHistory.addEventListener("click", () => {
            if (!window.confirm("Clear the command history without resetting the filesystem?")) {
                return;
            }
            state.commandHistory = [];
            state.navigationIndex = 0;
            saveState();
            renderHistory();
            TOOL.notify("Command history cleared.", "info");
        });
    }

    loadState();
    renderExercises();
    bindTerminalEvents();
    if (!elements.output.childElementCount) {
        printWelcome();
    } else {
        printWelcome();
    }
    focusTerminal();
})();
