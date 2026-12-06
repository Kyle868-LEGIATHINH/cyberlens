# CyberLens

### See how security works

CyberLens is a beginner-friendly cybersecurity education website that explains how common and advanced security tools work through simple visuals, real photography, cards, and step-by-step guides. It also includes six interactive Cybersecurity Hub modules for threat awareness, safe practice, challenges, structured learning, quizzes, and command-line exercises.

> Educational website — for academic purposes only.

## Overview

Cybersecurity can feel difficult when every explanation is full of technical jargon. CyberLens breaks that barrier by introducing 13 security tools and showing what happens behind the screen.

The site starts with six essential tools, then moves into seven tools used in penetration testing, web application reviews, password auditing, and database testing. A large Kali Linux section explains how those tools are commonly organized inside a dedicated security distribution.

The Cybersecurity Hub extends the site into a browser-based learning platform. It combines a labelled threat-intelligence dashboard, three safe simulators, a local CTF system, structured learning paths, a quiz engine, and a simulated Linux terminal.

The website is designed for students, beginners, and anyone who wants to understand the basic ideas behind network protection, privacy, malware detection, password security, and authorized security testing.

## Features

- Dark, modern interface with a subtle hacker-inspired visual style.
- Responsive layout for mobile, tablet, and desktop screens.
- Three-slide hero carousel introducing key security topics.
- Six essential tool cards and seven advanced tool cards with real photography.
- Step-by-step visual explanations for all 13 tools.
- Dedicated sections for advanced tools and Kali Linux.
- Clear authorized-lab warnings around tools that can affect real systems.
- Shared navigation bar and footer across all pages.
- Login and registration forms built with Bootstrap components.
- Keyboard-friendly navigation, visible focus states, and descriptive image text.
- A responsive Cybersecurity Hub dropdown with six dedicated pages and active-page highlighting.
- Threat Intelligence dashboard with live NVD/CISA-KEV records and clearly labelled sample statistics.
- Interactive firewall, VPN, and virtual port-scanning simulators.
- CTF challenges, learning paths, quizzes, and a safe command playground with local progress.

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Homepage with the carousel, introduction, 13 tool cards, and Kali Linux panel. |
| `how-it-works.html` | Visual explanations of all 13 tools in numbered steps. |
| `login.html` | Login form demonstration. |
| `register.html` | Registration form demonstration. |
| `threat-intelligence.html` | Threat dashboard with live NVD/KEV records, filters, charts, map, and labelled sample incidents. |
| `simulator.html` | Firewall rule testing, VPN encryption demonstration, and virtual port scanning. |
| `ctf.html` | Local Capture The Flag challenges with hints, flag validation, score, and leaderboard. |
| `learning.html` | Beginner, Intermediate, and Advanced paths with lessons, progress, bookmarks, and certificates. |
| `quiz.html` | Randomized cybersecurity quizzes, explanations, history, statistics, and leaderboard. |
| `playground.html` | Simulated Linux terminal, command reference, guided exercises, and a predefined Nmap lab. |

The login and registration pages are front-end demonstrations only. They do not submit, send, or store user information.

## Cybersecurity Hub

The **Cybersecurity Hub** item in the main navigation opens a dropdown containing all six modules:

1. **Threat Intelligence** — filters recent CISA KEV-tagged records from the official NVD API and separates them from educational sample statistics.
2. **Interactive Simulator** — create, edit, and delete firewall rules; trace ALLOW/BLOCK decisions; encrypt and decrypt a VPN payload with Web Crypto; scan a virtual host for OPEN, CLOSED, and FILTERED ports.
3. **CTF Challenges** — 12 local network, web, Linux, and cryptography challenges with hints, flag validation, explanations, persistent scoring, and a browser-local leaderboard.
4. **Learning Paths** — three paths, six courses, and twelve lessons with completion tracking, bookmarks, a personal dashboard, and printable internal certificates.
5. **Cybersecurity Quiz** — 24 questions across networking, Linux, ethical hacking, and security tools, with randomized sessions, instant explanations, history, performance statistics, and a local leaderboard.
6. **Command Playground** — a sandboxed Linux-style filesystem, supported shell commands, command manuals, guided exercises, and Nmap output limited to the virtual `10.10.10.0/24` network.

