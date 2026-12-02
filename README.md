<div align="center">

<img src="public/branding/devarena-logo.svg" alt="DevArena Logo" width="280" />

### **Compete. Code. Conquer.**
*Your Ultimate Developer Playground.*

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-1E1E1E?style=for-the-badge&logo=express&logoColor=FF8C32)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma_ORM-6.4-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Neon PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)

**DevArena** is a competitive programming and developer learning platform where users can practice coding problems, participate in live contests, execute multi-language code in a true browser full-screen examination workspace, track performance, and sharpen algorithmic skills.

[Explore Features](#-key-features) • [Architecture](#-system-architecture) • [Installation](#-installation-instructions) • [Neon Setup](#-database-setup--neon-postgresql) • [Judge0 Setup](#-code-execution-setup--judge0)

</div>

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [User Roles – Admin, Manager and User](#-user-roles--admin-manager-and-user)
4. [Coding Problems and Practice](#-coding-problems-and-practice)
5. [Online Compiler and Supported Languages](#-online-compiler-and-supported-languages)
6. [Contest Aggregator and Live Contest Updates](#-contest-aggregator-and-live-contest-updates)
7. [Courses and Learning Paths](#-courses-and-learning-paths)
8. [Leaderboards and Rankings](#-leaderboards-and-rankings)
9. [Technology Stack](#-technology-stack)
10. [System Architecture](#-system-architecture)
11. [Project Folder Structure](#-project-folder-structure)
12. [Database Setup – Neon PostgreSQL](#-database-setup--neon-postgresql)
13. [Environment Variables](#-environment-variables)
14. [Installation Instructions](#-installation-instructions)
15. [Running the Frontend and Backend](#-running-the-frontend-and-backend)
16. [Database Migration and Seeding](#-database-migration-and-seeding)
17. [Code Execution Setup – Judge0](#-code-execution-setup--judge0)
18. [Screenshots](#-screenshots)
19. [Future Enhancements](#-future-enhancements)
20. [Security Considerations](#-security-considerations)
21. [Contribution Guidelines](#-contribution-guidelines)
22. [License](#-license)

---

## 🧭 Project Overview

**DevArena** combines structured interview preparation, university bootcamp workflows, real-time coding competitions, and multi-platform contest aggregation inside a unified full-stack web application.

Built on a **Charcoal + Orange** visual identity, the platform prioritizes readability during long coding sessions and provides a distraction-free, proctored **True Browser Full-Screen Exam Mode** powered by the Monaco Editor and the browser Fullscreen API.

### 🎨 Brand Identity & Color Palette

| Token | Hex Code | Usage |
| :--- | :--- | :--- |
| **Primary Background** | `#1E1E1E` | Application canvas, coding backdrop, navbar & footer base |
| **Secondary Background** | `#252525` | Navigation surfaces, elevated panels, control bars |
| **Card Background** | `#303030` | Interactive cards, modals, hover states, role summaries |
| **Primary Accent** | `#FF8C32` | Primary CTAs, active tabs, logo highlights, progress bars |
| **Secondary Accent** | `#FF6B00` | Brand gradients, hover transitions, active emblem arcs |
| **Primary Text** | `#FFFFFF` | Headings, code highlights, high-contrast labels |
| **Secondary Text** | `#B8B8B8` | Metadata, descriptions, timestamps, table captions |
| **Borders** | `#414141` | Hairline dividers, card outlines, input & table frames |

---

## ✨ Key Features

- 🖥️ **True Browser Full-Screen Coding Workspace:** Automatically triggers `document.documentElement.requestFullscreen()`, hides browser chrome and main nav links while keeping the DevArena brand mark, timer, `SCORE`, and user profile visible, and preserves unsaved code across `fullscreenchange` events.
- ⚡ **Multi-Language Online Compiler:** Powered by `@monaco-editor/react` with syntax validation, prohibited keyword detection, visible sample test case execution (`POST /api/compiler/run`), hidden test case grading (`POST /api/compiler/submit`), custom input support, and Judge0 CE integration with an automatic local sandbox fallback.
- 🌐 **Live Multi-Platform Contest Aggregator:** Automatically fetches and normalizes upcoming and ongoing competitive programming contests from **Codeforces, CodeChef, LeetCode, AtCoder, HackerEarth, HackerRank, GeeksforGeeks**, and internal **DevArena** sprints every 15 minutes.
- 🛡️ **Role-Based Access Control (RBAC):** Dedicated experiences and API permissions for **Admin**, **Manager**, and **User** roles backed by JWT authentication and `bcryptjs` password hashing.
- 🗄️ **Persistent Neon PostgreSQL Storage:** 30 relational Prisma models covering users, profiles, problems, starter code, sample/hidden test cases, submissions, contests, reminders, courses, lessons, discussions, bookmarks, and audit logs.
- 💬 **Developer Community & Learning Suite:** Includes structured courses, SDE practice sheets, discussion threads, engineering blogs, doubt clarification, bookmarks, attendance QR pass, and real-time leaderboards.

---

## 👥 User Roles – Admin, Manager and User

DevArena enforces server-side role verification via JWT middleware (`authenticate`, `requireRole`) alongside dedicated role portals:

| Role | Route / Portal | Capabilities & Permissions |
| :--- | :--- | :--- |
| **User (`USER`)** | `/`, `/problems`, `/workspace/:id`, `/profile` | Solve problems in fullscreen exam mode, run custom test cases, submit code, register/set reminders for contests, enroll in courses, bookmark problems, post discussions & doubts, view rating history and submission logs. |
| **Manager (`MANAGER`)** | `/manager` | Author new coding problems, configure sample & hidden test cases, set prohibited keywords and starter templates, create internal contests, publish platform announcements, and monitor submission analytics. |
| **Admin (`ADMIN`)** | `/admin` | Full root platform governance: manage user RBAC roles (`USER` / `MANAGER` / `ADMIN`), suspend/activate accounts, inspect audit logs, monitor Neon PostgreSQL connectivity, force global contest feed synchronization, and publish custom/external contest feeds. |

---

## 🧩 Coding Problems and Practice

- **Curated Problem Bank (`/problems`):** Searchable and sortable repository featuring 30+ placement-oriented DSA problems (e.g., *Print Hash Of String*, *Binary Search First & Last Occurrence*, *Maximum Subarray Sum*, *Trapping Rain Water*) tagged by company (`Amazon`, `Google`, `Microsoft`, `Meta`, `Infosys`, etc.), topic, score, and difficulty (`Easy`, `Medium`, `Hard`).
- **SDE Practice Sheets (`/practice`):** Structured problem sheets tracking per-sheet completion counts and solved percentages.
- **Problem Workspace (`/workspace/:problemId`):**
  - Resizable split-pane view: **Problem Description / Submissions** on the left, **Monaco Code Editor** + **Test Case Console** on the right.
  - Persistent per-problem code and language state stored in `localStorage` so switching tabs or exiting fullscreen never loses work.
  - Real-time exam countdown timer, problem `SCORE` badge, previous/next problem navigation, bookmarking, and prohibited-keyword enforcement.

---

## 💻 Online Compiler and Supported Languages

DevArena provides both a problem-linked coding workspace (`/workspace/:problemId`) and a standalone compiler studio (`/compiler` & `/code`).

### Supported Frontend Workspace Languages

| Language | Monaco Mode | UI Label | Judge0 Language ID |
| :--- | :--- | :--- | :---: |
| **Java** | `java` | `JAVA` | `91` |
| **Python** | `python` | `PYTHON` | `92` |
| **C** | `c` | `C` | `75` |
| **C++** | `cpp` | `C++` | `76` |
| **JavaScript** | `javascript` | `JAVASCRIPT` | `93` |

> **Backend Judge0 Mapping:** `server/src/services/execution.service.ts` also includes Judge0 language ID mappings for `TypeScript (94)`, `Go (95)`, `Rust (73)`, `C# (51)`, `PHP (68)`, `Kotlin (78)`, and `Swift (83)`.

### Editor & Execution Capabilities
- Editor themes (`monokai` / `vs-dark`, `hc-black`, `light`) and one-click starter code reset.
- Custom test case creation (`+` tab) with editable `Input`, `Output`, and `Expected Output` views.
- **Run (`POST /api/compiler/run`):** Evaluates against visible sample test cases or custom `stdin`.
- **Submit (`POST /api/compiler/submit`):** Evaluates against server-side hidden test cases, assigns verdicts (`Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime Error`, `Time Limit Exceeded`, `Memory Limit Exceeded`), records runtime/memory, updates user profile accuracy/ratings, and persists results.

---

## 🏆 Contest Aggregator and Live Contest Updates

The **UpComing Contests** page (`/contests`, `/compete`) aggregates live competitive programming events across 8 platforms and refreshes automatically every **15 minutes** on the backend.

### Integrated Platforms

| Platform | Ingestion Method / Endpoint |
| :--- | :--- |
| **Codeforces** | Official REST API (`codeforces.com/api/contest.list?gym=false`) |
| **CodeChef** | Official Contest JSON Feed (`codechef.com/api/list/contests/all`) |
| **LeetCode** | Official GraphQL Endpoint (`leetcode.com/graphql` `upcomingContests`) |
| **AtCoder** | Official Contest Schedule (`atcoder.jp/contests/`) |
| **HackerEarth** | Public Events Feed (`hackerearth.com/api/events/upcoming/`) |
| **HackerRank** | Upcoming Contests REST API (`hackerrank.com/rest/contests/upcoming`) |
| **GeeksforGeeks** | Practice Events Feed + scheduled weekly rounds |
| **DevArena** | Internal Neon PostgreSQL contests (`platformName: DevArena`) |

### Aggregator Features
- **Four Filter Tabs:** `Upcoming Contests`, `Live Contests`, `Past Contests`, and `My Registered`.
- **Direct Official Redirection:** Clicking any contest opens its official hosting URL in a new browser tab (`noopener noreferrer`).
- **Timezone Conversion:** Defaults to `Asia/Kolkata` (IST) with instant switching across `UTC`, `EST/EDT`, `PST/PDT`, `GMT/BST`, `JST`, `CET`, and `SGT`.
- **Multi-View & Filtering:** Filter by platform pills, search by name/tags, filter by date, sort by start time/name/duration, toggle between **Table View** and **Calendar Grid**, set **Remind Me** alerts (`POST /api/contests/:id/remind`), and force manual sync via **Refresh Contests** (`POST /api/contests/refresh`).

---

## 📚 Courses and Learning Paths

- **Course Catalog (`/courses`):** Browse *My Courses* and *Explore* tracks in grid or list view (e.g., *KLU Y25 Java Bootcamp*, *MySQL for Interviews*, *Target LeetCode Hard*, *Amazon Mock Tests*).
- **Course Workspace (`/courses/:courseId`):** Chapter-by-chapter accordion curriculum (`video`, `reading`, and `problem` lessons), interactive progress percentage bar, lesson completion toggles, and embedded course contests tab.

---

## 🏅 Leaderboards and Rankings

- **Global Leaderboard (`/leaderboard`):** Tracks competitive Elo ratings, solved counts, submission streaks, and institution names across **Weekly Sprint**, **Monthly Season**, and **All Time** filters.
- **Contest Standings (`/contests/:contestId`, `GET /api/contests/:id/leaderboard`):** Per-contest rankings ordered by total score descending and time penalty ascending.
- **User Dashboard (`/profile`):** Displays personal rating progression, accuracy rate, current & longest streaks, recent activity timeline, and attendance QR pass.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React `19.0`, TypeScript `~5.7`, Vite `6.2`, Tailwind CSS `v4` (`@tailwindcss/vite`), React Router `v7`, Framer Motion `12`, Lucide React, `@monaco-editor/react` |
| **Backend** | Node.js, Express `4.21`, TypeScript (`tsx`), Zod `3.24` (request validation), `bcryptjs`, `jsonwebtoken`, CORS, `dotenv` |
| **Database & ORM** | Neon Serverless PostgreSQL, Prisma ORM `6.4` |
| **Code Execution** | Judge0 CE API integration + Built-in Node.js Sandbox Evaluation Runner |

---

## 🏗️ System Architecture

```text
+-------------------------------------------------------------------------+
|                        FRONTEND (React 19 + Vite)                       |
|   Port: 5173  |  Monaco Editor  |  Fullscreen API  |  Tailwind CSS v4   |
+------------------------------------+------------------------------------+
                                     |  Vite Proxy (/api -> :5000)
                                     v
+-------------------------------------------------------------------------+
|                    BACKEND API (Express.js + TypeScript)                |
|   Port: 5000  |  JWT Auth & RBAC  |  Zod Validation  |  15m Sync Cron   |
+-----------+------------------------------------+------------------------+
            |                                    |
            v                                    v
+-----------------------------+     +-------------------------------------+
|   Prisma ORM -> Neon DB     |     |   Execution & External Feeds        |
|   • 30 Relational Models    |     |   • Judge0 CE / Local Sandbox       |
|   • Pooled + Direct URLs    |     |   • CF, CC, LC, AC, HE, HR, GFG     |
+-----------------------------+     +-------------------------------------+
```

### Mounted API Routes (`server/src/index.ts`)
- `GET /api/health` — API, compiler engine, and Neon database connectivity status
- `/api/auth` — User registration, login, and JWT session resolution
- `/api/problems` — Problem catalog, details, starter code, and sample test cases
- `/api/compiler` — Language listing, `/run` (sample/custom), and `/submit` (hidden cases)
- `/api/contests` — Aggregated contests (`/aggregated`), `/refresh`, `/sync-status`, `/manual`, `/remind`, `/register`, and `/leaderboard`
- `/api/submissions` — User submission history and verdicts
- `/api/leaderboard` — Global competitive rankings
- `/api/courses` — Course listing and enrollment
- `/api/discussions` — Forum threads and comments
- `/api/admin` — Analytics, user RBAC management, and system health
- `/api/manager` — Manager metrics and platform announcements

---

## 📁 Project Folder Structure

```text
DevArena/
├── prisma/
│   ├── schema.prisma                # 30 PostgreSQL models & enums
│   └── seed.ts                      # Initial roles, problems, contests, courses & announcements
├── public/
│   ├── branding/                    # DevArena SVG logo variations & app icon
│   ├── favicon.svg                  # Browser tab icon
│   └── manifest.json                # Web App Manifest
├── server/
│   └── src/
│       ├── middleware/
│       │   └── auth.ts              # JWT authentication & role guards (ADMIN/MANAGER/USER)
│       ├── routes/
│       │   ├── admin.routes.ts
│       │   ├── auth.routes.ts
│       │   ├── compiler.routes.ts
│       │   ├── contest.routes.ts
│       │   ├── course.routes.ts
│       │   ├── discuss.routes.ts
│       │   ├── leaderboard.routes.ts
│       │   ├── manager.routes.ts
│       │   ├── problem.routes.ts
│       │   └── submission.routes.ts
│       ├── services/
│       │   ├── contest-aggregator/  # Platform adapters (CF, CC, LC, AC, HE, HR, GFG, DevArena)
│       │   └── execution.service.ts # Judge0 CE + local sandbox fallback engine
│       ├── db.ts                    # PrismaClient singleton & connection check
│       └── index.ts                 # Express server entrypoint
├── src/
│   ├── components/
│   │   ├── DevArenaLogo.tsx         # Reusable theme-aware DevArena SVG logo
│   │   ├── Footer.tsx               # 4-column DevArena footer
│   │   ├── Navbar.tsx               # Sticky header, search modal, notifications, role & profile menus
│   │   ├── PlatformLogo.tsx         # External CP site icons + DevArena emblem
│   │   └── UI.tsx                   # Badges, pagination, empty states, toasts
│   ├── context/
│   │   └── AppContext.tsx           # Auth, role state, theme, fullscreen listener, submissions & doubts
│   ├── data/                        # Mock & initial fallback datasets
│   ├── pages/                       # All 19 page views (Workspace, Contests, Dashboards, Courses, etc.)
│   ├── services/
│   │   └── api.ts                   # Frontend fetch client targeting /api
│   ├── types/
│   │   └── index.ts                 # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── contestTime.ts           # Timezone formatting & countdown helpers
│   │   └── fullscreen.ts            # Fullscreen API wrappers
│   ├── App.tsx                      # Router & AppShell layout
│   ├── index.css                    # Charcoal + Orange CSS variables & Tailwind v4 entry
│   └── main.tsx
├── .env.example                     # Safe environment variable template
├── .gitignore
├── index.html
├── package.json
├── SETUP_NEON_POSTGRES.md
├── tsconfig.json
├── tsconfig.app.json
└── vite.config.ts
```

---

## 🗄️ Database Setup – Neon PostgreSQL

DevArena uses **Neon Serverless PostgreSQL** with **Prisma ORM** (`prisma/schema.prisma`) defining **30 models**:

- **Identity & Auth:** `User`, `UserProfile`, `Permission`, `Session`, `AuditLog`
- **Problems & Evaluation:** `Problem`, `ProblemCategory`, `ProblemCategoryMap`, `ProblemTag`, `ProblemTagMap`, `StarterCode`, `TestCase`, `Submission`, `SubmissionResult`, `ProgrammingLanguage`
- **Contests & Rankings:** `Contest`, `ContestReminder`, `ContestProblem`, `ContestParticipant`, `Leaderboard`
- **Learning & Community:** `Course`, `Lesson`, `Enrollment`, `Bookmark`, `Discussion`, `Comment`, `Notification`, `Announcement`, `UserActivity`, `UserStreak`

### Setup Steps
1. Sign in at [neon.tech](https://neon.tech) and create a PostgreSQL project.
2. Copy both your **Pooled Connection String** (`DATABASE_URL`) and **Direct Connection String** (`DIRECT_URL`).
3. Ensure `?sslmode=require` is included on both connection URIs for TLS-encrypted Neon connections.

---

## 🔐 Environment Variables

Copy `.env.example` to `.env` and fill in your own secrets and connection strings (never commit `.env` to version control):

```env
# 1. Neon PostgreSQL Database
DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-your-cluster-pooler.region.aws.neon.tech/neondb?sslmode=require&pgbouncer=true"
DIRECT_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-your-cluster.region.aws.neon.tech/neondb?sslmode=require"

# 2. Server & Security
PORT=5000
NODE_ENV=development
SESSION_SECRET="YOUR_SESSION_SECRET_CHANGE_ME"
JWT_SECRET="YOUR_JWT_SECRET_KEY_32_CHARS_MINIMUM"
CORS_ORIGIN="http://localhost:5173"

# 3. Judge0 CE Code Execution Service (Optional)
JUDGE0_API_URL="https://judge0-ce.p.rapidapi.com"
JUDGE0_API_KEY="YOUR_RAPIDAPI_JUDGE0_KEY"
JUDGE0_API_HOST="judge0-ce.p.rapidapi.com"

# 4. Initial Bootstrap Seed Accounts (Placeholders)
INITIAL_ADMIN_EMAIL="admin@devarena.dev"
INITIAL_ADMIN_USERNAME="admin_devarena"
INITIAL_ADMIN_PASSWORD="CHANGE_ME_ADMIN_PASSWORD"

INITIAL_MANAGER_EMAIL="manager@devarena.dev"
INITIAL_MANAGER_USERNAME="manager_devarena"
INITIAL_MANAGER_PASSWORD="CHANGE_ME_MANAGER_PASSWORD"

DEMO_USER_EMAIL="student@devarena.dev"
DEMO_USER_USERNAME="coder_devarena"
DEMO_USER_PASSWORD="CHANGE_ME_USER_PASSWORD"
```

---

## 🚀 Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/rishika-athchara/DevArena.git
cd DevArena

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env
# (On Windows PowerShell: Copy-Item .env.example .env)
# Then update DATABASE_URL, DIRECT_URL, JWT_SECRET, and optional Judge0 keys in .env
```

---

## ▶️ Running the Frontend and Backend

DevArena uses Vite on port `5173` (proxying `/api` requests to `http://localhost:5000`) and Express via `tsx` on port `5000`.

### Terminal 1 — Start the Backend API Server
```bash
npm run server
```
Starts `tsx server/src/index.ts` on `http://localhost:5000`, exposes `/api/*` endpoints, and launches the 15-minute Contest Aggregator background sync.

### Terminal 2 — Start the Frontend Client
```bash
npm run dev
```
Starts the Vite dev server on `http://localhost:5173`.

### Production Build & Preview
```bash
npm run build
npm run preview
```

---

## 🧬 Database Migration and Seeding

Run these commands after configuring `DATABASE_URL` and `DIRECT_URL` in `.env`:

```bash
# 1. Generate Prisma Client
npm run prisma:generate

# 2. Apply database schema migrations
npm run prisma:migrate
# (Or push schema directly without migration history: npx prisma db push)

# 3. Seed initial users, problems, test cases, contests, courses & announcements
npm run prisma:seed

# 4. (Optional) Open Prisma Studio to inspect records visually
npm run prisma:studio
```

---

## ⚙️ Code Execution Setup – Judge0

`server/src/services/execution.service.ts` supports two execution modes automatically:

1. **Judge0 CE Remote Execution (Recommended for Production):**
   - Set `JUDGE0_API_URL` (e.g., `https://judge0-ce.p.rapidapi.com` or your self-hosted Judge0 instance URL) and `JUDGE0_API_KEY` in `.env`.
   - When configured, `executeCode()` sends base64-encoded source code, `language_id`, `stdin`, and `expected_output` to `/submissions?base64_encoded=true&wait=true` and maps Judge0 status IDs directly to Prisma `Verdict` enums (`ACCEPTED`, `WRONG_ANSWER`, `TIME_LIMIT_EXCEEDED`, `COMPILATION_ERROR`, `RUNTIME_ERROR`).
2. **Built-In Sandbox Fallback:**
   - If Judge0 credentials are empty or unreachable during local development, DevArena runs structural/syntax validation and prohibited keyword checks, then automatically falls back to `executeWithLocalSandbox()` so code evaluation workflows continue working smoothly offline.

---

## 📸 Screenshots

> Brand assets are located under [`public/branding/`](public/branding/). Add runtime UI captures to `docs/screenshots/` as you deploy or demo your instance.

| View | Visual Identity & Highlights |
| :--- | :--- |
| **Brand Emblem** | <img src="public/branding/devarena-logo.svg" alt="DevArena Primary Logo" width="220" /> |
| **App Icon & Favicon** | <img src="public/branding/devarena-app-icon.svg" alt="DevArena App Icon" width="56" /> &nbsp; <img src="public/favicon.svg" alt="DevArena Favicon" width="56" /> |
| **Home & Problem Bank** | Charcoal `#1E1E1E` canvas, `#FF8C32` CTAs, Problem of the Day card, company/difficulty filters |
| **Fullscreen Coding Workspace** | True browser fullscreen (`requestFullscreen`), split problem statement + Monaco Editor + Test Console (`Run` / `Submit`) |
| **UpComing Contests Aggregator** | Live multi-platform contest table (`Codeforces`, `CodeChef`, `LeetCode`, `AtCoder`, `HackerEarth`, `HackerRank`, `GeeksforGeeks`, `DevArena`) with IST timezone conversion |
| **Admin & Manager Portals** | Role RBAC tables, Neon DB status, Contest Feeds health monitor, and problem authoring |

---

## 🔮 Future Enhancements

- [ ] Real-time WebSocket notifications for contest countdown reminders and live rank updates
- [ ] Plagiarism detection and code similarity comparison for proctored university assessments
- [ ] Editorial solution walkthroughs and interactive complexity visualizers
- [ ] Dockerized isolated execution workers alongside Judge0 CE
- [ ] Two-factor authentication (2FA) and OAuth login (GitHub / Google)

---

## 🔒 Security Considerations

- **Never commit `.env`:** `.env` and local override files are excluded via `.gitignore`. Only `.env.example` with placeholders should be tracked.
- **Strong Secrets in Production:** Replace default `JWT_SECRET` and `SESSION_SECRET` with high-entropy 32+ character secrets before deploying.
- **Hidden Test Case Protection:** `POST /api/compiler/run` executes only visible sample cases or user-supplied `stdin`; hidden test cases are queried and evaluated strictly server-side inside `/api/compiler/submit`.
- **RBAC Enforcement:** Sensitive routes under `/api/admin`, `/api/manager`, and manual contest publishing are protected with `authenticate` and `requireRole(...)`.
- **External Link Safety:** External contest links open with `target="_blank" rel="noopener noreferrer"`.

---

## 🤝 Contribution Guidelines

Contributions are welcome! To propose improvements or bug fixes:

1. Fork the repository on GitHub.
2. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. Make your changes cleanly and verify TypeScript & Vite compilation:
   ```bash
   npm run build
   ```
4. Commit with a descriptive message and open a Pull Request against `main`.

---

## 📄 License

This project is open source and intended for educational and software engineering portfolio use. You may add an explicit `LICENSE` file (such as **MIT License**) to the repository root if desired.

---

<div align="center">

**DevArena** — *Compete. Code. Conquer.*  
Built with React 19, Express, Prisma, Neon PostgreSQL, and Judge0.

</div>
