/*
 * CyberLens Hub — tiện ích dùng chung
 * Các hàm trong file này chỉ thao tác DOM và localStorage của trình duyệt.
 */
(function () {
    "use strict";

    const STORAGE_KEYS = Object.freeze({
        learner: "cyberlens.learner.v1",
        lms: "cyberlens.lms.v1",
        ctf: "cyberlens.ctf.v1",
        quiz: "cyberlens.quiz.v1",
        playground: "cyberlens.playground.v1"
    });

    const HUB_PAGES = Object.freeze({
        "threat-intelligence.html": "threat-intelligence.html",
        "simulator.html": "simulator.html",
        "ctf.html": "ctf.html",
        "learning.html": "learning.html",
        "quiz.html": "quiz.html",
        "playground.html": "playground.html"
    });

    function readStorage(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            return false;
        }
    }

    function removeStorage(key) {
        try {
            window.localStorage.removeItem(key);
        } catch (error) {
            /* Trình duyệt có thể chặn localStorage ở chế độ riêng tư. */
        }
    }

    function escapeHtml(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }

    function normalizeFlag(value) {
        return String(value ?? "").trim().replace(/\s+/g, " ").toLowerCase();
    }

    function formatDate(value, options) {
        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }
        return new Intl.DateTimeFormat("en", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            ...(options || {})
        }).format(date);
    }

    function formatDateTime(value) {
        return formatDate(value, {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function getLearnerProfile() {
        const stored = readStorage(STORAGE_KEYS.learner, {});
        return {
            name: typeof stored.name === "string" && stored.name.trim()
                ? stored.name.trim().slice(0, 40)
                : "CyberLens Student"
        };
    }

    function setLearnerName(name) {
        const cleanName = String(name ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
        const profile = getLearnerProfile();
        profile.name = cleanName || "CyberLens Student";
        writeStorage(STORAGE_KEYS.learner, profile);
        return profile.name;
    }

    function shuffle(items) {
        const copy = Array.from(items);
        for (let index = copy.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
        }
        return copy;
    }

    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    function notify(message, type) {
        let region = document.querySelector(".hub-toast-region");
        if (!region) {
            region = document.createElement("div");
            region.className = "hub-toast-region";
            region.setAttribute("aria-live", "polite");
            region.setAttribute("aria-atomic", "true");
            document.body.appendChild(region);
        }

        const toast = document.createElement("div");
        toast.className = `hub-toast hub-toast--${type || "info"}`;
        toast.setAttribute("role", "status");
        toast.textContent = message;
        region.replaceChildren(toast);

        window.setTimeout(() => {
            toast.classList.add("is-leaving");
            window.setTimeout(() => toast.remove(), 220);
        }, 3200);
    }

    function setUpActiveNavigation() {
        const currentFile = window.location.pathname.split("/").pop() || "index.html";
        if (!HUB_PAGES[currentFile]) {
            return;
        }

        const hubToggle = document.getElementById("cyberHubDropdown");
        if (hubToggle) {
            hubToggle.classList.add("active");
        }

        document.querySelectorAll("[data-hub-link]").forEach((link) => {
            const target = (link.getAttribute("href") || "").split("#")[0];
            if (target === currentFile) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }
        });
    }

    function closeHubDropdown() {
        const hubToggle = document.getElementById("cyberHubDropdown");
        if (!hubToggle || !window.bootstrap || !window.bootstrap.Dropdown) {
            return;
        }
        const dropdown = window.bootstrap.Dropdown.getInstance(hubToggle);
        if (dropdown) {
            dropdown.hide();
        }
    }

    function bindHubNavigation() {
        setUpActiveNavigation();

        document.addEventListener("click", (event) => {
            if (!event.target.closest(".hub-menu")) {
                closeHubDropdown();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeHubDropdown();
            }
        });

        document.querySelectorAll("[data-hub-link]").forEach((link) => {
            link.addEventListener("click", () => {
                if (window.matchMedia("(max-width: 991.98px)").matches) {
                    const nav = document.getElementById("mainNav");
                    if (nav && window.bootstrap && window.bootstrap.Collapse) {
                        const collapse = window.bootstrap.Collapse.getInstance(nav);
                        if (collapse) {
                            collapse.hide();
                        }
                    }
                }
            });
        });
    }

    window.CyberLens = Object.freeze({
        STORAGE_KEYS,
        readStorage,
        writeStorage,
        removeStorage,
        escapeHtml,
        normalizeFlag,
        formatDate,
        formatDateTime,
        getLearnerProfile,
        setLearnerName,
        shuffle,
        clamp,
        notify
    });

    document.addEventListener("DOMContentLoaded", bindHubNavigation);
})();