The dropdown closes when clicking outside it or pressing Escape. On mobile, it expands inside the Bootstrap navbar and every link navigates to its own page.

## Live data and sample data

The Threat Intelligence dashboard uses the official NVD API for live, CISA KEV-tagged vulnerability records:

```text
https://services.nvd.nist.gov/rest/json/cves/2.0
```

The request asks for KEV-tagged CVEs published in the last 90 days. If NVD is unavailable, times out, or returns no records, the dashboard reports the problem and keeps any previously cached records visible. It does not relabel sample data as live information.

> **Important:** malware, phishing, ransomware totals, trend lines, map markers, and recent incidents are fixed educational examples. They are labelled **sample**, **illustrative**, or **not live telemetry** throughout the interface. Only NVD/KEV-tagged records are live API data.

## Simulations and safety boundaries

All interactive exercises run locally in the browser:

- Firewall packets and port scans target fictional addresses only. There are no network requests to scanned targets.
- The VPN demonstration uses the browser Web Crypto API with a non-secret teaching key. It must not be used for real secrets.
- The Command Playground does not use `eval`, `Function`, a server shell, the File System API, or requests to external systems.
- Nmap output is generated from predefined virtual data and never scans a real host.

These modules are teaching simulations, not production security tools.

## Browser storage

There is no application backend. Progress and preferences are saved in the browser using `localStorage`:

| Key | Data |
| --- | --- |
| `cyberlens.learner.v1` | Shared display name |
| `cyberlens.lms.v1` | Lesson completion, bookmarks, and certificate records |
| `cyberlens.ctf.v1` | Solved challenges, score, hints, and leaderboard |
| `cyberlens.quiz.v1` | Quiz history and performance statistics |
| `cyberlens.playground.v1` | Virtual filesystem, exercises, and command history |
| `cyberlens.simulator.firewall.v1` | Saved firewall rules |

Clearing browser storage resets local progress. CTF answers, quiz answers, and leaderboard entries are client-side and inspectable; they must not be treated as tamper-proof or used as a real assessment system. A backend can replace this layer later.

## Cybersecurity tools covered

### Essential tools

1. **Firewall** — filters incoming and outgoing network traffic.
2. **VPN** — creates an encrypted tunnel for private communication.
3. **Antivirus** — scans files and behavior for known or suspicious threats.
4. **Wireshark** — captures and analyzes network packets.
5. **Nmap** — discovers hosts, open ports, and exposed services.
6. **Password Manager** — stores and fills in strong passwords from an encrypted vault.

### Advanced tools

7. **Metasploit** — organizes authorized exploitation tests and records their results.
8. **Burp Suite** — intercepts, inspects, and replays browser requests.
9. **John the Ripper** — audits password hashes with wordlists and transformation rules.
10. **Hashcat** — uses GPU acceleration to test password candidates at high speed.
11. **OWASP ZAP** — scans web applications for common security weaknesses.
12. **Gobuster** — discovers directories, files, and subdomains using wordlists.
13. **SQLMap** — detects SQL injection weaknesses during an authorized database test.

## Kali Linux section

The homepage includes a large Kali Linux introduction below the advanced tool cards. It explains that Kali is a Debian-based distribution for penetration testing, digital forensics, and security research, and that it should be used in an isolated virtual machine with explicit permission.

The section uses a terminal-style visual and a large decorative “K” watermark created with CSS.

## Main homepage sections

| Section | Anchor |
| --- | --- |
| Homepage start | `#home` |
| Introduction | `#about` |
| Essential tools | `#tools` |
| Advanced tools | `#advanced-tools` |
| Kali Linux introduction | `#kali-linux` |
| Contact and footer | `#contact` |

