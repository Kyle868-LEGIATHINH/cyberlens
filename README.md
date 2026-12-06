# CyberLens

### See how security works

CyberLens is a beginner-friendly cybersecurity education website that explains how common security tools work through simple visuals, cards, and step-by-step diagrams.

> Educational website — for academic purposes only.

## Overview

Cybersecurity can feel difficult when every explanation is full of technical jargon. CyberLens breaks that barrier by introducing six widely used security tools and showing what happens behind the screen.

The website is designed for students, beginners, and anyone who wants to understand the basic ideas behind network protection, privacy, malware detection, and password security.

## Features

- Dark, modern interface with a subtle hacker-inspired visual style.
- Responsive layout for mobile, tablet, and desktop screens.
- Three-slide hero carousel introducing key security topics.
- Six tool cards with real photography and clear descriptions.
- Step-by-step visual explanations for every tool.
- Shared navigation bar and footer across all pages.
- Login and registration forms built with Bootstrap components.
- Keyboard-friendly navigation, visible focus states, and descriptive image text.

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Homepage with the carousel, introduction, and six tool cards. |
| `how-it-works.html` | Visual explanation of each tool in numbered steps. |
| `login.html` | Login form demonstration. |
| `register.html` | Registration form demonstration. |

The login and registration pages are front-end demonstrations only. They do not submit, send, or store user information.

## Cybersecurity tools covered

1. **Firewall** — filters incoming and outgoing network traffic.
2. **VPN** — creates an encrypted tunnel for private communication.
3. **Antivirus** — scans files and behavior for known or suspicious threats.
4. **Wireshark** — captures and analyzes network packets.
5. **Nmap** — discovers hosts, open ports, and exposed services.
6. **Password Manager** — stores and fills in strong passwords from an encrypted vault.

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

## Educational disclaimer

CyberLens is a student project created for learning and academic presentation. It is not a security product, does not provide professional security advice, and should not be used as a replacement for real security tools.

All tool names and trademarks belong to their respective owners.

## Author

**Lê Gia Thịnh**  
Class: JSB19  
Final course project

GitHub: [@Kyle868-LEGIATHINH](https://github.com/Kyle868-LEGIATHINH)
