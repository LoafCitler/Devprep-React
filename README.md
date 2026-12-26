# DevPrep — Code. Compete. Build. Together.

![Node.js](https://img.shields.io/badge/Node.js-22.5%2B%20%2F%2024-339933?logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite%20(node%3Asqlite)-003B57?logo=sqlite&logoColor=white)
![Dependencies](https://img.shields.io/badge/npm%20dependencies-0%20(Built--in%20Stdlib)-18181b)
![OAuth](https://img.shields.io/badge/Auth-Google%20%26%20GitHub%20OAuth%202.0-4285F4)
![AI](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?logo=google&logoColor=white)

**DevPrep** is a full-stack student developer platform that combines AI-guided learning roadmaps, DSA practice, cross-platform question revision tracking, contest tracking, an isolated multi-language coding playground, an AI mock interview studio, live hackathons/jobs, and hackathon team formation in one unified workspace.

---

## Table of Contents

- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Security Highlights](#security-highlights)

---

## Core Features

### 1. Authentication, Profiles & Workspace
- **Email/Password Auth** with salted `crypto.scryptSync` password hashing and database-backed bearer sessions.
- **Real Google & GitHub OAuth 2.0** (server-side 3-legged authorization code flow, one-time CSRF `state` verification, automatic profile/avatar linking).
- **Clean Per-User Workspace**: Every new account starts fresh with zero hardcoded dummy progress, and users can update their bio, track, skills, social/portfolio links, coding platform handles, password, and Dark/Light theme.
- **Global Command Search (`⌘K` / `Ctrl+K`)**: Instant search across all 100 Coding Arena problems, tracked revision questions, live hackathons, jobs/internships, TeamForge squads, and workspace views.

### 2. SkillPath AI
- Bilingual (**English & Hinglish**) conversational AI mentor powered by **Google Gemini** (with built-in structured fallback if no API key is configured).
- Dynamically generates custom week-by-week learning roadmaps after understanding the student's level, timeline, and goals.
- Supports **manual custom roadmap creation**, adding custom modules, toggling completion progress, and deleting modules — persisted in SQLite.

### 3. Coding Arena
- **Practice Problems (100 DSA Questions)**:
  - Topic, Difficulty, Status filters, study plans, search, pagination, session donut metrics, and a dynamic monthly calendar.
  - Split-screen Dark IDE supporting live **JavaScript** (`node:vm` timeout sandbox) and **Python** (isolated Paiza/Wandbox sandbox) test-case grading, saved per-problem **Notes**, **Submissions history**, and an inline **Ask AI** tutor.
- **Cross-Platform Question Revision Tracker**:
  - Track problems solved across **LeetCode, GeeksforGeeks, Codeforces, CodeChef, HackerRank, InterviewBit, AtCoder**, or **Other** platforms.
  - Save direct problem links, difficulty, topic tags, key intuition/approach notes, and filter/toggle **`Need Revision`** vs **`Revised ✓`**.
- **LeetCode Contest Hub & Rating Tracker**:
  - **Upcoming, Live, and Past** contest dashboards (deterministic official Weekly/Biweekly schedule + optional CLIST API integration), join-click tracking, self-reported contest result logging, performance KPIs, and a rating progression chart.
- **Coding Playground**:
  - Embedded **Monaco Editor** (`v0.52.2`) with multi-file tabs, Light/Dark themes, and formatting.
  - Real isolated code execution for **C, C++, Java, Python, and JavaScript** via **Paiza.io** / **Wandbox** sandboxes with custom `stdin`, error separation (Compile vs Runtime), saved programs, version history, Daily Challenges, and a collapsible AI Assistant.
- **AI Mock Interview Platform**:
  - Company-specific practice hubs (Google, Amazon, Microsoft, Meta, Apple, TCS, Infosys, Wipro, Accenture, Deloitte — unofficial practice patterns).
  - Supports **Technical, HR/Behavioral (STAR feedback), DSA Coding (Monaco), System Design**, and **Resume-Based Interviews** (PDF upload + text/skills/project extraction).
  - **Text + Voice Mode** using browser `Web Speech API` (`SpeechRecognition` & `SpeechSynthesis`), structured evaluation scoring, downloadable reports, personalized study plans, and milestone tracking.

### 4. Live Opportunities & TeamForge
- **Opportunities**: Separated **Hackathons** and **Jobs & Internships** tabs fed by live public APIs (**Unstop**, **Remotive**, **Arbeitnow**, **Jobicy**) with search, category filters, bookmarks, and **Post Custom Opportunity**.
- **TeamForge (Hackathon Squad Builder)**:
  - Separated **Opportunity Listing** (discover other developers' open squads) and **Your Listings** (create, edit, and delete your own listings).
  - Full join-request workflow: builders request to join -> listing owner receives requests and can **Accept / Reject** -> accepted teammates increment squad count and trigger real-time notifications.

### 5. Analytics, Bookmarks & Notifications
- **My Progress**: Real SQLite timestamp-driven active coding streak, 7-day activity chart, topic mastery bars, team/interview counts, and SkillPath summary.
- **Notifications & Saved**: Unified bookmarks across problems and opportunities, plus filterable notifications (`Mark Read`, `Delete`, `Clear All`).
- **Responsive Mobile Preview**: Dedicated mobile frame view at `/mobile.html` alongside responsive CSS breakpoints across all panels.

---

## Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend UI** | HTML5, CSS3 (Responsive Flexbox/Grid, Custom Dark Mode), Vanilla JavaScript (ES6+), History API SPA Routing |
| **Fonts & Editor** | Google Fonts (`Inter`, `Plus Jakarta Sans`), Monaco Editor (`0.52.2` via jsDelivr CDN) |
| **Browser APIs** | Web Speech API (`SpeechRecognition` / `SpeechSynthesis`), `localStorage`, Fetch API |
| **Backend Runtime** | **Node.js (`v22.5+` / `v24`)** — Zero external `npm` runtime dependencies (`node:http`, `node:crypto`, `node:vm`, `node:fs`, `node:path`, `node:zlib`, `node:dns`, native `fetch`) |
| **Database** | **SQLite** via Node built-in `node:sqlite` (`DatabaseSync`) with WAL mode & Foreign Keys enabled |
| **AI & Auth** | Google Gemini REST API (`v1beta`), Google OAuth 2.0, GitHub OAuth 2.0 |
| **Code Execution** | Isolated JS `node:vm` sandbox + **Paiza.io** & **Wandbox** external execution sandboxes |
| **Live Data Feeds** | Unstop (Hackathons & Internships), Remotive, Arbeitnow, Jobicy, CLIST API (optional) |

---

## Project Structure

```text
├── server.js               # HTTP server, REST APIs, OAuth handlers, AI proxy, live feed sync, sandbox runner
├── db.js                   # SQLite DatabaseSync initialization, migrations, contest & activity analytics queries
├── interview-service.js    # Mock interview engine, PDF resume parser, evaluation, reports & prep plan service
├── index.html              # Main single-page application shell (Landing, Auth, Dashboard & all workspace panels)
├── mobile.html             # Interactive mobile device preview shell
├── styles.css              # Light & Dark mode responsive styling
├── app.js                  # Core frontend state, routing, Coding Arena, Tracker, Playground, Contests, Opportunities & TeamForge
├── interview-app.js        # Frontend module for AI Mock Interview platform & Web Speech Voice mode
├── arena-problems.js       # 100 curated DSA problems dataset with starters, editorials & test cases
├── opportunities-data.js   # Offline fallback dataset for opportunities
├── .env.example            # Environment variable template
├── .gitignore              # Keeps .env, SQLite DB files & uploaded resumes private
└── README.md               # Project documentation
```

---

## Database Schema

DevPrep uses **28 relational SQLite tables** initialized automatically in `db.js`:

- **Auth & User Profile:** `users`, `sessions`, `notifications`
- **Coding Arena & Tracker:** `arena_submissions`, `arena_stars`, `arena_notes`, `custom_problems`
- **Roadmaps & Bookmarks:** `skillpath_roadmaps`, `saved_opportunities`, `custom_opportunities`
- **TeamForge:** `teamforge_listings`, `teamforge_requests`
- **Contests:** `contests`, `user_contest_tracking`, `user_contest_results`, `contest_rating_history`
- **Coding Playground:** `playground_programs`, `playground_versions`, `playground_challenge_progress`
- **AI Mock Interview:** `resume_documents`, `interview_configs`, `interview_sessions`, `interview_questions`, `interview_answers`, `interview_evaluations`, `interview_reports`, `preparation_plans`, `user_interview_progress`

---

## API Endpoints

<details>
<summary><strong>Click to expand REST API reference</strong></summary>

| Group | Endpoints |
| :--- | :--- |
| **Health & Bootstrap** | `GET /api/health`, `GET /api/bootstrap` |
| **Authentication & OAuth** | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/demo`, `POST /api/auth/logout`, `POST /api/auth/change-password`, `POST /api/account/reset`, `GET /api/auth/providers`, `GET /api/auth/google`, `GET /api/auth/google/callback`, `GET /api/auth/github`, `GET /api/auth/github/callback` |
| **Profile & Settings** | `PUT /api/profile`, `PUT /api/settings` |
| **AI Mentor & SkillPath** | `POST /api/devprep-ai`, `PUT /api/skillpath` |
| **Coding Arena & Tracker** | `POST /api/arena/submit`, `POST /api/arena/star`, `PUT /api/arena/notes`, `POST /api/arena/tracker`, `PUT /api/arena/tracker/:id`, `DELETE /api/arena/tracker/:id` |
| **Contests** | `GET /api/contests`, `POST /api/contests/sync`, `POST /api/contests/custom`, `POST /api/contests/join`, `POST /api/contests/results`, `DELETE /api/contests/results/:id` |
| **Coding Playground** | `GET /api/playground/workspace`, `POST /api/playground/execute`, `POST /api/playground/run-tests`, `POST /api/playground/programs`, `PUT /api/playground/programs/:id`, `DELETE /api/playground/programs/:id` |
| **AI Mock Interview** | `GET /api/interview/dashboard`, `PUT /api/interview/company/progress`, `PUT /api/interview/preferences`, `PUT /api/interview/prep-plan`, `POST /api/interview/resumes`, `DELETE /api/interview/resumes/:id`, `POST /api/interview/sessions`, `/api/interview/sessions/:id/...` |
| **Opportunities & Saved** | `GET /api/opportunities/live`, `POST /api/opportunities/custom`, `DELETE /api/opportunities/custom/:id`, `POST /api/saved/toggle` |
| **TeamForge** | `POST /api/teamforge`, `PUT /api/teamforge/:id`, `DELETE /api/teamforge/:id`, `POST /api/teamforge/:id/apply`, `POST /api/teamforge/:id/requests/:reqId/decision` |
| **Notifications** | `POST /api/notifications/read-all`, `PATCH /api/notifications/:id/read`, `DELETE /api/notifications/:id`, `DELETE /api/notifications` |

</details>

---

## Getting Started

### Prerequisites
- **Node.js `v22.5.0` or higher** (built on Node.js `v24` for native `node:sqlite` support — no `npm install` required).

### Installation & Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/souravkumar-0101/Devprep2.git
   cd Devprep2
   ```

2. **Create `.env` from template (optional for AI & OAuth)**
   ```bash
   cp .env.example .env
   ```
   Fill in any optional keys (`GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`).

3. **Start the server**
   ```bash
   node server.js
   ```

4. **Open in browser**
   - **Desktop / Laptop View:** `http://localhost:4173`
   - **Mobile Preview View:** `http://localhost:4173/mobile.html`

---

## Environment Variables

See `.env.example` for the full template:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | No | Server port (defaults to `4173`) |
| `GEMINI_API_KEY` | Optional | Enables live Google Gemini AI responses across SkillPath AI, Mentor, Playground Assistant & Mock Interviews |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Enables real Google OAuth 2.0 sign-in (Callback: `http://localhost:4173/api/auth/google/callback`) |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Optional | Enables real GitHub OAuth 2.0 sign-in (Callback: `http://localhost:4173/api/auth/github/callback`) |
| `APP_BASE_URL` | Optional | Base origin override when running behind HTTPS or a deployed custom domain |
| `CLIST_USERNAME` / `CLIST_API_KEY` | Optional | Optional live contest sync enhancement from CLIST API |
| `PAIZA_API_KEY` | Optional | Optional Paiza sandbox API key (defaults to `guest` with Wandbox fallback) |

---

## Security Highlights

- **Password Security**: Salted `crypto.scryptSync` derivation with `crypto.timingSafeEqual` verification.
- **Secret Isolation**: OAuth client secrets and AI API keys stay strictly on the backend (`.env` is gitignored).
- **CSRF Protection**: OAuth flows verify single-use 24-byte random `state` tokens with a 10-minute expiry.
- **Authorization**: Protected endpoints authenticate bearer tokens via SQLite `sessions` and scope records strictly by `user_id`.
- **Sandboxed Code Execution**: Multi-language user code executes inside isolated third-party sandboxes (**Paiza.io** / **Wandbox**) and bounded `node:vm` timeouts — never directly on the host shell.
- **Upload Validation**: PDF resume uploads validate PDF magic bytes (`%PDF-`) and enforce a 5 MB file limit.
