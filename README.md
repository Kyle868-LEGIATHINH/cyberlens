# CyberLens

### See how security works

CyberLens is a beginner-friendly cybersecurity education website that explains how common and advanced security tools work through simple visuals, real photography, cards, and step-by-step guides.

> Educational website — for academic purposes only.

## Overview

Cybersecurity can feel difficult when every explanation is full of technical jargon. CyberLens breaks that barrier by introducing 13 security tools and showing what happens behind the screen.

The site starts with six essential tools, then moves into seven tools used in penetration testing, web application reviews, password auditing, and database testing. A large Kali Linux section explains how those tools are commonly organized inside a dedicated security distribution.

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

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Homepage with the carousel, introduction, 13 tool cards, and Kali Linux panel. |
| `how-it-works.html` | Visual explanations of all 13 tools in numbered steps. |
| `login.html` | Login form demonstration. |
| `register.html` | Registration form demonstration. |

The login and registration pages are front-end demonstrations only. They do not submit, send, or store user information.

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
├── README.md
├── css/
│   └── style.css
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

## Image credits

The carousel and tool-card photographs come from [Pexels](https://www.pexels.com/license/) and are used under the Pexels license. Photographer names and source links are listed in [`images/CREDITS.md`](images/CREDITS.md).

The explanatory diagrams in the `images/` folder were created for this project.

## Authorized use

The advanced guides are educational descriptions, not attack instructions. Metasploit, Burp Suite, John the Ripper, Hashcat, OWASP ZAP, Gobuster, and SQLMap can disrupt real systems or expose private data. Use them only on your own virtual machines, deliberately vulnerable practice labs, or systems for which you have written permission.

CyberLens does not include exploit payloads, stolen hashes, scan commands, dumps of live data, or instructions for targeting third parties.

## Educational disclaimer

CyberLens is a student project created for learning and academic presentation. It is not a security product, does not provide professional security advice, and should not be used as a replacement for real security tools.

All tool names and trademarks belong to their respective owners.

## Author

**Lê Gia Thịnh**  
Class: JSB19  
Final course project

GitHub: [@Kyle868-LEGIATHINH](https://github.com/Kyle868-LEGIATHINH)
