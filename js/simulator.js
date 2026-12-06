/*
 * CyberLens — Interactive Simulator
 * Mọi dữ liệu mạng, gói tin và cổng đều được mô phỏng cục bộ.
 */
(function () {
    "use strict";

    const TOOL = window.CyberLens;
    if (!TOOL) {
        return;
    }

    const FW_STORAGE = "cyberlens.simulator.firewall.v1";
    const COMMON_SERVICES = {
        20: "FTP data",
        21: "FTP",
        22: "SSH",
        23: "Telnet",
        25: "SMTP",
        53: "DNS",
        80: "HTTP",
        110: "POP3",
        143: "IMAP",
        443: "HTTPS",
        445: "SMB",
        3306: "MySQL",
        3389: "RDP",
        5432: "PostgreSQL",
        6379: "Redis",
        8080: "HTTP alternate"
    };

    const DEFAULT_RULES = [
        {
            name: "Block SSH from the internet",
            direction: "inbound",
            action: "block",
            protocol: "TCP",
            source: "any",
            destination: "192.168.1.10",
            destinationPort: "22"
        },
        {
            name: "Allow HTTPS to the web server",
            direction: "inbound",
            action: "allow",
            protocol: "TCP",
            source: "any",
            destination: "192.168.1.10",
            destinationPort: "443"
        },
        {
            name: "Allow outbound DNS",
            direction: "outbound",
            action: "allow",
            protocol: "UDP",
            source: "any",
            destination: "any",
            destinationPort: "53"
        },
        {
            name: "Allow outbound HTTPS",
            direction: "outbound",
            action: "allow",
            protocol: "TCP",
            source: "any",
            destination: "any",
            destinationPort: "443"
        }
    ];

    const SCAN_TARGETS = {
        web: {
            hostname: "web-lab.cyberlens.local",
            ip: "10.10.10.10",
            description: "A practice web server with a small exposed service footprint.",
            ports: {
                21: "closed",
                22: "open",
                80: "open",
                443: "open",
                3306: "filtered",
                8080: "open"
            }
        },
        database: {
            hostname: "db-lab.cyberlens.local",
            ip: "10.10.10.20",
            description: "A database lab that should not be reachable from the public side of the network.",
            ports: {
                22: "open",
                80: "closed",
                443: "closed",
                3306: "open",
                5432: "filtered",
                8080: "closed"
            }
        },
        admin: {
            hostname: "admin-lab.cyberlens.local",
            ip: "10.10.10.30",
            description: "An administration lab with filtered remote-access and management ports.",
            ports: {
                22: "filtered",
                80: "open",
                443: "open",
                3389: "filtered",
                8080: "open"
            }
        }
    };

    const state = {
        rules: [],
        editingRuleId: "",
        traceToken: 0,
        vpnMode: "vpn",
        vpnToken: 0,
        scanToken: 0,
        scanning: false
    };

    const elements = {
        ruleForm: document.getElementById("fw-rule-form"),
        ruleId: document.getElementById("fw-rule-id"),
        ruleName: document.getElementById("fw-rule-name"),
        direction: document.getElementById("fw-direction"),
        action: document.getElementById("fw-action"),
        protocol: document.getElementById("fw-protocol"),
        priority: document.getElementById("fw-priority"),
        source: document.getElementById("fw-source"),
        destination: document.getElementById("fw-destination"),
        port: document.getElementById("fw-port"),
        saveRule: document.getElementById("fw-save-rule"),
        cancelEdit: document.getElementById("fw-cancel-edit"),
        ruleList: document.getElementById("fw-rule-list"),
        ruleCount: document.getElementById("fw-rule-count"),
        resetRules: document.getElementById("fw-reset-rules"),
        packetForm: document.getElementById("fw-packet-form"),
        packetDirection: document.getElementById("packet-direction"),
        packetProtocol: document.getElementById("packet-protocol"),
        packetSource: document.getElementById("packet-source"),
        packetSourcePort: document.getElementById("packet-source-port"),
        packetDestination: document.getElementById("packet-destination"),
        packetDestinationPort: document.getElementById("packet-destination-port"),
        randomPacket: document.getElementById("fw-random-packet"),
        packetDetail: document.getElementById("fw-packet-detail"),
        verdict: document.getElementById("fw-verdict"),
        trace: document.getElementById("fw-trace"),
        vpnPayload: document.getElementById("vpn-payload"),
        vpnModePill: document.getElementById("vpn-mode-pill"),
        vpnModeLabel: document.getElementById("vpn-mode-label"),
        vpnStageLabel: document.getElementById("vpn-stage-label"),
        vpnPayloadView: document.getElementById("vpn-payload-view"),
        vpnCipherView: document.getElementById("vpn-cipher-view"),
        vpnDecryptedView: document.getElementById("vpn-decrypted-view"),
        vpnResult: document.getElementById("vpn-result"),
        vpnTrace: document.getElementById("vpn-trace"),
        vpnRun: document.getElementById("vpn-run"),
        vpnNodes: [
            document.getElementById("vpn-node-client"),
            document.getElementById("vpn-node-router"),
            document.getElementById("vpn-node-gateway"),
            document.getElementById("vpn-node-server")
        ],
        scanTarget: document.getElementById("scan-target"),
        scanTargetDescription: document.getElementById("scan-target-description"),
        scanPorts: document.getElementById("scan-ports"),
        scanStart: document.getElementById("scan-start"),
        scanStop: document.getElementById("scan-stop"),
        scanProgress: document.getElementById("scan-progress"),
        scanProgressBar: document.getElementById("scan-progress-bar"),
        scanProgressLabel: document.getElementById("scan-progress-label"),
        scanProgressValue: document.getElementById("scan-progress-value"),
        scanResultsBody: document.getElementById("scan-results-body"),
        scanResultSummary: document.getElementById("scan-result-summary"),
        scanLog: document.getElementById("scan-log")
    };

    function uid(prefix) {
        return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    }

    function delay(ms) {
        return new Promise((resolve) => window.setTimeout(resolve, ms));
    }

    function readSavedRules() {
        const saved = TOOL.readStorage(FW_STORAGE, null);
        if (!Array.isArray(saved) || !saved.length) {
            return DEFAULT_RULES.map((rule) => ({ ...rule, id: uid("rule") }));
        }
        return saved
            .filter((rule) => rule && typeof rule.name === "string")
            .map((rule) => ({
                id: typeof rule.id === "string" ? rule.id : uid("rule"),
                name: String(rule.name).slice(0, 60),
                direction: rule.direction === "outbound" ? "outbound" : "inbound",
                action: rule.action === "block" ? "block" : "allow",
                protocol: ["TCP", "UDP", "ICMP", "any"].includes(rule.protocol) ? rule.protocol : "TCP",
                source: String(rule.source || "any"),
                destination: String(rule.destination || "any"),
                destinationPort: String(rule.destinationPort || "any")
            }));
    }

    function saveRules() {
        TOOL.writeStorage(FW_STORAGE, state.rules);
    }

    function isValidIp(value) {
        const parts = String(value).split(".");
        return parts.length === 4 && parts.every((part) => {
            if (!/^\d{1,3}$/.test(part)) {
                return false;
            }
            const number = Number(part);
            return number >= 0 && number <= 255;
        });
    }

    function isValidIpOrCidr(value) {
        if (value === "any") {
            return true;
        }
        const parts = String(value).split("/");
        if (!isValidIp(parts[0]) || parts.length > 2) {
            return false;
        }
        if (parts.length === 2) {
            return /^\d{1,2}$/.test(parts[1]) && Number(parts[1]) >= 0 && Number(parts[1]) <= 32;
        }
        return true;
    }

    function isValidPortOrAny(value) {
        if (value === "any") {
            return true;
        }
        return /^\d{1,5}$/.test(value) && Number(value) >= 1 && Number(value) <= 65535;
    }

    function isPortNumber(value) {
        return /^\d{1,5}$/.test(String(value)) && Number(value) >= 1 && Number(value) <= 65535;
    }

    function ipToNumber(ip) {
        return String(ip).split(".").reduce((result, octet) => ((result << 8) + Number(octet)) >>> 0, 0);
    }

    function ipMatches(pattern, ip) {
        if (pattern === "any") {
            return true;
        }
        const parts = pattern.split("/");
        if (parts.length === 1) {
            return parts[0] === ip;
        }
        const prefix = Number(parts[1]);
        const mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
        return (ipToNumber(parts[0]) & mask) === (ipToNumber(ip) & mask);
    }

    function markInvalid(input, invalid) {
        input.classList.toggle("is-invalid", invalid);
    }

    function validateRuleForm() {
        const fields = {
            name: elements.ruleName.value.trim(),
            source: elements.source.value.trim(),
            destination: elements.destination.value.trim(),
            port: elements.port.value.trim()
        };
        let valid = true;
        const nameInvalid = !fields.name || fields.name.length > 60;
        const sourceInvalid = !isValidIpOrCidr(fields.source);
        const destinationInvalid = !isValidIpOrCidr(fields.destination);
        const portInvalid = !isValidPortOrAny(fields.port);
        markInvalid(elements.ruleName, nameInvalid);
        markInvalid(elements.source, sourceInvalid);
        markInvalid(elements.destination, destinationInvalid);
        markInvalid(elements.port, portInvalid);
        valid = !nameInvalid && !sourceInvalid && !destinationInvalid && !portInvalid;
        return valid;
    }

    function normalizePriority(value, max) {
        const number = Number(value);
        if (!Number.isFinite(number)) {
            return max;
        }
        return Math.max(1, Math.min(Math.round(number), max));
    }

    function renderRules() {
        elements.ruleCount.textContent = `${state.rules.length} rule${state.rules.length === 1 ? "" : "s"}`;
        elements.ruleList.innerHTML = state.rules.length
            ? state.rules.map((rule, index) => `
                <article class="rule-item">
                    <span class="rule-priority">${index + 1}</span>
                    <div>
                        <p class="rule-title">${TOOL.escapeHtml(rule.name)}</p>
                        <p class="rule-meta">
                            ${TOOL.escapeHtml(rule.action.toUpperCase())} ·
                            ${TOOL.escapeHtml(rule.direction)} ·
                            ${TOOL.escapeHtml(rule.protocol)} ·
                            ${TOOL.escapeHtml(rule.source)} → ${TOOL.escapeHtml(rule.destination)}:${TOOL.escapeHtml(rule.destinationPort)}
                        </p>
                    </div>
                    <div class="rule-actions">
                        <button class="rule-action" type="button" data-rule-edit="${TOOL.escapeHtml(rule.id)}"
                                aria-label="Edit rule ${TOOL.escapeHtml(rule.name)}" title="Edit">
                            <i class="bi bi-pencil" aria-hidden="true"></i>
                        </button>
                        <button class="rule-action rule-action--danger" type="button" data-rule-delete="${TOOL.escapeHtml(rule.id)}"
                                aria-label="Delete rule ${TOOL.escapeHtml(rule.name)}" title="Delete">
                            <i class="bi bi-trash3" aria-hidden="true"></i>
                        </button>
                    </div>
                </article>`).join("")
            : '<div class="hub-empty"><i class="bi bi-list-check" aria-hidden="true"></i><p>No rules. Add a rule or reset the defaults.</p></div>';

        elements.priority.max = String(Math.max(1, state.rules.length + (state.editingRuleId ? 0 : 1)));
    }

    function resetRuleForm() {
        state.editingRuleId = "";
        elements.ruleForm.reset();
        elements.ruleId.value = "";
        elements.direction.value = "inbound";
        elements.action.value = "allow";
        elements.protocol.value = "TCP";
        elements.source.value = "any";
        elements.destination.value = "any";
        elements.port.value = "any";
        elements.priority.value = "1";
        elements.saveRule.innerHTML = '<i class="bi bi-plus-lg" aria-hidden="true"></i> Add rule';
        elements.cancelEdit.classList.add("is-hidden");
        [elements.ruleName, elements.source, elements.destination, elements.port]
            .forEach((input) => input.classList.remove("is-invalid"));
    }

    function startEditRule(ruleId) {
        const rule = state.rules.find((item) => item.id === ruleId);
        if (!rule) {
            return;
        }
        state.editingRuleId = ruleId;
        elements.ruleId.value = rule.id;
        elements.ruleName.value = rule.name;
        elements.direction.value = rule.direction;
        elements.action.value = rule.action;
        elements.protocol.value = rule.protocol;
        elements.source.value = rule.source;
        elements.destination.value = rule.destination;
        elements.port.value = rule.destinationPort;
        elements.priority.value = String(state.rules.findIndex((item) => item.id === ruleId) + 1);
        elements.saveRule.innerHTML = '<i class="bi bi-check2" aria-hidden="true"></i> Save changes';
        elements.cancelEdit.classList.remove("is-hidden");
        elements.ruleName.focus();
    }

    function handleRuleSubmit(event) {
        event.preventDefault();
        if (!validateRuleForm()) {
            TOOL.notify("Check the highlighted firewall fields.", "error");
            return;
        }

        const rule = {
            id: state.editingRuleId || uid("rule"),
            name: elements.ruleName.value.trim(),
            direction: elements.direction.value,
            action: elements.action.value,
            protocol: elements.protocol.value,
            source: elements.source.value.trim(),
            destination: elements.destination.value.trim(),
            destinationPort: elements.port.value.trim()
        };
        const maxPriority = state.rules.length + (state.editingRuleId ? 0 : 1);
        const priority = normalizePriority(elements.priority.value, maxPriority);

        if (state.editingRuleId) {
            const existingIndex = state.rules.findIndex((item) => item.id === state.editingRuleId);
            if (existingIndex >= 0) {
                state.rules.splice(existingIndex, 1);
            }
        }
        state.rules.splice(priority - 1, 0, rule);
        const wasEditing = Boolean(state.editingRuleId);
        saveRules();
        resetRuleForm();
        renderRules();
        TOOL.notify(wasEditing ? "Firewall rule updated." : "Firewall rule added.", "info");
    }

    function deleteRule(ruleId) {
        const rule = state.rules.find((item) => item.id === ruleId);
        if (!rule) {
            return;
        }
        if (!window.confirm(`Delete the rule “${rule.name}”?`)) {
            return;
        }
        state.rules = state.rules.filter((item) => item.id !== ruleId);
        if (state.editingRuleId === ruleId) {
            resetRuleForm();
        }
        saveRules();
        renderRules();
        TOOL.notify("Firewall rule deleted.", "info");
    }

    function serviceForPort(port, protocol) {
        if (protocol === "ICMP") {
            return "ICMP echo";
        }
        return COMMON_SERVICES[Number(port)] || "Unknown service";
    }

    function packetDetails(packet) {
        return `
            <div class="packet-detail"><span>Direction</span><strong>${TOOL.escapeHtml(packet.direction)}</strong></div>
            <div class="packet-detail"><span>Protocol</span><strong>${TOOL.escapeHtml(packet.protocol)}</strong></div>
            <div class="packet-detail"><span>Source</span><strong>${TOOL.escapeHtml(packet.source)}:${packet.sourcePort}</strong></div>
            <div class="packet-detail"><span>Destination</span><strong>${TOOL.escapeHtml(packet.destination)}:${packet.destinationPort}</strong></div>`;
    }

    function matchRule(rule, packet) {
        const checks = [
            ["direction", rule.direction === packet.direction],
            ["protocol", rule.protocol === "any" || rule.protocol === packet.protocol],
            ["source address", ipMatches(rule.source, packet.source)],
            ["destination address", ipMatches(rule.destination, packet.destination)],
            ["destination port", rule.destinationPort === "any" || Number(rule.destinationPort) === packet.destinationPort]
        ];
        return {
            matches: checks.every((entry) => entry[1]),
            checks
        };
    }

    function createTraceStep(icon, title, text) {
        const item = document.createElement("li");
        item.className = "trace-step";
        item.innerHTML = `
            <span class="trace-dot"><i class="bi ${icon}" aria-hidden="true"></i></span>
            <div><strong>${TOOL.escapeHtml(title)}</strong><small>${TOOL.escapeHtml(text)}</small></div>`;
        return item;
    }

    function setVerdict(type, icon, text) {
        elements.verdict.className = `packet-verdict packet-verdict--${type}`;
        elements.verdict.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i><span>${TOOL.escapeHtml(text)}</span>`;
    }

    function validatePacket() {
        const checks = [
            [elements.packetSource, isValidIp(elements.packetSource.value.trim())],
            [elements.packetDestination, isValidIp(elements.packetDestination.value.trim())],
            [elements.packetSourcePort, isPortNumber(elements.packetSourcePort.value)],
            [elements.packetDestinationPort, isPortNumber(elements.packetDestinationPort.value)]
        ];
        checks.forEach(([input, valid]) => input.classList.toggle("is-invalid", !valid));
        return checks.every((entry) => entry[1]);
    }

    async function processPacket(event) {
        event.preventDefault();
        if (!validatePacket()) {
            TOOL.notify("Enter valid IPv4 addresses and ports from 1–65535.", "error");
            return;
        }

        const packet = {
            direction: elements.packetDirection.value,
            protocol: elements.packetProtocol.value,
            source: elements.packetSource.value.trim(),
            sourcePort: Number(elements.packetSourcePort.value),
            destination: elements.packetDestination.value.trim(),
            destinationPort: Number(elements.packetDestinationPort.value)
        };
        const token = ++state.traceToken;
        elements.trace.innerHTML = "";
        elements.packetDetail.innerHTML = packetDetails(packet);
        setVerdict("pending", "bi-hourglass-split", "Evaluating rules…");

        const steps = [];
        let decision = "block";
        let matchedRuleIndex = -1;

        steps.push({
            icon: "bi-box-arrow-in-right",
            title: "Packet created",
            text: `${packet.protocol} ${packet.source}:${packet.sourcePort} → ${packet.destination}:${packet.destinationPort} (${packet.direction}).`
        });

        for (let index = 0; index < state.rules.length; index += 1) {
            const rule = state.rules[index];
            const result = matchRule(rule, packet);
            if (result.matches) {
                decision = rule.action;
                matchedRuleIndex = index;
                steps.push({
                    icon: rule.action === "allow" ? "bi-check2-circle" : "bi-slash-circle",
                    title: `Rule ${index + 1} matched: ${rule.name}`,
                    text: `Direction, protocol, addresses, and port match. The packet is ${rule.action.toUpperCase()}ed and evaluation stops.`
                });
                break;
            }
            const failed = result.checks.filter((entry) => !entry[1]).map((entry) => entry[0]);
            steps.push({
                icon: "bi-arrow-return-right",
                title: `Rule ${index + 1} did not match`,
                text: `No match on: ${failed.join(", ")}. Continue to the next rule.`
            });
        }

        if (matchedRuleIndex === -1) {
            steps.push({
                icon: "bi-shield-x",
                title: "No rule matched — default deny",
                text: "The firewall falls back to its safe default and blocks the packet."
            });
        }

        for (const step of steps) {
            if (token !== state.traceToken) {
                return;
            }
            elements.trace.appendChild(createTraceStep(step.icon, step.title, step.text));
            await delay(230);
        }

        if (token !== state.traceToken) {
            return;
        }
        if (decision === "allow") {
            setVerdict("allow", "bi-check2-circle", "ALLOW — packet forwarded to the protected network.");
        } else {
            setVerdict("block", "bi-slash-circle", "BLOCK — packet dropped before reaching its destination.");
        }
    }

    function randomPacket() {
        const protocols = ["TCP", "UDP"];
        const destinations = [
            { ip: "192.168.1.10", port: 443 },
            { ip: "192.168.1.10", port: 22 },
            { ip: "198.51.100.20", port: 53 },
            { ip: "198.51.100.40", port: 443 },
            { ip: "192.168.1.15", port: 8080 }
        ];
        const direction = Math.random() > 0.45 ? "inbound" : "outbound";
        const destination = destinations[Math.floor(Math.random() * destinations.length)];
        elements.packetDirection.value = direction;
        elements.packetProtocol.value = protocols[Math.floor(Math.random() * protocols.length)];
        elements.packetSource.value = direction === "inbound" ? "203.0.113.24" : "192.168.1.42";
        elements.packetSourcePort.value = String(49152 + Math.floor(Math.random() * 10000));
        elements.packetDestination.value = destination.ip;
        elements.packetDestinationPort.value = String(destination.port);
        TOOL.notify("Random synthetic packet generated.", "info");
    }

    /* ================= VPN ================= */
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    async function deriveDemoKey() {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error("Web Crypto is not available in this browser.");
        }
        const material = await window.crypto.subtle.digest(
            "SHA-256",
            encoder.encode("CyberLens browser-only VPN teaching key")
        );
        return window.crypto.subtle.importKey(
            "raw",
            material,
            { name: "AES-GCM" },
            false,
            ["encrypt", "decrypt"]
        );
    }

    function toHex(bytes) {
        return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    }

    async function encryptPayload(text) {
        const key = await deriveDemoKey();
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            encoder.encode(text)
        );
        return {
            cipherText: toHex(new Uint8Array(encrypted)),
            iv
        };
    }

    async function decryptPayload(hex, iv) {
        const key = await deriveDemoKey();
        const bytes = new Uint8Array(hex.match(/.{2}/g).map((pair) => parseInt(pair, 16)));
        const decrypted = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv },
            key,
            bytes
        );
        return decoder.decode(decrypted);
    }

    function resetVpnRoute() {
        elements.vpnNodes.forEach((node) => node.classList.remove("is-active"));
        document.querySelectorAll(".vpn-link").forEach((link) => link.classList.remove("is-active"));
    }

    function activateVpnNode(index) {
        elements.vpnNodes.forEach((node, nodeIndex) => {
            node.classList.toggle("is-active", nodeIndex === index);
        });
        document.querySelectorAll(".vpn-link").forEach((link, linkIndex) => {
            link.classList.toggle("is-active", linkIndex < index);
        });
    }

    function setVpnResult(type, icon, text) {
        elements.vpnResult.className = `packet-verdict packet-verdict--${type} mt-3`;
        elements.vpnResult.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i><span>${TOOL.escapeHtml(text)}</span>`;
    }

    function setVpnMode(mode) {
        state.vpnMode = mode;
        document.querySelectorAll("[data-vpn-mode]").forEach((button) => {
            button.classList.toggle("btn-accent", button.dataset.vpnMode === mode);
            button.classList.toggle("btn-hub-ghost", button.dataset.vpnMode !== mode);
        });
        const vpnOn = mode === "vpn";
        elements.vpnModeLabel.textContent = vpnOn ? "VPN protected" : "Normal traffic";
        elements.vpnModePill.classList.toggle("is-live", vpnOn);
        elements.vpnModePill.classList.toggle("is-error", !vpnOn);
        document.getElementById("vpn-node-gateway").querySelector("span").textContent =
            vpnOn ? "VPN tunnel" : "Internet route";
        elements.vpnStageLabel.textContent = "Ready to transmit.";
        resetVpnRoute();
    }

    async function runVpn() {
        const payload = elements.vpnPayload.value.trim();
        if (!payload) {
            TOOL.notify("Enter a short message to transmit.", "error");
            elements.vpnPayload.focus();
            return;
        }

        const token = ++state.vpnToken;
        elements.vpnRun.disabled = true;
        elements.vpnTrace.innerHTML = "";
        elements.vpnPayloadView.textContent = payload;
        elements.vpnCipherView.textContent = "Encryption has not started.";
        elements.vpnDecryptedView.textContent = "No message delivered yet.";
        resetVpnRoute();
        setVpnResult("pending", "bi-hourglass-split", "Starting transmission…");

        let cipherText = "";
        let iv = null;
        let decrypted = payload;
        if (state.vpnMode === "vpn") {
            try {
                const encrypted = await encryptPayload(payload);
                cipherText = encrypted.cipherText;
                iv = encrypted.iv;
                elements.vpnCipherView.textContent = cipherText;
            } catch (error) {
                setVpnResult("block", "bi-exclamation-triangle", error.message || "Encryption failed.");
                elements.vpnRun.disabled = false;
                return;
            }
        }

        const stages = state.vpnMode === "vpn"
            ? [
                {
                    node: 0,
                    title: "1. Payload prepared on the device",
                    text: "The message exists as readable plaintext inside the browser."
                },
                {
                    node: 0,
                    title: "2. AES-GCM encryption",
                    text: `A random 96-bit IV and a browser-generated ciphertext are created. IV: ${TOOL.escapeHtml(toHex(iv))}.`
                },
                {
                    node: 2,
                    title: "3. Encrypted packet crosses the tunnel",
                    text: "Intermediary network points can see routing information but not the clear message."
                },
                {
                    node: 3,
                    title: "4. VPN server decrypts",
                    text: "The gateway decrypts the packet before forwarding it to the destination."
                },
                {
                    node: 3,
                    title: "5. Destination receives the message",
                    text: "The destination receives readable plaintext again."
                }
            ]
            : [
                {
                    node: 0,
                    title: "1. Payload prepared on the device",
                    text: "The message is readable before it leaves the device."
                },
                {
                    node: 1,
                    title: "2. Local network forwards traffic",
                    text: "No VPN tunnel is used, so the payload remains in its original form."
                },
                {
                    node: 2,
                    title: "3. Traffic crosses the internet",
                    text: "A simplified diagram shows the message as potentially visible along the route."
                },
                {
                    node: 3,
                    title: "4. Destination receives the message",
                    text: "The destination receives the same plaintext that was sent."
                }
            ];

        for (const [index, stage] of stages.entries()) {
            if (token !== state.vpnToken) {
                elements.vpnRun.disabled = false;
                return;
            }
            activateVpnNode(stage.node);
            elements.vpnStageLabel.textContent = stage.title.replace(/^\d+\.\s*/, "");
            elements.vpnTrace.appendChild(createTraceStep("bi-arrow-right", stage.title, stage.text));
            if (state.vpnMode === "vpn" && index === 1) {
                elements.vpnPayloadView.textContent = "Plaintext hidden inside the encrypted packet.";
            }
            if (state.vpnMode === "vpn" && index === 3) {
                try {
                    decrypted = await decryptPayload(cipherText, iv);
                    elements.vpnDecryptedView.textContent = decrypted;
                } catch (error) {
                    elements.vpnDecryptedView.textContent = "Decryption failed in this browser.";
                }
            }
            if (state.vpnMode === "normal" && index === 3) {
                elements.vpnDecryptedView.textContent = payload;
            }
            if (state.vpnMode === "normal" && index === 2) {
                elements.vpnPayloadView.textContent = `${payload}\n\n(visible on the simulated route)`;
            }
            await delay(560);
        }

        if (token !== state.vpnToken) {
            elements.vpnRun.disabled = false;
            return;
        }

        if (state.vpnMode === "vpn") {
            elements.vpnStageLabel.textContent = "Transmission complete · encrypted in transit.";
            setVpnResult("allow", "bi-shield-check", "Encryption and decryption completed successfully.");
        } else {
            elements.vpnStageLabel.textContent = "Transmission complete · no tunnel used.";
            setVpnResult("block", "bi-eye", "Example delivered without encryption along the simulated route.");
        }
        elements.vpnRun.disabled = false;
    }

    /* ================= PORT SCANNER ================= */
    function parsePorts(raw) {
        const tokens = String(raw).split(",").map((item) => item.trim()).filter(Boolean);
        if (!tokens.length) {
            throw new Error("Enter at least one port.");
        }
        const ports = new Set();
        tokens.forEach((token) => {
            if (/^\d+$/.test(token)) {
                const port = Number(token);
                if (port < 1 || port > 65535) {
                    throw new Error(`Port ${token} is outside 1–65535.`);
                }
                ports.add(port);
                return;
            }
            const range = token.match(/^(\d+)-(\d+)$/);
            if (!range) {
                throw new Error(`“${token}” is not a valid port or range.`);
            }
            const start = Number(range[1]);
            const end = Number(range[2]);
            if (start < 1 || end > 65535 || start > end) {
                throw new Error(`“${token}” is not a valid port range.`);
            }
            if (end - start > 29) {
                throw new Error("A single range must contain 30 ports or fewer.");
            }
            for (let port = start; port <= end; port += 1) {
                ports.add(port);
            }
        });
        const sorted = Array.from(ports).sort((a, b) => a - b);
        if (sorted.length > 30) {
            throw new Error("Scan at most 30 ports at a time.");
        }
        return sorted;
    }

    function updateScanProgress(completed, total) {
        const percent = Math.round((completed / total) * 100);
        elements.scanProgressBar.style.width = `${percent}%`;
        elements.scanProgress.setAttribute("aria-valuenow", String(percent));
        elements.scanProgressValue.textContent = `${percent}%`;
        elements.scanProgressLabel.textContent = `Scanned ${completed} of ${total} ports`;
    }

    function resetScanUi(ports) {
        elements.scanResultsBody.innerHTML = ports.map((port) => `
            <tr data-scan-port="${port}">
                <td class="hub-mono">${port}</td>
                <td>TCP</td>
                <td><span class="scan-state hub-muted">PENDING</span></td>
                <td class="hub-muted">Waiting…</td>
            </tr>`).join("");
        elements.scanLog.innerHTML = "";
        elements.scanResultSummary.textContent = "Scan in progress…";
        elements.scanProgressBar.style.width = "0%";
        elements.scanProgress.setAttribute("aria-valuenow", "0");
        elements.scanProgressValue.textContent = "0%";
        elements.scanProgressLabel.textContent = `Scanned 0 of ${ports.length} ports`;
    }

    async function startScan() {
        if (state.scanning) {
            return;
        }
        let ports;
        try {
            ports = parsePorts(elements.scanPorts.value);
        } catch (error) {
            TOOL.notify(error.message, "error");
            elements.scanPorts.classList.add("is-invalid");
            return;
        }
        elements.scanPorts.classList.remove("is-invalid");

        const target = SCAN_TARGETS[elements.scanTarget.value];
        if (!target) {
            TOOL.notify("Choose a virtual target.", "error");
            return;
        }

        state.scanning = true;
        const token = ++state.scanToken;
        elements.scanStart.disabled = true;
        elements.scanStop.disabled = false;
        resetScanUi(ports);
        const counts = { open: 0, closed: 0, filtered: 0 };

        const logLine = (text, className) => {
            const line = document.createElement("p");
            if (className) {
                line.className = className;
            }
            line.textContent = text;
            elements.scanLog.appendChild(line);
            elements.scanLog.scrollTop = elements.scanLog.scrollHeight;
        };

        logLine(`$ scan --target ${target.hostname} --ports ${ports.join(",")}`, "is-accent");
        logLine("Local virtual scanner started. No packets leave the browser.");

        for (let index = 0; index < ports.length; index += 1) {
            if (token !== state.scanToken || !state.scanning) {
                break;
            }
            const port = ports[index];
            const resultState = target.ports[port] || "closed";
            counts[resultState] += 1;
            const row = elements.scanResultsBody.querySelector(`[data-scan-port="${port}"]`);
            const service = resultState === "open"
                ? (COMMON_SERVICES[port] || "Unknown service")
                : (resultState === "filtered" ? "No response" : "Closed");
            if (row) {
                row.innerHTML = `
                    <td class="hub-mono">${port}</td>
                    <td>TCP</td>
                    <td><span class="scan-state scan-state--${resultState}">${resultState.toUpperCase()}</span></td>
                    <td class="${resultState === "closed" ? "hub-muted" : ""}">${TOOL.escapeHtml(service)}</td>`;
            }
            logLine(
                `[${String(index + 1).padStart(2, "0")}/${ports.length}] port ${port}/tcp → ${resultState.toUpperCase()}`,
                resultState === "open" ? "is-accent" : (resultState === "filtered" ? "is-warning" : "")
            );
            updateScanProgress(index + 1, ports.length);
            await delay(260 + Math.floor(Math.random() * 120));
        }

        state.scanning = false;
        elements.scanStart.disabled = false;
        elements.scanStop.disabled = true;

        if (token !== state.scanToken) {
            logLine("Scan stopped by the user.", "is-warning");
            elements.scanResultSummary.textContent = "Scan stopped.";
            return;
        }

        elements.scanResultSummary.textContent =
            `${counts.open} open · ${counts.closed} closed · ${counts.filtered} filtered`;
        logLine(
            `Scan complete: ${counts.open} open, ${counts.closed} closed, ${counts.filtered} filtered.`,
            "is-accent"
        );
        TOOL.notify("Virtual scan complete.", "info");
    }

    function stopScan() {
        if (!state.scanning) {
            return;
        }
        state.scanToken += 1;
        state.scanning = false;
        elements.scanStart.disabled = false;
        elements.scanStop.disabled = true;
        const line = document.createElement("p");
        line.className = "is-warning";
        line.textContent = "[!] Stop requested. No real network activity was interrupted.";
        elements.scanLog.appendChild(line);
        elements.scanResultSummary.textContent = "Scan stopped before completion.";
    }

    /* ================= TABS ================= */
    function activateTab(name) {
        const target = ["firewall", "vpn", "scanner"].includes(name) ? name : "firewall";
        document.querySelectorAll("[data-sim-target]").forEach((button) => {
            const active = button.dataset.simTarget === target;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-selected", active ? "true" : "false");
            button.tabIndex = active ? 0 : -1;
        });
        document.querySelectorAll(".sim-panel").forEach((panel) => {
            panel.hidden = panel.id !== `sim-panel-${target}`;
        });
        if (window.history && window.history.replaceState) {
            const hash = target === "firewall" ? "" : `#${target === "scanner" ? "port-scanner" : target}`;
            window.history.replaceState(null, "", `${window.location.pathname}${hash}`);
        }
    }

    function bindSimulatorEvents() {
        document.querySelectorAll("[data-sim-target]").forEach((button) => {
            button.addEventListener("click", () => activateTab(button.dataset.simTarget));
            button.addEventListener("keydown", (event) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
                    return;
                }
                event.preventDefault();
                const tabs = Array.from(document.querySelectorAll("[data-sim-target]"));
                const currentIndex = tabs.indexOf(button);
                let nextIndex = currentIndex;
                if (event.key === "ArrowLeft") {
                    nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                } else if (event.key === "ArrowRight") {
                    nextIndex = (currentIndex + 1) % tabs.length;
                } else if (event.key === "Home") {
                    nextIndex = 0;
                } else if (event.key === "End") {
                    nextIndex = tabs.length - 1;
                }
                tabs[nextIndex].focus();
                activateTab(tabs[nextIndex].dataset.simTarget);
            });
        });

        elements.ruleForm.addEventListener("submit", handleRuleSubmit);
        elements.cancelEdit.addEventListener("click", resetRuleForm);
        elements.ruleList.addEventListener("click", (event) => {
            const editButton = event.target.closest("[data-rule-edit]");
            const deleteButton = event.target.closest("[data-rule-delete]");
            if (editButton) {
                startEditRule(editButton.dataset.ruleEdit);
            }
            if (deleteButton) {
                deleteRule(deleteButton.dataset.ruleDelete);
            }
        });
        elements.resetRules.addEventListener("click", () => {
            if (!window.confirm("Replace the current rules with the default firewall rules?")) {
                return;
            }
            state.rules = DEFAULT_RULES.map((rule) => ({ ...rule, id: uid("rule") }));
            resetRuleForm();
            saveRules();
            renderRules();
            TOOL.notify("Default firewall rules restored.", "info");
        });
        elements.packetForm.addEventListener("submit", processPacket);
        elements.randomPacket.addEventListener("click", randomPacket);

        document.querySelectorAll("[data-vpn-mode]").forEach((button) => {
            button.addEventListener("click", () => {
                setVpnMode(button.dataset.vpnMode);
                TOOL.notify(
                    button.dataset.vpnMode === "vpn"
                        ? "VPN mode selected. The payload will be encrypted in the browser."
                        : "Normal mode selected. The payload remains readable in this simulation.",
                    "info"
                );
            });
        });
        elements.vpnRun.addEventListener("click", runVpn);

        elements.scanTarget.addEventListener("change", () => {
            const target = SCAN_TARGETS[elements.scanTarget.value];
            if (target) {
                elements.scanTargetDescription.textContent = target.description;
            }
        });
        elements.scanStart.addEventListener("click", startScan);
        elements.scanStop.addEventListener("click", stopScan);

        const initialHash = window.location.hash.replace("#", "");
        if (initialHash === "vpn") {
            activateTab("vpn");
        } else if (initialHash === "port-scanner" || initialHash === "scanner") {
            activateTab("scanner");
        }
    }

    state.rules = readSavedRules();
    renderRules();
    setVpnMode("vpn");
    bindSimulatorEvents();
})();
