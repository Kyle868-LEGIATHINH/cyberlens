/*
 * CyberLens — Threat Intelligence
 * API thật: NVD (các CVE có gắn nhãn CISA KEV). Toàn bộ số liệu
 * malware/phishing/ransomware và bản đồ trong file này là dữ liệu mẫu cố định,
 * được ghi nhãn rõ ràng trên giao diện.
 */
(function () {
    "use strict";

    const API_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0";
    const CACHE_KEY = "cyberlens.kev.cache.v2";
    const CACHE_TTL = 30 * 60 * 1000;
    const TOOL = window.CyberLens;

    if (!TOOL) {
        return;
    }

    const elements = {
        dateFilter: document.getElementById("ti-date-filter"),
        categoryFilter: document.getElementById("ti-category-filter"),
        resetFilters: document.getElementById("ti-reset-filters"),
        filterSummary: document.getElementById("ti-filter-summary"),
        sourcePill: document.getElementById("ti-source-pill"),
        sourceText: document.getElementById("ti-source-text"),
        categoryChart: document.getElementById("ti-category-chart"),
        trendChart: document.getElementById("ti-trend-chart"),
        incidentList: document.getElementById("ti-incident-list"),
        incidentCount: document.getElementById("ti-incident-count"),
        kevList: document.getElementById("ti-kev-list"),
        kevSummary: document.getElementById("ti-kev-summary"),
        kevMessage: document.getElementById("ti-kev-message"),
        statMalware: document.getElementById("ti-stat-malware"),
        statPhishing: document.getElementById("ti-stat-phishing"),
        statRansomware: document.getElementById("ti-stat-ransomware"),
        statOther: document.getElementById("ti-stat-other")
    };

    const state = {
        range: "all",
        category: "all",
        kev: [],
        kevStatus: "loading",
        kevMeta: null,
        kevError: "",
        requestController: null
    };

    const CATEGORY_LABELS = {
        malware: "Malware",
        phishing: "Phishing",
        ransomware: "Ransomware",
        vulnerability: "Vulnerability",
        other: "Other"
    };

    function dateDaysAgo(days, hour) {
        const date = new Date();
        date.setDate(date.getDate() - days);
        date.setHours(hour || 10, 0, 0, 0);
        return date;
    }

    /*
     * Bộ dữ liệu mẫu cố định. Ngày được tính tương đối với hôm nay để bộ lọc
     * ngày vẫn có ý nghĩa, nhưng nội dung và con số không phải dữ liệu thời gian thực.
     */
    const SAMPLE_INCIDENTS = [
        {
            id: "sample-malware-01",
            category: "malware",
            severity: "high",
            title: "Infostealer hidden in a fake productivity installer",
            summary: "A classroom scenario showing how a malicious installer can try to collect browser data.",
            date: dateDaysAgo(1, 9),
            region: "Europe",
            source: "Educational scenario"
        },
        {
            id: "sample-phishing-01",
            category: "phishing",
            severity: "critical",
            title: "Credential phishing page imitates a university portal",
            summary: "The page copies a familiar login screen and sends entered credentials to an unknown server.",
            date: dateDaysAgo(2, 14),
            region: "Asia",
            source: "Educational scenario"
        },
        {
            id: "sample-ransomware-01",
            category: "ransomware",
            severity: "critical",
            title: "Ransomware blocked after unusual file encryption activity",
            summary: "A simulated endpoint alert shows rapid file changes and a request for payment.",
            date: dateDaysAgo(3, 8),
            region: "North America",
            source: "Educational scenario"
        },
        {
            id: "sample-other-01",
            category: "other",
            severity: "medium",
            title: "Exposed test service discovered during a lab review",
            summary: "A forgotten staging service has default settings and should be removed from the public lab network.",
            date: dateDaysAgo(4, 16),
            region: "Europe",
            source: "Educational scenario"
        },
        {
            id: "sample-malware-02",
            category: "malware",
            severity: "medium",
            title: "Suspicious browser extension requests broad permissions",
            summary: "The extension asks to read every website and clipboard, which is unnecessary for its stated purpose.",
            date: dateDaysAgo(6, 11),
            region: "South America",
            source: "Educational scenario"
        },
        {
            id: "sample-phishing-02",
            category: "phishing",
            severity: "high",
            title: "Invoice email uses a look-alike reply address",
            summary: "The visible display name is familiar, but the actual domain contains a small spelling change.",
            date: dateDaysAgo(8, 13),
            region: "Africa",
            source: "Educational scenario"
        },
        {
            id: "sample-ransomware-02",
            category: "ransomware",
            severity: "critical",
            title: "Remote access account used in a ransomware scenario",
            summary: "A lab exercise shows why MFA and least privilege reduce the impact of a stolen password.",
            date: dateDaysAgo(10, 7),
            region: "Asia",
            source: "Educational scenario"
        },
        {
            id: "sample-other-02",
            category: "other",
            severity: "medium",
            title: "Old TLS configuration flagged during a web review",
            summary: "A practice application still permits an obsolete protocol version and needs an update.",
            date: dateDaysAgo(12, 15),
            region: "Australia",
            source: "Educational scenario"
        },
        {
            id: "sample-malware-03",
            category: "malware",
            severity: "high",
            title: "USB device tries to launch an unknown executable",
            summary: "The simulation emphasizes disabling autorun and scanning removable media before use.",
            date: dateDaysAgo(16, 10),
            region: "North America",
            source: "Educational scenario"
        },
        {
            id: "sample-phishing-03",
            category: "phishing",
            severity: "medium",
            title: "Fake delivery message asks for a small redelivery fee",
            summary: "Urgency and a payment link are warning signs; the tracking number does not match a known carrier.",
            date: dateDaysAgo(20, 12),
            region: "Europe",
            source: "Educational scenario"
        },
        {
            id: "sample-ransomware-03",
            category: "ransomware",
            severity: "high",
            title: "Unusual backup deletion precedes a simulated ransom note",
            summary: "The scenario demonstrates why offline backups and alerting on backup changes are important.",
            date: dateDaysAgo(25, 18),
            region: "Asia",
            source: "Educational scenario"
        },
        {
            id: "sample-other-03",
            category: "other",
            severity: "low",
            title: "Public file share exposes a temporary report",
            summary: "A practice data-sharing review finds that a report was left publicly accessible longer than intended.",
            date: dateDaysAgo(35, 9),
            region: "Africa",
            source: "Educational scenario"
        },
        {
            id: "sample-malware-04",
            category: "malware",
            severity: "high",
            title: "Malicious macro disabled before document content runs",
            summary: "A teaching example shows how email gateways and endpoint policies can stop script execution.",
            date: dateDaysAgo(46, 11),
            region: "South America",
            source: "Educational scenario"
        },
        {
            id: "sample-phishing-04",
            category: "phishing",
            severity: "high",
            title: "MFA fatigue prompt reported by a student",
            summary: "Repeated unexpected approval prompts should be reported, not accepted to make them stop.",
            date: dateDaysAgo(58, 14),
            region: "North America",
            source: "Educational scenario"
        },
        {
            id: "sample-ransomware-04",
            category: "ransomware",
            severity: "critical",
            title: "Simulated hospital network isolates affected segment",
            summary: "Segmenting the network limits lateral movement while responders investigate an encrypted host.",
            date: dateDaysAgo(72, 8),
            region: "Europe",
            source: "Educational scenario"
        },
        {
            id: "sample-other-04",
            category: "other",
            severity: "low",
            title: "Weak password policy found in an internal training app",
            summary: "The lab app accepts short passwords and needs length, uniqueness, and rate-limit controls.",
            date: dateDaysAgo(88, 16),
            region: "Asia",
            source: "Educational scenario"
        }
    ];

    function getRangeCutoff() {
        if (state.range === "all") {
            return null;
        }
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - Number(state.range));
        cutoff.setHours(0, 0, 0, 0);
        return cutoff;
    }

    function matchesFilters(item) {
        const cutoff = getRangeCutoff();
        const itemDate = new Date(item.date);
        if (cutoff && (Number.isNaN(itemDate.getTime()) || itemDate < cutoff)) {
            return false;
        }
        return state.category === "all" || state.category === item.category;
    }

    function filteredSamples() {
        return SAMPLE_INCIDENTS.filter(matchesFilters);
    }

    function setSourceStatus(type, text) {
        if (!elements.sourcePill || !elements.sourceText) {
            return;
        }
        elements.sourcePill.classList.remove("is-live", "is-error", "is-loading");
        if (type) {
            elements.sourcePill.classList.add(`is-${type}`);
        }
        elements.sourceText.textContent = text;
    }

    function readCache() {
        try {
            const cached = JSON.parse(window.sessionStorage.getItem(CACHE_KEY) || "null");
            if (
                cached &&
                Date.now() - cached.cachedAt < CACHE_TTL &&
                Array.isArray(cached.records) &&
                cached.records.length
            ) {
                return cached;
            }
        } catch (error) {
            return null;
        }
        return null;
    }

    function writeCache(payload) {
        try {
            window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
        } catch (error) {
            /* Bỏ qua nếu trình duyệt không cho phép sessionStorage. */
        }
    }

    function nvdSeverity(cve) {
        const metrics = cve.metrics || {};
        const metricGroups = [
            metrics.cvssMetricV31,
            metrics.cvssMetricV40,
            metrics.cvssMetricV30,
            metrics.cvssMetricV2
        ];
        for (const group of metricGroups) {
            const metric = Array.isArray(group) ? group[0] : null;
            const data = metric && metric.cvssData;
            if (data && data.baseSeverity) {
                return String(data.baseSeverity).toLowerCase();
            }
        }
        return "high";
    }

    function nvdDescription(cve) {
        const descriptions = Array.isArray(cve.descriptions) ? cve.descriptions : [];
        const english = descriptions.find((item) => item && item.lang === "en");
        return english && english.value
            ? english.value
            : "NVD lists this CVE as associated with the CISA Known Exploited Vulnerabilities catalog.";
    }

    function mapNvdRecords(data) {
        return (data.vulnerabilities || [])
            .filter((entry) => entry && entry.cve && entry.cve.id)
            .map((entry) => {
                const cve = entry.cve;
                const affected = cve.affected?.[0]?.affectedData?.[0] || {};
                const vendor = affected.vendor && affected.vendor !== "n/a"
                    ? affected.vendor
                    : "NVD record";
                const product = affected.product && affected.product !== "n/a"
                    ? affected.product
                    : "CVE";
                return {
                    id: cve.id,
                    cve: cve.id,
                    category: "vulnerability",
                    severity: nvdSeverity(cve),
                    title: `${cve.cisaVulnerabilityName || "Known exploited vulnerability"} (${cve.id})`,
                    summary: nvdDescription(cve),
                    date: cve.cisaExploitAdd || cve.published || cve.lastModified,
                    region: "Global",
                    source: "NVD · CISA KEV tagged",
                    vendor,
                    product,
                    ransomwareLink: false,
                    action: cve.cisaRequiredAction || "",
                    url: `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cve.id)}`
                };
            })
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    function buildNvdUrl() {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 90);
        const toNvdDate = (date) => encodeURIComponent(date.toISOString().replace("Z", "+00:00"));
        return `${API_URL}?hasKev&pubStartDate=${toNvdDate(start)}&pubEndDate=${toNvdDate(end)}&resultsPerPage=2000`;
    }

    function applyKevPayload(payload, sourceLabel) {
        state.kev = payload.records;
        state.kevStatus = "live";
        state.kevMeta = {
            count: payload.count,
            catalogVersion: payload.catalogVersion || "",
            released: payload.dateReleased || "",
            fetchedAt: payload.fetchedAt,
            sourceLabel
        };
        state.kevError = "";
        setSourceStatus("live", `NVD KEV live · ${payload.count.toLocaleString("en")} records`);
        renderAll();
    }

    async function loadKev(forceRefresh) {
        if (state.requestController) {
            state.requestController.abort();
        }

        state.kevStatus = state.kev.length ? "live" : "loading";
        state.kevError = "";
        setSourceStatus(state.kev.length ? "live" : "loading",
            state.kev.length ? `Refreshing NVD KEV · ${state.kev.length.toLocaleString("en")} cached records` : "Connecting to NVD…");
        renderKev();

        if (!forceRefresh) {
            const cached = readCache();
            if (cached) {
                applyKevPayload(cached, "Session cache");
                return;
            }
        }

        const controller = new AbortController();
        state.requestController = controller;
        const timeoutId = window.setTimeout(() => controller.abort(), 9000);

        try {
            const response = await fetch(buildNvdUrl(), {
                signal: controller.signal,
                cache: "no-store",
                headers: { "Accept": "application/json" }
            });
            if (!response.ok) {
                throw new Error(`NVD returned HTTP ${response.status}.`);
            }
            const data = await response.json();
            if (!data || !Array.isArray(data.vulnerabilities)) {
                throw new Error("The NVD feed did not contain the expected vulnerability list.");
            }

            const records = mapNvdRecords(data);
            if (!records.length) {
                throw new Error("NVD returned no CISA KEV-tagged vulnerabilities for this date range.");
            }

            const payload = {
                records,
                count: Number(data.totalResults) || records.length,
                catalogVersion: "",
                dateReleased: data.timestamp || "",
                fetchedAt: Date.now(),
                cachedAt: Date.now()
            };
            writeCache(payload);
            applyKevPayload(payload, "Live API");
        } catch (error) {
            state.kevStatus = state.kev.length ? "live" : "error";
            state.kevError = error && error.name === "AbortError"
                ? "The request timed out before NVD responded."
                : (error && error.message ? error.message : "The public feed could not be loaded.");
            setSourceStatus(
                state.kev.length ? "live" : "error",
                state.kev.length
                    ? `NVD KEV cached · ${state.kev.length.toLocaleString("en")} records`
                    : "NVD KEV unavailable · sample-only mode"
            );
            renderKev();
        } finally {
            window.clearTimeout(timeoutId);
            if (state.requestController === controller) {
                state.requestController = null;
            }
        }
    }

    function renderStatsAndCharts() {
        const samples = filteredSamples();
        const counts = {
            malware: 0,
            phishing: 0,
            ransomware: 0,
            other: 0
        };
        samples.forEach((item) => {
            if (Object.prototype.hasOwnProperty.call(counts, item.category)) {
                counts[item.category] += 1;
            } else {
                counts.other += 1;
            }
        });

        elements.statMalware.textContent = String(counts.malware);
        elements.statPhishing.textContent = String(counts.phishing);
        elements.statRansomware.textContent = String(counts.ransomware);
        elements.statOther.textContent = String(counts.other);

        const maxCount = Math.max(1, ...Object.values(counts));
        const chartRows = Object.entries(CATEGORY_LABELS)
            .filter(([key]) => key !== "vulnerability")
            .map(([key, label]) => {
                const value = counts[key] || 0;
                const width = Math.round((value / maxCount) * 100);
                return `
                    <div class="hub-chart-row">
                        <span class="hub-chart-label" title="${label}">${label}</span>
                        <span class="hub-chart-track" role="img" aria-label="${label}: ${value} sample records">
                            <span class="hub-chart-fill" style="width:${width}%"></span>
                        </span>
                        <span class="hub-chart-value">${value}</span>
                    </div>`;
            })
            .join("");
        elements.categoryChart.innerHTML = samples.length
            ? chartRows
            : '<div class="hub-empty"><i class="bi bi-bar-chart" aria-hidden="true"></i><p>No sample records match this filter.</p></div>';

        renderTrendChart(samples);
    }

    function renderTrendChart(samples) {
        const days = [];
        const counts = [];
        for (let offset = 13; offset >= 0; offset -= 1) {
            const day = new Date();
            day.setHours(0, 0, 0, 0);
            day.setDate(day.getDate() - offset);
            days.push(day);
            counts.push(samples.filter((item) => {
                const itemDate = new Date(item.date);
                return itemDate.toDateString() === day.toDateString();
            }).length);
        }

        const width = 620;
        const height = 230;
        const pad = { top: 18, right: 18, bottom: 30, left: 30 };
        const plotWidth = width - pad.left - pad.right;
        const plotHeight = height - pad.top - pad.bottom;
        const max = Math.max(1, ...counts);
        const points = counts.map((count, index) => {
            const x = pad.left + (index / (counts.length - 1)) * plotWidth;
            const y = pad.top + plotHeight - (count / max) * plotHeight;
            return { x, y, count, day: days[index] };
        });
        const line = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
        const area = `${pad.left},${pad.top + plotHeight} ${line} ${pad.left + plotWidth},${pad.top + plotHeight}`;
        const gridLines = [0, 0.5, 1].map((ratio) => {
            const y = pad.top + plotHeight * ratio;
            return `<line class="hub-trend-grid" x1="${pad.left}" y1="${y}" x2="${pad.left + plotWidth}" y2="${y}"/>`;
        }).join("");
        const labels = points.map((point, index) => {
            if (index % 3 !== 0 && index !== points.length - 1) {
                return "";
            }
            const label = point.day.toLocaleDateString("en", { month: "short", day: "numeric" });
            return `<text class="hub-trend-label" x="${point.x}" y="${height - 8}" text-anchor="middle">${TOOL.escapeHtml(label)}</text>`;
        }).join("");
        const dots = points.map((point) => (
            `<circle class="hub-trend-point" cx="${point.x}" cy="${point.y}" r="2.6">
                <title>${point.day.toLocaleDateString("en")}: ${point.count} sample records</title>
             </circle>`
        )).join("");

        elements.trendChart.innerHTML = `
            <svg class="hub-trend-svg" viewBox="0 0 ${width} ${height}" role="img"
                 aria-label="Line chart of sample cyber incidents over the last 14 days. This is illustrative data, not a live feed.">
                <defs>
                    <linearGradient id="trendArea" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stop-color="#00FF9C" stop-opacity="0.18"/>
                        <stop offset="100%" stop-color="#00FF9C" stop-opacity="0"/>
                    </linearGradient>
                </defs>
                ${gridLines}
                <polygon class="hub-trend-area" points="${area}"/>
                <polyline class="hub-trend-line" points="${line}"/>
                ${dots}
                ${labels}
            </svg>
            <p class="hub-small hub-muted mb-0">Trend values are sample records grouped by day. No external activity is monitored.</p>`;
    }

    function severityClass(severity) {
        return ["critical", "high", "medium", "low"].includes(severity) ? severity : "high";
    }

    function renderIncidents() {
        const samples = filteredSamples()
            .slice()
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        elements.incidentCount.textContent = `${samples.length} record${samples.length === 1 ? "" : "s"}`;
        elements.incidentList.innerHTML = samples.length
            ? samples.map((item) => `
                <article class="hub-incident">
                    <div class="hub-incident-head">
                        <span class="hub-badge hub-badge--${severityClass(item.severity)}">${TOOL.escapeHtml(item.severity)}</span>
                        <span class="hub-chip">${TOOL.escapeHtml(CATEGORY_LABELS[item.category] || item.category)}</span>
                    </div>
                    <h3>${TOOL.escapeHtml(item.title)}</h3>
                    <p>${TOOL.escapeHtml(item.summary)}</p>
                    <div class="hub-incident-meta">
                        <span><i class="bi bi-calendar3" aria-hidden="true"></i> ${TOOL.escapeHtml(TOOL.formatDate(item.date))}</span>
                        <span><i class="bi bi-geo-alt" aria-hidden="true"></i> ${TOOL.escapeHtml(item.region)}</span>
                        <span>${TOOL.escapeHtml(item.source)}</span>
                    </div>
                </article>`).join("")
            : '<div class="hub-empty"><i class="bi bi-inbox" aria-hidden="true"></i><p>No sample incidents match the selected filters.</p></div>';
    }

    function renderFilterSummary() {
        const rangeText = {
            all: "All dates",
            "7": "Last 7 days",
            "30": "Last 30 days",
            "90": "Last 90 days"
        }[state.range] || "All dates";
        const categoryText = state.category === "all"
            ? "all categories"
            : CATEGORY_LABELS[state.category].toLowerCase();
        elements.filterSummary.textContent = `${rangeText} · ${categoryText}`;
    }

    function renderKev() {
        if (state.kevStatus === "loading" && !state.kev.length) {
            elements.kevSummary.textContent = "Loading the public feed…";
            elements.kevMessage.innerHTML = "";
            elements.kevList.innerHTML = `
                <div class="hub-loading">
                    <span class="spinner-border" role="status" aria-hidden="true"></span>
                    <span>Requesting CISA KEV-tagged CVEs from the official NVD API…</span>
                </div>`;
            return;
        }

        if (state.kevStatus === "error" && !state.kev.length) {
            elements.kevSummary.textContent = "Live feed unavailable";
            elements.kevMessage.innerHTML = `
                <div class="hub-notice hub-notice--warning" role="status">
                    <i class="bi bi-wifi-off" aria-hidden="true"></i>
                    <span>
                        <strong>Could not load the NVD API.</strong>
                        ${TOOL.escapeHtml(state.kevError)}
                        The rest of this page still shows explicitly labelled educational sample data.
                        Try the refresh button or open the official NVD and CISA catalog links above.
                    </span>
                </div>`;
            elements.kevList.innerHTML = "";
            return;
        }

        const meta = state.kevMeta || {};
        elements.kevSummary.textContent = `${state.kev.length.toLocaleString("en")} recent KEV-tagged CVEs loaded`;
        elements.kevMessage.innerHTML = `
            <div class="hub-notice" role="status">
                <i class="bi bi-cloud-check" aria-hidden="true"></i>
                <span>
                    <strong>Live NVD data, filtered to CISA KEV-tagged CVEs.</strong>
                    The query covers CVEs published in the last 90 days.
                    ${meta.count ? ` NVD reported ${Number(meta.count).toLocaleString("en")} matching records.` : ""}
                    ${meta.released ? ` Retrieved ${TOOL.escapeHtml(TOOL.formatDateTime(meta.released))}.` : ""}
                    ${meta.sourceLabel === "Session cache" ? " This view is using the short-lived browser cache." : ""}
                </span>
            </div>`;

        if (state.category !== "all" && state.category !== "vulnerability") {
            elements.kevList.innerHTML = `
                <div class="hub-empty">
                    <i class="bi bi-filter-circle" aria-hidden="true"></i>
                    <p>The selected category is not part of the NVD/KEV dataset. Choose “Vulnerabilities” or “All categories” to view live records.</p>
                </div>`;
            return;
        }

        const cutoff = getRangeCutoff();
        const filtered = state.kev.filter((item) => {
            if (!cutoff) {
                return true;
            }
            const date = new Date(item.date);
            return !Number.isNaN(date.getTime()) && date >= cutoff;
        });
        const visible = filtered.slice(0, 12);

        if (!filtered.length) {
            elements.kevList.innerHTML = `
                <div class="hub-empty">
                    <i class="bi bi-calendar-x" aria-hidden="true"></i>
                    <p>No KEV-tagged records were added in this date range. Try a wider range.</p>
                </div>`;
            return;
        }

        const rows = visible.map((item) => `
            <article class="hub-incident">
                <div class="hub-incident-head">
                    <span class="hub-badge hub-badge--${severityClass(item.severity)}">${TOOL.escapeHtml(item.severity.toUpperCase())}</span>
                    <span class="hub-chip hub-chip--cyan">${TOOL.escapeHtml(item.cve)}</span>
                </div>
                <h3>${TOOL.escapeHtml(item.title)}</h3>
                <p>${TOOL.escapeHtml(item.summary)}</p>
                <div class="hub-incident-meta">
                    <span><i class="bi bi-calendar3" aria-hidden="true"></i> Added ${TOOL.escapeHtml(TOOL.formatDate(item.date))}</span>
                    <span><i class="bi bi-building" aria-hidden="true"></i> ${TOOL.escapeHtml(item.vendor)}</span>
                    <span>${TOOL.escapeHtml(item.product)}</span>
                    <a class="hub-link" href="${TOOL.escapeHtml(item.url)}" target="_blank" rel="noopener">NVD details</a>
                </div>
            </article>`).join("");

        const moreText = filtered.length > visible.length
            ? `<p class="hub-small hub-muted mt-2 mb-0">Showing the newest ${visible.length} of ${filtered.length} matching KEV-tagged CVEs.</p>`
            : `<p class="hub-small hub-muted mt-2 mb-0">Showing all ${filtered.length} matching KEV-tagged CVEs.</p>`;
        elements.kevList.innerHTML = rows + moreText;
    }

    function renderAll() {
        renderStatsAndCharts();
        renderIncidents();
        renderFilterSummary();
        renderKev();
    }

    function bindEvents() {
        elements.dateFilter.addEventListener("change", (event) => {
            state.range = event.target.value;
            renderAll();
        });

        elements.categoryFilter.addEventListener("change", (event) => {
            state.category = event.target.value;
            renderAll();
        });

        elements.resetFilters.addEventListener("click", () => {
            state.range = "all";
            state.category = "all";
            elements.dateFilter.value = "all";
            elements.categoryFilter.value = "all";
            renderAll();
            TOOL.notify("Threat filters reset.", "info");
        });

        document.querySelectorAll("[data-ti-refresh]").forEach((button) => {
            button.addEventListener("click", async () => {
                button.disabled = true;
                const original = button.innerHTML;
                button.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Refreshing';
                await loadKev(true);
                button.disabled = false;
                button.innerHTML = original;
                if (state.kevStatus === "live") {
                    TOOL.notify("NVD KEV feed refreshed.", "info");
                } else {
                    TOOL.notify("Live feed unavailable; sample labels remain visible.", "warning");
                }
            });
        });
    }

    bindEvents();
    renderAll();
    loadKev(false);
})();
