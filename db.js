const path = require("path");
const crypto = require("crypto");
const { createPgCompatDb, getDatabaseUrl, loadEnvFiles } = require("./db-postgres");
loadEnvFiles();
// Never attempt to open a local SQLite file on Vercel's read-only serverless filesystem.
const USE_POSTGRES = Boolean(getDatabaseUrl()) || Boolean(process.env.VERCEL);
let db;

if (USE_POSTGRES) {
  db = createPgCompatDb();
} else {
  const { DatabaseSync } = require("node:sqlite");
  const DB_PATH = path.join(__dirname, "devprep.db");
  db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    college_sub TEXT DEFAULT '',
    track TEXT DEFAULT '',
    skills TEXT DEFAULT '',
    github TEXT DEFAULT '',
    x_url TEXT DEFAULT '',
    linkedin TEXT DEFAULT '',
    portfolio TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    coding_platforms_json TEXT DEFAULT '[]',
    settings_json TEXT DEFAULT '{}',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS arena_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    problem_id INTEGER NOT NULL,
    language TEXT NOT NULL,
    code TEXT NOT NULL,
    verdict TEXT NOT NULL,
    accepted INTEGER NOT NULL DEFAULT 0,
    runtime_ms INTEGER NOT NULL DEFAULT 25,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS arena_stars (
    user_id INTEGER NOT NULL,
    problem_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, problem_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS saved_opportunities (
    user_id INTEGER NOT NULL,
    opp_key TEXT NOT NULL,
    PRIMARY KEY (user_id, opp_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS teamforge_listings (
    id TEXT PRIMARY KEY,
    creator_user_id INTEGER,
    hackathon TEXT NOT NULL,
    project TEXT NOT NULL,
    lead TEXT NOT NULL,
    current_members INTEGER NOT NULL DEFAULT 1,
    max_members INTEGER NOT NULL DEFAULT 4,
    mode TEXT NOT NULL DEFAULT 'Online',
    deadline TEXT NOT NULL DEFAULT 'Open',
    needed_roles_json TEXT NOT NULL DEFAULT '[]',
    skills_json TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL,
    contact TEXT DEFAULT '',
    applicants INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT DEFAULT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS teamforge_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id TEXT NOT NULL,
    applicant_user_id INTEGER NOT NULL,
    applicant_name TEXT NOT NULL,
    role_applied TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(listing_id, applicant_user_id),
    FOREIGN KEY (listing_id) REFERENCES teamforge_listings(id) ON DELETE CASCADE,
    FOREIGN KEY (applicant_user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS teamforge_invites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id TEXT NOT NULL,
    inviter_user_id INTEGER NOT NULL,
    invitee_user_id INTEGER NOT NULL,
    role_offered TEXT NOT NULL,
    message TEXT DEFAULT '',
    contact TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(listing_id, invitee_user_id),
    FOREIGN KEY (listing_id) REFERENCES teamforge_listings(id) ON DELETE CASCADE,
    FOREIGN KEY (inviter_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (invitee_user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL DEFAULT 'hackathon',
    title TEXT NOT NULL,
    desc TEXT NOT NULL,
    time_label TEXT NOT NULL DEFAULT 'Just now',
    nav TEXT NOT NULL DEFAULT 'dashboard',
    unread INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS skillpath_roadmaps (
    user_id INTEGER PRIMARY KEY,
    has_generated INTEGER NOT NULL DEFAULT 0,
    title TEXT DEFAULT '',
    level TEXT DEFAULT 'Beginner',
    timeline TEXT DEFAULT '4 Weeks',
    modules_json TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS contests (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    platform TEXT NOT NULL DEFAULT 'LeetCode',
    contest_type TEXT NOT NULL DEFAULT 'Weekly',
    start_time_ms INTEGER NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 90,
    official_url TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'Official Schedule',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS user_contest_tracking (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    contest_id TEXT NOT NULL,
    joined_at TEXT DEFAULT CURRENT_TIMESTAMP,
    join_clicked INTEGER NOT NULL DEFAULT 1,
    participation_status TEXT NOT NULL DEFAULT 'Joined',
    proof_url TEXT DEFAULT '',
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, contest_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_contest_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    contest_id TEXT DEFAULT NULL,
    contest_name TEXT NOT NULL,
    contest_date TEXT NOT NULL,
    rank_val INTEGER,
    score_val INTEGER,
    problems_solved INTEGER NOT NULL DEFAULT 0,
    leetcode_profile_url TEXT DEFAULT '',
    verification_status TEXT NOT NULL DEFAULT 'Self-Reported / Unverified',
    rating_after INTEGER DEFAULT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS contest_rating_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    result_id INTEGER DEFAULT NULL,
    contest_name TEXT NOT NULL,
    contest_date TEXT NOT NULL,
    previous_rating INTEGER DEFAULT NULL,
    new_rating INTEGER NOT NULL,
    rating_change INTEGER NOT NULL DEFAULT 0,
    verification_status TEXT NOT NULL DEFAULT 'Self-Reported / Unverified',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (result_id) REFERENCES user_contest_results(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS playground_programs (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'javascript',
    files_json TEXT NOT NULL DEFAULT '[]',
    is_saved INTEGER NOT NULL DEFAULT 1,
    last_opened_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS playground_versions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    program_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    version_label TEXT NOT NULL DEFAULT 'v1',
    language TEXT NOT NULL DEFAULT 'javascript',
    files_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (program_id) REFERENCES playground_programs(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS playground_challenge_progress (
    user_id INTEGER NOT NULL,
    challenge_id TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'javascript',
    solved_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, challenge_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS resume_documents (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    storage_path TEXT NOT NULL,
    extracted_text TEXT NOT NULL,
    parsed_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_configs (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    job_role TEXT NOT NULL,
    interview_type TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    experience_level TEXT NOT NULL DEFAULT 'Fresher',
    skills_json TEXT NOT NULL DEFAULT '[]',
    num_questions INTEGER NOT NULL DEFAULT 5,
    language TEXT NOT NULL DEFAULT 'English',
    mode TEXT NOT NULL DEFAULT 'Text',
    company_id TEXT DEFAULT '',
    custom_topics TEXT DEFAULT '',
    interviewer_style TEXT NOT NULL DEFAULT 'Professional',
    resume_id TEXT DEFAULT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    config_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'in_progress',
    current_q_index INTEGER NOT NULL DEFAULT 0,
    elapsed_seconds INTEGER NOT NULL DEFAULT 0,
    started_at TEXT DEFAULT CURRENT_TIMESTAMP,
    completed_at TEXT DEFAULT NULL,
    overall_score REAL DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (config_id) REFERENCES interview_configs(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_questions (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    q_order INTEGER NOT NULL,
    category TEXT NOT NULL,
    question_text TEXT NOT NULL,
    is_followup INTEGER NOT NULL DEFAULT 0,
    coding_problem_json TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_answers (
    id TEXT PRIMARY KEY,
    question_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    answer_text TEXT NOT NULL DEFAULT '',
    code_text TEXT DEFAULT '',
    code_language TEXT DEFAULT '',
    execution_result_json TEXT DEFAULT NULL,
    architecture_diagram TEXT DEFAULT '',
    input_mode TEXT NOT NULL DEFAULT 'Text',
    submitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES interview_questions(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_evaluations (
    id TEXT PRIMARY KEY,
    answer_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    overall_q_score REAL NOT NULL DEFAULT 0,
    scores_json TEXT NOT NULL DEFAULT '{}',
    what_correct TEXT NOT NULL DEFAULT '',
    what_missing TEXT NOT NULL DEFAULT '',
    what_incorrect TEXT NOT NULL DEFAULT '',
    how_to_improve TEXT NOT NULL DEFAULT '',
    stronger_example TEXT NOT NULL DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (answer_id) REFERENCES interview_answers(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES interview_questions(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_reports (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    overall_score REAL NOT NULL DEFAULT 0,
    category_scores_json TEXT NOT NULL DEFAULT '{}',
    strengths_json TEXT NOT NULL DEFAULT '[]',
    improvements_json TEXT NOT NULL DEFAULT '[]',
    weak_topics_json TEXT NOT NULL DEFAULT '[]',
    recommended_topics_json TEXT NOT NULL DEFAULT '[]',
    study_plan_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS preparation_plans (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    source_session_id TEXT DEFAULT NULL,
    focus_topics_json TEXT NOT NULL DEFAULT '[]',
    daily_tasks_json TEXT NOT NULL DEFAULT '[]',
    weekly_goals_json TEXT NOT NULL DEFAULT '[]',
    revision_checklist_json TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_interview_progress (
    user_id INTEGER PRIMARY KEY,
    total_completed INTEGER NOT NULL DEFAULT 0,
    total_practice_seconds INTEGER NOT NULL DEFAULT 0,
    streak_days INTEGER NOT NULL DEFAULT 0,
    last_practice_date TEXT DEFAULT NULL,
    badges_json TEXT NOT NULL DEFAULT '[]',
    company_progress_json TEXT NOT NULL DEFAULT '{}',
    skill_scores_json TEXT NOT NULL DEFAULT '{}',
    leaderboard_opt_in INTEGER NOT NULL DEFAULT 0,
    notif_prefs_json TEXT NOT NULL DEFAULT '{"reminders":true,"weeklySummary":true,"weakTopics":true}',
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS arena_notes (
    user_id INTEGER NOT NULL,
    problem_id TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, problem_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS custom_problems (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'Medium',
    topics_json TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL DEFAULT '',
    fn_name TEXT NOT NULL DEFAULT 'solve',
    params_str TEXT NOT NULL DEFAULT 'nums',
    test_cases_json TEXT NOT NULL DEFAULT '[]',
    starter_js TEXT NOT NULL DEFAULT '',
    starter_py TEXT NOT NULL DEFAULT '',
    problem_url TEXT DEFAULT '',
    platform TEXT DEFAULT 'LeetCode',
    revision_status TEXT DEFAULT 'Need Revision',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS custom_opportunities (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    kind TEXT NOT NULL DEFAULT 'hackathon',
    title TEXT NOT NULL,
    org TEXT NOT NULL DEFAULT '',
    mode TEXT NOT NULL DEFAULT 'Online',
    timeline TEXT NOT NULL DEFAULT 'Open',
    prize_or_comp TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    tags_json TEXT NOT NULL DEFAULT '[]',
    summary TEXT NOT NULL DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

function ensureSchemaMigrations() {
  const userCols = new Set(db.prepare("PRAGMA table_info(users)").all().map((c) => c.name));
  if (!userCols.has("auth_provider")) {
    db.exec("ALTER TABLE users ADD COLUMN auth_provider TEXT DEFAULT 'email'");
  }
  if (!userCols.has("avatar_url")) {
    db.exec("ALTER TABLE users ADD COLUMN avatar_url TEXT DEFAULT ''");
  }
  const reqCols = new Set(db.prepare("PRAGMA table_info(teamforge_requests)").all().map((c) => c.name));
  if (!reqCols.has("status")) {
    db.exec("ALTER TABLE teamforge_requests ADD COLUMN status TEXT DEFAULT 'pending'");
  }
  const cpCols = new Set(db.prepare("PRAGMA table_info(custom_problems)").all().map((c) => c.name));
  if (!cpCols.has("problem_url")) {
    db.exec("ALTER TABLE custom_problems ADD COLUMN problem_url TEXT DEFAULT ''");
  }
  if (!cpCols.has("platform")) {
    db.exec("ALTER TABLE custom_problems ADD COLUMN platform TEXT DEFAULT 'LeetCode'");
  }
  if (!cpCols.has("revision_status")) {
    db.exec("ALTER TABLE custom_problems ADD COLUMN revision_status TEXT DEFAULT 'Need Revision'");
  }
  // Remove legacy static dummy TeamForge seed rows if present (keep all user-created rows)
  db.exec(
    "DELETE FROM teamforge_listings WHERE creator_user_id IS NULL AND id IN ('tf-1', 'tf-2', 'tf-3', 'tf-4')"
  );
}

ensureSchemaMigrations();
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, origHash] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const origBuf = Buffer.from(origHash, "hex");
  return derived.length === origBuf.length && crypto.timingSafeEqual(derived, origBuf);
}

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function safeParseJson(str, fallback) {
  try {
    const val = JSON.parse(str);
    return val ?? fallback;
  } catch (_) {
    return fallback;
  }
}

const DEFAULT_PLATFORMS = [];

const DEFAULT_SETTINGS = {
  defaultLang: "javascript",
  fontSize: "13.5px",
  geminiApiKey: "",
  alertHack: true,
  alertTeam: true,
  publicProfile: true,
  teamforgeRecommendOptIn: false,
  teamforgeShowEmailOnRecommend: false,
  teamforgePreferredRoles: "",
  teamforgeRecommendTipSeen: false,
};

function seedInitialListings() {
  // Listings are user-generated dynamically via TeamForge; no fake dummy squads seeded.
}

async function seedUserDefaults(userId) {
  await db.prepare(
    `INSERT OR IGNORE INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
     VALUES (?, ?, 'team', ?, ?, 'Just now', 'profile', 1)`
  ).run(
    `n-${userId}-welcome`,
    userId,
    "Welcome to DevPrep!",
    "Personalize your profile, generate your SkillPath AI roadmap, or create your first coding problem or hackathon team."
  );
  await db.prepare(
    `INSERT OR IGNORE INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
     VALUES (?, ?, 'team', ?, ?, 'Just now', 'settings', 1)`
  ).run(
    `n-${userId}-tf-rec-tip`,
    userId,
    "Tip: Get Recommended for Hackathon Teams",
    "Opt in under Profile or Settings → Alerts & Privacy so hackathon leads can discover your skills and send you team invites."
  );
}

async function ensureDemoUser() {
  const email = "demo@devprep.dev";
  let row = await db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!row) {
    const info = await db
      .prepare(
        `INSERT INTO users (name, email, password_hash, college_sub, track, skills, bio, coding_platforms_json, settings_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        "Demo Developer",
        email,
        hashPassword("devprep-demo-123"),
        "Demo Account",
        "",
        "",
        "Try creating your own roadmaps, solving problems, joining contests, and forming teams.",
        JSON.stringify([]),
        JSON.stringify(DEFAULT_SETTINGS)
      );
    row = await db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
    await seedUserDefaults(row.id);
  }
  return row;
}

async function findOrCreateOAuthUser({ provider, name, email, githubUrl = "", avatarUrl = "" }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error("OAuth provider did not supply a verified email address.");
  }
  const cleanProvider = String(provider || "oauth").trim().toLowerCase();
  const cleanName = String(name || "").trim() || cleanEmail.split("@")[0] || "Developer";
  const cleanGithub = String(githubUrl || "").trim();
  const cleanAvatar = String(avatarUrl || "").trim();

  let row = await db.prepare("SELECT * FROM users WHERE email = ?").get(cleanEmail);
  if (!row) {
    const info = await db
      .prepare(
        `INSERT INTO users
          (name, email, password_hash, college_sub, track, skills, github, x_url, linkedin, portfolio, bio, auth_provider, avatar_url, coding_platforms_json, settings_json)
         VALUES (?, ?, ?, '', '', '', ?, '', '', '', '', ?, ?, ?, ?)`
      )
      .run(
        cleanName,
        cleanEmail,
        hashPassword(crypto.randomBytes(24).toString("hex")),
        cleanGithub,
        cleanProvider,
        cleanAvatar,
        JSON.stringify([]),
        JSON.stringify(DEFAULT_SETTINGS)
      );
    row = await db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
    await seedUserDefaults(row.id);
    return row;
  }

  const nextName = (!row.name || row.name === "Developer") && cleanName ? cleanName : row.name;
  const nextGithub =
    cleanGithub && (!row.github || row.github === "https://github.com") ? cleanGithub : row.github;
  const nextAvatar = cleanAvatar || row.avatar_url || "";

  await db.prepare(
    `UPDATE users
     SET name = ?, github = ?, avatar_url = ?, auth_provider = ?
     WHERE id = ?`
  ).run(nextName, nextGithub, nextAvatar, cleanProvider, row.id);

  return db.prepare("SELECT * FROM users WHERE id = ?").get(row.id);
}

if (!USE_POSTGRES) seedInitialListings();

const WEEKLY_ANCHOR_MS = Date.parse("2024-12-29T02:30:00Z"); // Weekly Contest 430 (Sundays 02:30 UTC)
const WEEKLY_ANCHOR_NUM = 430;
const BIWEEKLY_ANCHOR_MS = Date.parse("2024-12-21T14:30:00Z"); // Biweekly Contest 146 (Alt Saturdays 14:30 UTC)
const BIWEEKLY_ANCHOR_NUM = 146;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const BIWEEK_MS = 14 * 24 * 60 * 60 * 1000;

let lastScheduleSyncAt = 0;
const SCHEDULE_SYNC_TTL_MS = 10 * 60 * 1000;

async function ensureOfficialLeetCodeSchedule(nowMs = Date.now(), force = false) {
  if (!force && lastScheduleSyncAt && nowMs - lastScheduleSyncAt < SCHEDULE_SYNC_TTL_MS) {
    return;
  }
  const upsert = db.prepare(`
    INSERT INTO contests (id, name, platform, contest_type, start_time_ms, duration_minutes, official_url, source)
    VALUES (?, ?, 'LeetCode', ?, ?, 90, ?, 'Official Schedule')
    ON CONFLICT(id) DO UPDATE SET
      start_time_ms = excluded.start_time_ms,
      official_url = excluded.official_url
    WHERE contests.source = 'Official Schedule'
  `);

  const ops = [];
  const curWeeklyIdx = Math.floor((nowMs - WEEKLY_ANCHOR_MS) / WEEK_MS);
  for (let offset = -6; offset <= 4; offset++) {
    const idx = curWeeklyIdx + offset;
    const num = WEEKLY_ANCHOR_NUM + idx;
    if (num < 1) continue;
    const startMs = WEEKLY_ANCHOR_MS + idx * WEEK_MS;
    ops.push(
      upsert.run(
        `lc-weekly-${num}`,
        `Weekly Contest ${num}`,
        "Weekly",
        startMs,
        `https://leetcode.com/contest/weekly-contest-${num}/`
      )
    );
  }

  const curBiweeklyIdx = Math.floor((nowMs - BIWEEKLY_ANCHOR_MS) / BIWEEK_MS);
  for (let offset = -3; offset <= 3; offset++) {
    const idx = curBiweeklyIdx + offset;
    const num = BIWEEKLY_ANCHOR_NUM + idx;
    if (num < 1) continue;
    const startMs = BIWEEKLY_ANCHOR_MS + idx * BIWEEK_MS;
    ops.push(
      upsert.run(
        `lc-biweekly-${num}`,
        `Biweekly Contest ${num}`,
        "Biweekly",
        startMs,
        `https://leetcode.com/contest/biweekly-contest-${num}/`
      )
    );
  }

  await Promise.all(ops);
  lastScheduleSyncAt = nowMs;
}

function getContestStatus(row, nowMs = Date.now()) {
  const start = Number(row.start_time_ms);
  const end = start + Number(row.duration_minutes || 90) * 60 * 1000;
  if (nowMs < start) return "upcoming";
  if (nowMs >= start && nowMs <= end) return "live";
  return "past";
}

function serializeContest(row, trackingRow = null, hasResult = false, nowMs = Date.now()) {
  const status = getContestStatus(row, nowMs);
  const startMs = Number(row.start_time_ms);
  const durationMinutes = Number(row.duration_minutes || 90);
  const endMs = startMs + durationMinutes * 60 * 1000;
  return {
    id: row.id,
    name: row.name,
    platform: row.platform || "LeetCode",
    contestType: row.contest_type || "Weekly",
    startTimeMs: startMs,
    endTimeMs: endMs,
    durationMinutes,
    officialUrl: row.official_url,
    source: row.source || "Official Schedule",
    status,
    userTracking: trackingRow
      ? {
          joinedAt: trackingRow.joined_at,
          joinClicked: Boolean(trackingRow.join_clicked),
          participationStatus: trackingRow.participation_status,
          proofUrl: trackingRow.proof_url || "",
          hasResult,
        }
      : null,
  };
}

async function syncContestNotificationsForUser(userId, nowMs = Date.now(), prefetched = null) {
  if (!userId) return;
  const [rows, trackRows, resultRows] = prefetched
    ? prefetched
    : await Promise.all([
        db.prepare("SELECT * FROM contests ORDER BY start_time_ms ASC").all(),
        db.prepare("SELECT * FROM user_contest_tracking WHERE user_id = ?").all(userId),
        db.prepare("SELECT contest_id, contest_name FROM user_contest_results WHERE user_id = ?").all(userId),
      ]);
  const trackMap = new Map(trackRows.map((t) => [t.contest_id, t]));
  const resIds = new Set(resultRows.map((r) => r.contest_id).filter(Boolean));
  const resNames = new Set(resultRows.map((r) => String(r.contest_name || "").toLowerCase()));

  const insertNotif = db.prepare(`
    INSERT OR IGNORE INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
    VALUES (?, ?, 'contest', ?, ?, ?, 'arena-contests', 1)
  `);
  const notifOps = [];

  const nextUpcoming = rows.find((r) => getContestStatus(r, nowMs) === "upcoming");
  if (nextUpcoming && nextUpcoming.start_time_ms - nowMs <= 72 * 3600 * 1000) {
    const hrs = Math.max(1, Math.round((nextUpcoming.start_time_ms - nowMs) / 3600000));
    notifOps.push(
      insertNotif.run(
        `c-up-${userId}-${nextUpcoming.id}`,
        userId,
        `Upcoming Contest Reminder: ${nextUpcoming.name}`,
        `Starts in ~${hrs}h on LeetCode (${nextUpcoming.duration_minutes} mins). View details or register on Coding Arena -> Contests.`,
        "Contest Alert"
      )
    );
  }

  for (const [cid, tr] of trackMap.entries()) {
    const c = rows.find((r) => r.id === cid);
    if (!c) continue;
    const st = getContestStatus(c, nowMs);
    if (st === "live" || (st === "upcoming" && c.start_time_ms - nowMs <= 2 * 3600 * 1000)) {
      notifOps.push(
        insertNotif.run(
          `c-soon-${userId}-${c.id}`,
          userId,
          `Contest Starting Soon: ${c.name}`,
          st === "live"
            ? `${c.name} is LIVE right now on LeetCode! Click to open official contest link.`
            : `Your joined contest ${c.name} starts in under 2 hours.`,
          "Starting Soon"
        )
      );
    } else if (st === "past") {
      const submitted = resIds.has(c.id) || resNames.has(c.name.toLowerCase());
      if (!submitted && tr.join_clicked) {
        notifOps.push(
          insertNotif.run(
            `c-res-${userId}-${c.id}`,
            userId,
            `Contest Result Submission Reminder: ${c.name}`,
            `You joined ${c.name}. Submit your Rank, Score & Problems Solved to track your rating progress.`,
            "Submit Result"
          )
        );
      }
    }
  }
  if (notifOps.length) await Promise.all(notifOps);
}

async function getUserContestBundle(userId = null, nowMs = Date.now()) {
  await ensureOfficialLeetCodeSchedule(nowMs);

  let contestRows = [];
  let trackRows = [];
  let rawResults = [];
  let rawRatingHistory = [];

  if (userId) {
    [contestRows, trackRows, rawResults, rawRatingHistory] = await Promise.all([
      db.prepare("SELECT * FROM contests ORDER BY start_time_ms DESC").all(),
      db.prepare("SELECT * FROM user_contest_tracking WHERE user_id = ?").all(userId),
      db.prepare("SELECT * FROM user_contest_results WHERE user_id = ? ORDER BY contest_date DESC, id DESC").all(userId),
      db.prepare("SELECT * FROM contest_rating_history WHERE user_id = ? ORDER BY contest_date ASC, id ASC").all(userId),
    ]);
    const ascContests = [...contestRows].sort((a, b) => Number(a.start_time_ms) - Number(b.start_time_ms));
    await syncContestNotificationsForUser(userId, nowMs, [ascContests, trackRows, rawResults]);
  } else {
    contestRows = await db.prepare("SELECT * FROM contests ORDER BY start_time_ms DESC").all();
  }

  const trackMap = new Map(trackRows.map((t) => [t.contest_id, t]));
  const results = rawResults.map((r) => ({
    id: r.id,
    contestId: r.contest_id,
    contestName: r.contest_name,
    contestDate: r.contest_date,
    rank: r.rank_val,
    score: r.score_val,
    problemsSolved: r.problems_solved,
    leetcodeProfileUrl: r.leetcode_profile_url || "",
    verificationStatus: r.verification_status || "Self-Reported / Unverified",
    ratingAfter: r.rating_after,
    createdAt: r.created_at,
  }));

  const ratingHistory = rawRatingHistory.map((h) => ({
    id: h.id,
    resultId: h.result_id,
    contestName: h.contest_name,
    contestDate: h.contest_date,
    previousRating: h.previous_rating,
    newRating: h.new_rating,
    ratingChange: h.rating_change,
    verificationStatus: h.verification_status || "Self-Reported / Unverified",
  }));

  const resByContestId = new Set(results.map((r) => r.contestId).filter(Boolean));
  const resByName = new Set(results.map((r) => String(r.contestName || "").toLowerCase()));

  const contests = contestRows.map((row) =>
    serializeContest(
      row,
      trackMap.get(row.id) || null,
      resByContestId.has(row.id) || resByName.has(row.name.toLowerCase()),
      nowMs
    )
  );

  // Build honest performance summary ONLY from actual stored data
  const joinedContests = contests.filter((c) => c.userTracking && c.userTracking.joinClicked);
  const participatedCount = results.length;
  const completedCount = results.length;
  const rankValues = results.map((r) => r.rank).filter((v) => typeof v === "number" && v > 0);
  const bestRank = rankValues.length ? Math.min(...rankValues) : null;
  const totalSolved = results.reduce((acc, r) => acc + (Number(r.problemsSolved) || 0), 0);
  const ratingVals = ratingHistory.map((h) => h.newRating).filter((v) => typeof v === "number" && v > 0);
  const highestRating = ratingVals.length ? Math.max(...ratingVals) : null;
  const currentRating = ratingHistory.length ? ratingHistory[ratingHistory.length - 1].newRating : null;
  const previousRating = ratingHistory.length ? ratingHistory[ratingHistory.length - 1].previousRating : null;

  return {
    contests,
    myJoinedIds: joinedContests.map((c) => c.id),
    results,
    ratingHistory,
    performance: {
      totalJoined: joinedContests.length,
      totalParticipated: participatedCount,
      totalCompleted: completedCount,
      bestRank,
      totalProblemsSolved: results.length ? totalSolved : null,
      highestRating,
      currentRating,
      previousRating,
    },
  };
}

if (!USE_POSTGRES) ensureOfficialLeetCodeSchedule();

async function getUserPlaygroundBundle(userId) {
  if (!userId) return { programs: [], solvedChallengeIds: [] };
  const [progRows, solvedRows] = await Promise.all([
    db
      .prepare(
        `SELECT p.*, (SELECT COUNT(*) FROM playground_versions v WHERE v.program_id = p.id) AS version_count
         FROM playground_programs p
         WHERE p.user_id = ?
         ORDER BY p.updated_at DESC, p.rowid DESC`
      )
      .all(userId),
    db
      .prepare("SELECT challenge_id FROM playground_challenge_progress WHERE user_id = ?")
      .all(userId),
  ]);

  const programs = progRows.map((p) => ({
    id: p.id,
    title: p.title,
    language: p.language,
    files: safeParseJson(p.files_json, []),
    isSaved: Boolean(p.is_saved),
    versionCount: Number(p.version_count || 1),
    lastOpenedAt: p.last_opened_at,
    updatedAt: p.updated_at,
    createdAt: p.created_at,
  }));

  const solvedChallengeIds = solvedRows.map((r) => r.challenge_id);

  return { programs, solvedChallengeIds };
}

async function getUserActivityAnalytics(userId) {
  if (!userId) {
    return { streakDays: 0, weeklyCounts: [], totalActionsLast7Days: 0, interviewsCompleted: 0 };
  }
  const dateCounts = new Map();
  const bumpDate = (raw) => {
    if (!raw) return;
    const str = raw instanceof Date ? raw.toISOString() : String(raw).trim();
    if (!str) return;
    const dayKey = str.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return;
    dateCounts.set(dayKey, (dateCounts.get(dayKey) || 0) + 1);
  };

  const [subDates, pgDates, contestDates, ivDates, interviewsRow] = await Promise.all([
    db.prepare("SELECT created_at FROM arena_submissions WHERE user_id = ?").all(userId),
    db.prepare("SELECT updated_at FROM playground_programs WHERE user_id = ?").all(userId),
    db.prepare("SELECT created_at FROM user_contest_results WHERE user_id = ?").all(userId),
    db.prepare("SELECT started_at FROM interview_sessions WHERE user_id = ?").all(userId),
    db.prepare("SELECT COUNT(*) AS cnt FROM interview_sessions WHERE user_id = ? AND LOWER(status) = 'completed'").get(userId),
  ]);
  for (const r of subDates) bumpDate(r.created_at);
  for (const r of pgDates) bumpDate(r.updated_at);
  for (const r of contestDates) bumpDate(r.created_at);
  for (const r of ivDates) bumpDate(r.started_at);

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  const weeklyCounts = [];
  let totalActionsLast7Days = 0;

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset));
    const key = d.toISOString().slice(0, 10);
    const val = dateCounts.get(key) || 0;
    totalActionsLast7Days += val;
    weeklyCounts.push({ d: dayNames[d.getUTCDay()], date: key, val });
  }

  let streakDays = 0;
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const todayKey = todayUtc.toISOString().slice(0, 10);
  let startOffset = (dateCounts.get(todayKey) || 0) > 0 ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    if ((dateCounts.get(key) || 0) > 0) {
      streakDays += 1;
    } else {
      break;
    }
  }

  return {
    streakDays,
    weeklyCounts,
    totalActionsLast7Days,
    interviewsCompleted: Number(interviewsRow?.cnt || 0),
  };
}

function serializeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    sub: row.college_sub,
    track: row.track,
    skills: row.skills,
    github: row.github,
    xUrl: row.x_url,
    linkedin: row.linkedin,
    portfolio: row.portfolio,
    bio: row.bio,
    authProvider: row.auth_provider || "email",
    avatarUrl: row.avatar_url || "",
    codingPlatforms: safeParseJson(row.coding_platforms_json, DEFAULT_PLATFORMS),
    settings: { ...DEFAULT_SETTINGS, ...safeParseJson(row.settings_json, {}) },
  };
}

module.exports = {
  db,
  hashPassword,
  verifyPassword,
  generateToken,
  safeParseJson,
  DEFAULT_PLATFORMS,
  DEFAULT_SETTINGS,
  seedUserDefaults,
  ensureDemoUser,
  findOrCreateOAuthUser,
  serializeUser,
  ensureOfficialLeetCodeSchedule,
  getContestStatus,
  getUserContestBundle,
  getUserPlaygroundBundle,
  getUserActivityAnalytics,
};