## Tech stack

- **HTML5** for semantic page structure.
- **Vanilla CSS** for the custom visual design and responsive rules.
- **Bootstrap 5.3.3** for the grid, navbar, carousel, cards, buttons, and forms.
- **Bootstrap Icons 1.11.3** for interface icons.
- **Google Fonts** with Fira Code for headings and Poppins for body text.
- **Vanilla JavaScript** for the six Hub modules; no JavaScript framework or build step is used.

No build tools, package manager, or JavaScript framework is required.

## Design system

| Role | Color |
| --- | --- |
| Main background (60%) | `#0D1117` |
| Cards and surfaces (30%) | `#161B22` |
| Accent and buttons (10%) | `#00FF9C` |

The layout follows a mobile-first responsive approach using Bootstrap’s container, row, and column system.

## Project structure

```text
cyberlens/
├── index.html
├── login.html
├── register.html
├── how-it-works.html
├── threat-intelligence.html
├── simulator.html
├── ctf.html
├── learning.html
├── quiz.html
├── playground.html
├── README.md
├── css/
│   ├── style.css
│   └── hub.css
├── js/
│   ├── hub-common.js
│   ├── threat-intelligence.js
│   ├── simulator.js
│   ├── ctf.js
│   ├── learning.js
│   ├── quiz.js
│   └── playground.js
├── tests/
│   └── cyberlens-e2e.mjs
└── images/
    ├── carousel-*.jpg
    ├── card-*.jpg
    ├── diagram-*.jpg
    └── CREDITS.md
```

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Kyle868-LEGIATHINH/cyberlens.git
   ```

2. Open the project folder:

   ```bash
   cd cyberlens
   ```

3. Start a simple local server:

   ```bash
   python3 -m http.server 8000
   ```

4. Open `http://localhost:8000` in your browser.

You can also open `index.html` directly, but a local server gives a more accurate preview.

## Testing

Check JavaScript syntax:

```bash
for file in js/*.js tests/*.mjs; do node --check "$file" || exit 1; done
```

The browser QA suite connects to a local server on port `8765` and a headless Chrome DevTools endpoint on port `9249`:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Start headless Chrome in a second terminal, then run:

```bash
node tests/cyberlens-e2e.mjs
```

The suite checks all pages, console errors, desktop and 390px mobile layouts, the Hub dropdown, live NVD/KEV loading, simulator behaviour, CTF validation, LMS progress, quiz logic, terminal commands, and preservation of the original carousel, tool cards, forms, and Kali Linux section.

## Image credits

The carousel and tool-card photographs come from [Pexels](https://www.pexels.com/license/) and are used under the Pexels license. Photographer names and source links are listed in [`images/CREDITS.md`](images/CREDITS.md).

The explanatory diagrams in the `images/` folder were created for this project.

## Authorized use

The advanced guides are educational descriptions, not attack instructions. Metasploit, Burp Suite, John the Ripper, Hashcat, OWASP ZAP, Gobuster, and SQLMap can disrupt real systems or expose private data. Use them only on your own virtual machines, deliberately vulnerable practice labs, or systems for which you have written permission.

CyberLens does not include exploit payloads, stolen hashes, scan commands, dumps of live data, or instructions for targeting third parties.

The Threat Intelligence page displays live public vulnerability metadata from NVD and clearly labelled teaching samples. The simulators and Command Playground never contact scan targets or execute system commands.

## Educational disclaimer

CyberLens is a student project created for learning and academic presentation. It is not a security product, does not provide professional security advice, and should not be used as a replacement for real security tools.

All tool names and trademarks belong to their respective owners.

## Author

**Lê Gia Thịnh**  
Class: JSB19  
Final course project

GitHub: [@Kyle868-LEGIATHINH](https://github.com/Kyle868-LEGIATHINH)
