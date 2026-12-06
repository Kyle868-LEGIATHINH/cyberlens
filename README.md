# CyberLens

> **See how security works.**

CyberLens is a student-built cybersecurity education platform that explains security tools through real photography, diagrams, guided lessons, and safe interactive labs.

The project combines a 13-tool reference library with a six-module **Cybersecurity Hub**, allowing students to explore threat intelligence, test firewall and VPN concepts, solve CTF challenges, complete learning paths, take quizzes, and practise Linux commands without targeting real systems.

> **Educational website — for academic purposes only.**

---

## Contents

- [Project overview](#project-overview)
- [Main features](#main-features)
- [Pages](#pages)
- [Cybersecurity Hub](#cybersecurity-hub)
- [Tools covered](#tools-covered)
- [Kali Linux section](#kali-linux-section)
- [Live data and sample data](#live-data-and-sample-data)
- [Safety boundaries](#safety-boundaries)
- [Browser storage](#browser-storage)
- [Technology](#technology)
- [Project structure](#project-structure)
- [Run locally](#run-locally)
- [Testing](#testing)
- [Limitations](#limitations)
- [Image credits](#image-credits)
- [Authorized use](#authorized-use)
- [Educational disclaimer](#educational-disclaimer)
- [Author](#author)

---

## Project overview

Cybersecurity can feel difficult when every explanation is full of jargon. CyberLens makes the subject easier to understand by showing what happens behind the screen.

The website is designed for students, beginners, and anyone who wants to learn how network protection, privacy, malware detection, password security, and authorized security testing work.

### Project status

| Area | Status |
| --- | --- |
| Core homepage and tool library | Complete |
| Tool explanations and Kali Linux guide | Complete |
| Cybersecurity Hub — six modules | Complete |
| Local progress and scoring | Complete |
| Browser QA test suite | Complete |
| Backend and production authentication | Not included |
| Public deployment | Not configured |

---

## Main features

- Dark, modern interface with a subtle hacker-inspired visual style.
- Responsive layouts for desktop, tablet, and mobile.
- Three-slide hero carousel introducing important security topics.
- Six essential tool cards and seven advanced tool cards.
- Step-by-step visual explanations for all 13 tools.
- A large Kali Linux introduction below the advanced toolkit.
- Shared navigation bar and footer across all pages.
- Login and registration form demonstrations.
- Responsive **Cybersecurity Hub** dropdown with six dedicated pages.
- Live CISA KEV-tagged vulnerability records from the official NVD API.
- Clearly labelled sample threat statistics, charts, map markers, and incidents.
- Safe firewall, VPN, and port-scanning simulators.
- Local CTF challenges with hints, validation, explanations, and scoring.
- Structured learning paths with progress, bookmarks, and certificates.
- Randomized cybersecurity quizzes with performance history.
- Sandboxed Linux and Nmap command playground.
- Keyboard-friendly navigation, visible focus states, and descriptive image text.

---

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Homepage with the hero carousel, introduction, 13 tool cards, and Kali Linux section. |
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

---

## Cybersecurity Hub

The **Cybersecurity Hub** navigation item opens a dropdown containing all six modules. It supports click-to-open, outside-click closing, Escape-to-close, active-page highlighting, and an expandable mobile layout.

### 1. Threat Intelligence

- Loads recent CISA KEV-tagged CVE records from the official NVD API.
- Provides date-range and threat-category filters.
- Displays attack category charts and a fourteen-day educational trend view.
- Includes an illustrative global threat map.
- Lists verified KEV records separately from teaching incidents.
- Shows loading, error, cached-data, and empty states.

### 2. Interactive Simulator

**Firewall Simulator**

- Create, edit, delete, and insert firewall rules at a chosen priority.
- Evaluate inbound and outgoing packets in priority order.
- Display source and destination IP addresses, ports, protocols, and ALLOW/BLOCK decisions.
- Trace packet processing one step at a time.
- Persist rules in the current browser.

**VPN Simulator**

- Encrypt and decrypt a teaching payload with the browser Web Crypto API.
- Display each transmission stage from client to VPN tunnel to server.
- Compare ordinary traffic with VPN-protected traffic.
- Explain why encryption hides payload contents but does not make someone anonymous.

**Port Scanning Simulator**

- Scan a fictional virtual target only.
- Display OPEN, CLOSED, and FILTERED port states.
- Explain common ports and protocols.
- Show the scan process step by step.
- Support safe cancellation.

### 3. CTF Challenges

- 12 local challenges across network security, web security, Linux, and cryptography.
- Beginner, Intermediate, and Advanced difficulty levels.
- Interactive challenge briefs, hints, flag input, and automatic validation.
- Detailed explanations after a correct submission.
- Persistent score, solved challenges, and hint usage.
- Browser-local leaderboard.

### 4. Learning Paths

- Beginner, Intermediate, and Advanced paths.
- Six structured courses and twelve lessons.
- Lesson completion tracking and overall progress indicators.
- Bookmark and favourite controls.
- Personal learning dashboard.
- Printable internal completion certificates.

### 5. Cybersecurity Quiz

- 24 sample questions across networking, Linux, ethical hacking, and security tools.
- Beginner, Intermediate, and Advanced questions.
- Randomized question order and randomized answer positions.
- Immediate validation and explanations.
- Quiz history, scores, statistics, and a browser-local leaderboard.
- Support for topic and difficulty parameters from LMS lessons.

### 6. Command Playground

- Simulated Linux filesystem with folders and virtual text files.
- Supported commands: `ls`, `pwd`, `cd`, `mkdir`, `touch`, `cat`, `echo`, `clear`, `whoami`, `history`, `help`, `man`, and `nmap`.
- `>` overwrite and `>>` append redirection for virtual files.
- Educational command explanations and guided exercises.
- Command history and reset controls.
- Nmap simulation with `-sT`, `-sV`, and `-p` options.
- Results are restricted to the predefined virtual `10.10.10.0/24` network.

---

## Tools covered

### Essential tools

1. **Firewall** — filters incoming and outgoing network traffic using rules.
2. **VPN** — creates an encrypted tunnel for private communication.
3. **Antivirus** — scans files and behaviour for known or suspicious threats.
4. **Wireshark** — captures and analyzes network packets.
5. **Nmap** — discovers hosts, open ports, and exposed services.
6. **Password Manager** — stores and fills strong passwords from an encrypted vault.

### Advanced tools

7. **Metasploit** — organizes authorized exploitation tests and records their results.
8. **Burp Suite** — intercepts, inspects, and replays browser requests.
9. **John the Ripper** — audits password hashes with wordlists and transformation rules.
10. **Hashcat** — uses GPU acceleration to test password candidates at high speed.
11. **OWASP ZAP** — scans web applications for common security weaknesses.
12. **Gobuster** — discovers directories, files, and subdomains using wordlists.
13. **SQLMap** — detects SQL injection weaknesses during an authorized database test.

---

## Kali Linux section

The homepage includes a large Kali Linux introduction below the advanced tool cards. It explains that Kali is a Debian-based distribution for penetration testing, digital forensics, and security research.

The section also explains that Kali should be used in an isolated virtual machine with explicit permission. Its design uses a terminal-style panel and a large decorative “K” created with CSS.

---

## Live data and sample data

The Threat Intelligence dashboard uses the official NVD API:

```text
https://services.nvd.nist.gov/rest/json/cves/2.0
```

The request uses the `hasKev` parameter and requests KEV-tagged CVEs published in the previous 90 days.

### What is live

- CISA KEV-tagged CVE records returned by the official NVD API.
- CVE identifiers, published dates, descriptions, severity where available, and NVD reference links.

### What is sample data

- Malware, phishing, ransomware, and “other” totals.
- Relative attack-category bars.
- The fourteen-day trend chart.
- Global map markers.
- Recent incident cards.

These teaching figures are fixed examples. They are labelled **sample**, **illustrative**, or **not live telemetry** throughout the interface and must not be presented as current global attack statistics.

If NVD is unavailable, times out, or returns no records, the dashboard reports the problem and keeps any previously cached KEV records visible. It does not relabel sample data as real-time information.

---

## Safety boundaries

All interactive exercises run locally inside the browser:

- Firewall packets and port scans use fictional addresses.
- No scanner contacts a real external target.
- The VPN demonstration uses a non-secret teaching key. Do not paste real passwords, tokens, or private data.
- The Command Playground does not use `eval`, `Function`, a server shell, the File System API, or requests to external targets.
- Nmap output is generated from predefined virtual data.
- CTF and quiz systems are educational exercises, not certification exams.

These modules are teaching simulations, not production security tools.

---

## Browser storage

There is no application backend. Progress and preferences are saved with `localStorage`:

| Key | Data |
| --- | --- |
| `cyberlens.learner.v1` | Shared display name |
| `cyberlens.lms.v1` | Lesson completion, bookmarks, and certificate records |
| `cyberlens.ctf.v1` | Solved challenges, score, hints, and leaderboard |
| `cyberlens.quiz.v1` | Quiz history and performance statistics |
| `cyberlens.playground.v1` | Virtual filesystem, exercises, and command history |
| `cyberlens.simulator.firewall.v1` | Saved firewall rules |

Clearing site data resets progress. Progress is specific to the current browser profile and is not synchronized between devices.

CTF answers, quiz answers, and leaderboard entries are client-side and inspectable. They must not be treated as tamper-proof or used for real assessments.

---

## Technology

- **HTML5** for semantic page structure.
- **Vanilla CSS** for the custom visual design and responsive rules.
- **Vanilla JavaScript** for all interactive Hub modules.
- **Bootstrap 5.3.3** for the grid, navbar, dropdowns, carousel, cards, buttons, forms, and modals.
- **Bootstrap Icons 1.11.3** for interface icons.
- **Google Fonts** with Fira Code for headings and Poppins for body text.
- **Web Crypto API** for the local VPN demonstration.
- **NVD REST API** for live CISA KEV-tagged vulnerability records.

No JavaScript framework, build tool, or package manager is required to run the website.

---

## Project structure

```text
cyberlens/
├── index.html
├── how-it-works.html
├── login.html
├── register.html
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

---

## Run locally

### Requirements

- A modern browser with JavaScript, `localStorage`, and Web Crypto support.
- Python 3 for a simple local HTTP server.
- Node.js 20 or newer only when running the automated browser tests.

### Steps

1. Clone the repository:

   ```bash
   git clone https://github.com/Kyle868-LEGIATHINH/cyberlens.git
   ```

2. Enter the project folder:

   ```bash
   cd cyberlens
   ```

3. Start a local server:

   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

4. Open:

   ```text
   http://127.0.0.1:8000
   ```

Using a local server is recommended because the Threat Intelligence page makes an API request and browser security rules can block network access when the site is opened directly with `file://`.

---

## Testing

### JavaScript syntax

```bash
for file in js/*.js tests/*.mjs; do
  node --check "$file" || exit 1
done
```

### Automated browser QA

The test harness expects:

- The website on `http://127.0.0.1:8765/`
- Headless Chrome DevTools on `http://127.0.0.1:9249/`

Start the preview:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Start headless Chrome in another terminal. On macOS:

```bash
'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  --headless=new \
  --remote-debugging-port=9249 \
  --user-data-dir=/private/tmp/cyberlens-cdp \
  http://127.0.0.1:8765/index.html
```

On Linux, use the installed Chrome or Chromium executable in place of the macOS path.

Run the tests:

```bash
node tests/cyberlens-e2e.mjs
```

The suite checks:

- All ten pages and their titles.
- Console exceptions and warnings.
- Desktop and 390px mobile overflow.
- The Hub dropdown, outside-click closing, Escape closing, and active states.
- Live NVD/KEV loading and filter behaviour.
- Firewall rule CRUD, packet tracing, VPN stages, and virtual port states.
- CTF validation, hints, persistence, and leaderboard.
- LMS completion, bookmarking, and certificates.
- Quiz filters, validation, scoring, and history.
- Terminal commands, redirection, Nmap safety, history, and reset.
- Preservation of the original carousel, tool cards, Kali section, login, and registration forms.

Verified development run: **129 passed, 0 failed**.

The live-data test requires outbound network access. The application itself includes an error and cached-data state when NVD is unavailable.

---

## Limitations

- There is no backend or database in this version.
- LMS, quiz, CTF, and firewall progress is stored only in the current browser.
- CTF and quiz answers can be inspected in browser source code.
- Login and registration are visual demonstrations.
- Leaderboards are local to one browser profile.
- Only NVD/KEV-tagged records are live; the other threat figures are clearly labelled samples.
- The live threat feed depends on NVD availability and network access.
- Public deployment is not configured in this repository.

---

## Image credits

The carousel and tool-card photographs come from [Pexels](https://www.pexels.com/license/) and are used under the Pexels license.

Photographer names and source links are listed in [`images/CREDITS.md`](images/CREDITS.md).

The explanatory diagrams and interface illustrations in the `images/` folder were created for this project.

---

## Authorized use

The advanced guides are educational descriptions, not attack instructions. Metasploit, Burp Suite, John the Ripper, Hashcat, OWASP ZAP, Gobuster, and SQLMap can disrupt real systems or expose private data.

Use these tools only on:

- Systems you own.
- Deliberately vulnerable practice labs.
- Systems for which you have written permission.

CyberLens does not include exploit payloads, stolen hashes, scan commands for third parties, dumps of live data, or instructions for targeting systems without authorization.

The Threat Intelligence page displays public vulnerability metadata from NVD and clearly labelled teaching samples. The simulators and Command Playground never contact scan targets or execute system commands.

---

## Educational disclaimer

CyberLens is a student project created for learning and academic presentation. It is not a security product, does not provide professional security advice, and should not be used as a replacement for real security tools or training.

All tool names and trademarks belong to their respective owners.

---

## Author

**Lê Gia Thịnh**  
Class: JSB19  
Final course project

GitHub: [@Kyle868-LEGIATHINH](https://github.com/Kyle868-LEGIATHINH)
