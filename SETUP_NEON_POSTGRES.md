# DevArena — Neon PostgreSQL & Execution Engine Setup Guide

**Tagline:** *Compete. Code. Conquer.* — *Your Ultimate Developer Playground.*  
**Platform Architecture:** React 19 + Vite + Tailwind CSS v4 + Express.js REST API + Prisma ORM + Neon Serverless PostgreSQL + Judge0 CE Sandbox Execution Engine.

---

## 1. Neon PostgreSQL Database Migration

DevArena models are fully defined in `prisma/schema.prisma` with 27 relational entities (Users, Profiles, Problems, Hidden Test Cases, Submissions, Contests, Leaderboards, Courses, Discussions, etc.).

### Step 1: Obtain your Neon PostgreSQL Connection String
1. Visit [neon.tech](https://neon.tech) and sign up for a free serverless PostgreSQL cluster.
2. Create a project named `codeyourway-db`.
3. Copy the pooled or direct connection string:
   ```env
   DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-bold-moon-*.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   ```

### Step 2: Configure Environment Variables
Edit your `.env` file in the project root:
```env
# Neon PostgreSQL Connection URI
DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-bold-moon-*.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# Server Port
PORT=5000

# Authentication Secret
JWT_SECRET="codeyourway_super_secure_jwt_secret_key_2026"

# Judge0 CE Sandbox Configuration
JUDGE0_API_URL="https://judge0-ce.p.rapidapi.com"
JUDGE0_API_KEY=""
```

### Step 3: Run Database Migrations
Push the 27 models into your Neon database:
```bash
# Push schema directly to Neon
npx prisma db push

# Generate Prisma Client
npx prisma generate
```

---

## 2. Platform Roles & Demo Credentials

DevArena implements 3 distinct account roles with server-side JWT verification:

| Role | Username / Identifier | Default Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@devarena.dev` | `Admin@123` | Full root access, user RBAC promotion/demotion, platform audit logs, database connection telemetry |
| **Manager** | `manager@devarena.dev` | `Manager@123` | Problem authoring, sample vs hidden test case configuration, contest creation, editorial announcements |
| **User** | `2500030667-rishika` | `DevArena@2026` | Solve problems, browser fullscreen exam mode, real code submission, contest participation, discussion forum |

> **Tip:** You can switch between roles instantly from the Navbar role pill or the Login Page with 1-click demo buttons.

---

## 3. Running DevArena Locally

### Terminal 1: Start Express.js Backend Server
```bash
npm run server
```
*Listens on `http://localhost:5000`, exposes `/api/auth`, `/api/problems`, `/api/compiler`, `/api/contests`, `/api/admin`, `/api/manager`.*

### Terminal 2: Start Vite Frontend Client
```bash
npm run dev
```
*Listens on `http://localhost:5173`. Automatically proxies `/api` calls to port 5000.*

---

## 4. Key Feature Verification

1. **Charcoal + Orange Theme:**
   - Backgrounds: `#1E1E1E` (primary), `#292929` (secondary), `#303030` (card).
   - Accents: `#FF8C32` (orange primary), `#FF6B00` (orange secondary).
   - Text: `#FFFFFF`, `#B8B8B8`.
2. **True Browser Full-Screen Mode:**
   - Navigating to `/workspace/:problemId` or clicking **Solve** / **Compiler** calls `document.documentElement.requestFullscreen()`.
   - Browser tabs, URL bar, and extraneous website chrome are hidden.
   - Pressing **Esc** or clicking internal navigation returns to normal mode.
3. **Execution Sandbox & Hidden Test Cases:**
   - `/api/compiler/run`: Runs against public sample test cases.
   - `/api/compiler/submit`: Runs against server-only hidden test cases, returning exact execution metrics and verdicts (`Accepted`, `Wrong Answer`, `Time Limit Exceeded`, `Compilation Error`).
