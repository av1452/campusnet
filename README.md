# CampusNet

**Learn. Troubleshoot. Level Up.**

CampusNet is a gamified IT training platform that teaches practical IT skills through realistic help desk simulations, interactive networking labs, structured training modules, and interview preparation — all in a safe sandbox environment.

![CampusNet Dashboard](https://img.shields.io/badge/status-active-brightgreen) ![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8) ![Vite](https://img.shields.io/badge/Vite-5-646cff)

---

## What Is CampusNet?

CampusNet combines the feel of a network operations center, an IT help desk platform, and a progression-based video game. Users resolve realistic support tickets, run diagnostic commands in a simulated terminal, explore an interactive network topology, complete structured training modules, and practice for job interviews — all while earning XP, leveling up, and unlocking achievements.

The platform is designed for a wide range of users:

- **Students** learning IT fundamentals for the first time
- **Recent graduates** preparing for their first IT role
- **Career changers** building practical skills without access to production systems
- **Working IT professionals** exploring new disciplines
- **Hiring managers** looking for a tool to assess candidate readiness

The default recommended learning path — **Junior Network Administrator (University IT Track)** — is tailored to someone preparing for an entry-level Network Admin I position at a university. All other career paths are fully accessible from the start.

---

## Features

### Onboarding
Multi-step onboarding collects your name, background, career path selection, experience level, goals, known technologies, and daily time commitment. The platform uses these to recommend a personalized learning path.

### Career Paths
Choose one or more:
- IT Help Desk / Technical Support
- Desktop Support Technician
- Network Administrator *(featured default)*
- Systems Administrator
- Cybersecurity Analyst
- Cloud / Infrastructure Engineer
- IT Support in Education
- IT Support in Manufacturing
- IT Career Explorer

### Dashboard
Live dashboard showing your rank, XP progress, daily mission, open tickets, recommended modules, skill proficiency bars, career readiness meter, recent achievements, and learning streak.

### Ticket Simulation
Four complete ticket scenarios, each with a full 5-step resolution workflow:

| Ticket | Category | Difficulty |
|--------|----------|------------|
| TKT-001: Classroom 214 — No Internet | VLAN trunk mismatch | Beginner |
| TKT-002: Office 108 — Phone Offline | VoIP voice VLAN missing | Beginner |
| TKT-003: Computer Lab — DHCP Failure | DHCP scope exhaustion | Intermediate |
| TKT-004: Admin Office — DNS Failure | DNS server stopped | Intermediate |

Each ticket walks through:
1. Reading the incident description
2. Interviewing the simulated reporter
3. Running diagnostic commands in an embedded terminal
4. Selecting and justifying a resolution
5. Receiving XP, root cause explanation, and resolution feedback

XP rewards scale based on resolution quality, hint usage, and investigation thoroughness.

### Terminal Simulator
A fully interactive sandboxed terminal supporting Windows and Linux environments. Commands respond with realistic output that changes depending on the active ticket scenario.

**Windows commands:** `ipconfig`, `ipconfig /all`, `ipconfig /release`, `ipconfig /renew`, `ipconfig /flushdns`, `ping`, `tracert`, `nslookup`, `hostname`, `whoami`, `arp -a`, `netstat`, `systeminfo`

**Linux commands:** `ip addr`, `ip route`, `ping`, `ls`, `pwd`, `cat`, `sudo`, `systemctl`, `journalctl`

Features include command history navigation (↑/↓), Tab autocomplete, a searchable command reference panel with descriptions and examples, and quick-command buttons.

### Training Modules
Structured learning modules with lesson sections, interactive quizzes, and hands-on knowledge checks.

| Module | Topics | Difficulty |
|--------|--------|------------|
| IP Addressing Fundamentals | IPv4, private/public IPs, APIPA, subnets, CIDR | Beginner |
| DHCP: How IP Addresses Are Assigned | DORA process, scopes, leases, failures | Beginner |
| DNS: The Internet's Phone Book | Resolution process, record types, troubleshooting | Beginner |
| VLANs: Network Segmentation | Trunks, access ports, 802.1Q, voice VLANs | Intermediate |

Each module includes formatted lessons with tables and code examples, multiple-choice quizzes with per-answer explanations, and XP rewards on completion.

### Network Topology Lab
An SVG-based interactive campus network diagram showing internet → firewall → core switch → building switches → end devices. Click any node to inspect its full configuration details.

Includes five selectable scenarios that visually show network failures corresponding to the ticket scenarios — DHCP exhaustion, DNS outage, VLAN trunk mismatch, and VoIP voice VLAN misconfiguration.

Built-in learning labs explain how DHCP, DNS, VLANs, and switching work.

### Interview Preparation
Role-specific mock interview sessions with five question types: technical, behavioral, scenario, and troubleshooting.

Answers are scored by keyword coverage. Each submission returns a percentage score, a visual breakdown of which key points were covered or missed, written feedback, and an optional sample answer. Session history is saved to your profile.

Supported roles: Network Administrator, IT Help Desk, Systems Administrator, Desktop Support Technician, Cybersecurity Analyst.

### Profile and Achievements
Your profile tracks all progress: completed tickets, finished modules, interview sessions, earned achievements, skill progress bars, and a full career rank progression tree. Progress can be exported as a JSON report.

**20+ achievements** across categories: tickets, terminal, training, interview, streaks, and rank milestones.

**10 career ranks:**
IT Trainee → Help Desk Associate → IT Support Technician → Desktop Support Technician → Network Technician → Junior Systems Administrator → Junior Network Administrator → Systems Administrator → Network Administrator → Infrastructure Specialist

---

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18 | UI framework |
| TypeScript | 5.3 | Type safety |
| Vite | 5 | Build tool and dev server |
| Tailwind CSS | 3.4 | Styling |
| React Router | 6 | Client-side routing |
| Lucide React | 0.303 | Icons |
| clsx | 2.1 | Conditional class names |

No backend required. Progress is persisted with `localStorage`. No paid APIs or subscriptions needed.

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm

### Install and Run

```bash
git clone https://github.com/YOUR_USERNAME/campusnet.git
cd campusnet
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
campusnet/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx       # Navigation sidebar with XP bar
│   │   │   └── Header.tsx        # Top header with XP counter
│   │   └── AchievementToast.tsx  # Achievement unlock notification
│   ├── context/
│   │   └── AppContext.tsx        # App state (useReducer + localStorage)
│   ├── data/
│   │   ├── tickets.ts            # Ticket scenarios with full dialogue/commands
│   │   ├── commands.ts           # Terminal command definitions and outputs
│   │   ├── training.ts           # Training module content and quizzes
│   │   ├── interview.ts          # Interview question bank with key points
│   │   ├── achievements.ts       # Achievement definitions
│   │   └── careerPaths.ts        # Career path metadata
│   ├── pages/
│   │   ├── Onboarding.tsx        # 7-step onboarding flow
│   │   ├── Dashboard.tsx         # Main dashboard
│   │   ├── Tickets.tsx           # Ticket list
│   │   ├── TicketDetail.tsx      # Interactive ticket resolution
│   │   ├── Terminal.tsx          # Simulated terminal
│   │   ├── Training.tsx          # Training module list
│   │   ├── TrainingModule.tsx    # Module viewer with quizzes
│   │   ├── InterviewPrep.tsx     # Mock interview sessions
│   │   ├── NetworkLab.tsx        # SVG network topology lab
│   │   └── Profile.tsx           # User profile and achievements
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   ├── utils/
│   │   └── xp.ts                 # XP/leveling calculations
│   ├── App.tsx                   # Routing and layout
│   ├── main.tsx                  # Entry point
│   └── index.css                 # Global styles and Tailwind layers
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.app.json
```

---

## Disclaimer

CampusNet is a **simulation and training tool**. All terminals, networks, devices, tickets, and organizations are fictional. No commands connect to real systems. Completed exercises do not constitute professional work experience and should not be presented as such on a resume.

---

## Roadmap

**Next priorities:**
- Help Desk career path simulation (password resets, printer troubleshooting, Windows issues)
- Active Directory lab (create users, manage groups, apply GPOs)
- Linux administration module
- Cybersecurity scenario (log analysis, phishing detection, incident response)
- Cloud/infrastructure scenario (VM deployment, outage investigation)
- More ticket scenarios across all career paths
- Portfolio export (PDF training transcript)
- Multiple user profiles

**Future considerations:**
- Backend with user accounts and cloud saves
- Instructor/educator mode with class assignments
- Community challenges and leaderboards
- Shareable achievement profiles
- Mobile optimization
- Additional industries (manufacturing, healthcare IT)

---

## License

MIT
