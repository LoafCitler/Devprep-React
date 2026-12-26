const http = require("http");
const crypto = require("crypto");
const dns = require("dns");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const zlib = require("zlib");
const {
  db,
  hashPassword,
  verifyPassword,
  generateToken,
  safeParseJson,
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
} = require("./db");
const {
  INTERVIEW_DSA_BANK,
  checkRateLimit,
  getOrInitProgress,
  getUserInterviewDashboard,
  generateInterviewQuestion,
  evaluateAndMaybeFollowUp,
  finalizeInterviewReport,
  getReportPayload,
  saveResumeUpload,
  deleteUserResume,
} = require("./interview-service");

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

function loadProblemsDataset() {
  try {
    const code = fs.readFileSync(path.join(__dirname, "arena-problems.js"), "utf8");
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { timeout: 1500 });
    return Array.isArray(sandbox.window.ARENA_PROBLEMS) ? sandbox.window.ARENA_PROBLEMS : [];
  } catch (err) {
    console.error("[DevPrep] Failed to load arena-problems.js:", err.message);
    return [];
  }
}

const SERVER_PROBLEMS = loadProblemsDataset();

async function getAuthUser(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  const sess = await db.prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);
  return sess ? { token, row: sess } : null;
}

async function createUserSession(userId) {
  const token = generateToken();
  await db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, userId);
  return token;
}

const TF_SKILL_ALIASES = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  node: "node.js",
  nodejs: "node.js",
  reactjs: "react",
  nextjs: "next.js",
  ml: "machine learning",
  ai: "artificial intelligence",
  "ai/ml": "machine learning",
  "ui/ux": "uiux",
  ux: "uiux",
  ui: "uiux",
  figma: "uiux",
  postgres: "postgresql",
  mongo: "mongodb",
  cpp: "c++",
  "c++": "c++",
  golang: "go",
  rn: "react native",
  tailwind: "tailwindcss",
};

function normalizeTfToken(raw) {
  const cleaned = String(raw || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!cleaned) return "";
  return TF_SKILL_ALIASES[cleaned] || cleaned;
}

function splitTfList(raw) {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x || "").trim()).filter(Boolean);
  }
  return String(raw || "")
    .split(/[,;|]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

async function computeTeamForgeRecommendations(listingRow, currentUserId) {
  const listingSkillsRaw = safeParseJson(listingRow.skills_json, []);
  const listingRolesRaw = safeParseJson(listingRow.needed_roles_json, []);
  const listingSkillsNorm = listingSkillsRaw.map((s) => ({ raw: s, norm: normalizeTfToken(s) })).filter((s) => s.norm);
  const listingRolesNorm = listingRolesRaw.map((r) => ({ raw: r, norm: normalizeTfToken(r) })).filter((r) => r.norm);
  const descWords = new Set(
    `${listingRow.hackathon || ""} ${listingRow.project || ""} ${listingRow.description || ""}`
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter((w) => w.length >= 3 && !new Set(["the", "and", "for", "with", "that", "this", "are", "you", "our", "team", "build", "building", "need", "needs", "looking", "want", "hackathon", "project", "app", "web", "dev"]).has(w))
  );

  // Exclude users already involved via accepted/pending requests on this listing
  const reqRows = await db.prepare("SELECT applicant_user_id, COALESCE(status, 'pending') AS status FROM teamforge_requests WHERE listing_id = ?")
    .all(listingRow.id);
  const blockedRequestUsers = new Set(
    reqRows.filter((r) => r.status === "accepted" || r.status === "pending").map((r) => r.applicant_user_id)
  );

  // Existing invites for this listing
  const inviteRows = await db.prepare("SELECT id, invitee_user_id, status, role_offered, message, created_at FROM teamforge_invites WHERE listing_id = ?")
    .all(listingRow.id);
  const inviteByUser = new Map();
  for (const inv of inviteRows) inviteByUser.set(inv.invitee_user_id, inv);

  const userRows = await db.prepare("SELECT * FROM users WHERE id != ?").all(currentUserId);
  const results = [];

  for (const u of userRows) {
    if (blockedRequestUsers.has(u.id)) continue;
    const settings = { ...DEFAULT_SETTINGS, ...safeParseJson(u.settings_json, {}) };
    if (!settings.teamforgeRecommendOptIn) continue;
    if (settings.publicProfile === false) continue;

    const uSkillsRaw = splitTfList(u.skills);
    const uSkillsNorm = uSkillsRaw.map((s) => ({ raw: s, norm: normalizeTfToken(s) })).filter((s) => s.norm);
    const uRolesRaw = splitTfList(settings.teamforgePreferredRoles);
    const uRolesNorm = uRolesRaw.map((r) => ({ raw: r, norm: normalizeTfToken(r) })).filter((r) => r.norm);
    const uText = `${u.skills || ""} ${u.track || ""} ${u.bio || ""} ${settings.teamforgePreferredRoles || ""}`.toLowerCase();

    const matchedSkills = [];
    const seenSkill = new Set();
    for (const ls of listingSkillsNorm) {
      const hit = uSkillsNorm.some(
        (us) => us.norm === ls.norm || (us.norm.length >= 3 && ls.norm.includes(us.norm)) || (ls.norm.length >= 3 && us.norm.includes(ls.norm))
      ) || (ls.norm.length >= 3 && uText.includes(ls.norm));
      if (hit && !seenSkill.has(ls.norm)) {
        seenSkill.add(ls.norm);
        matchedSkills.push(ls.raw);
      }
    }

    const matchedRoles = [];
    const seenRole = new Set();
    for (const lr of listingRolesNorm) {
      const roleKeywords = lr.norm
        .split(/[\s/&,-]+/)
        .filter((k) => k.length >= 2 && !new Set(["dev", "developer", "engineer", "lead", "designer"]).has(k));
      const directHit = uRolesNorm.some(
        (ur) => ur.norm === lr.norm || ur.norm.includes(lr.norm) || lr.norm.includes(ur.norm)
      );
      const kwHit = roleKeywords.some((kw) => {
        const nk = normalizeTfToken(kw);
        return uText.includes(kw) || (nk && nk !== kw && uText.includes(nk));
      });
      if ((directHit || kwHit) && !seenRole.has(lr.norm)) {
        seenRole.add(lr.norm);
        matchedRoles.push(lr.raw);
      }
    }

    let trackBioHits = 0;
    const uWords = new Set(
      `${u.track || ""} ${u.bio || ""}`
        .toLowerCase()
        .split(/[^a-z0-9+#.]+/)
        .filter((w) => w.length >= 3)
    );
    for (const w of uWords) {
      if (descWords.has(w)) trackBioHits += 1;
    }

    const rawScore =
      (listingSkillsNorm.length ? (matchedSkills.length / listingSkillsNorm.length) * 58 : 0) +
      (listingRolesNorm.length ? (matchedRoles.length / listingRolesNorm.length) * 32 : 0) +
      Math.min(10, trackBioHits * 3) +
      (matchedSkills.length === 0 && listingSkillsNorm.length === 0 && matchedRoles.length > 0 ? 35 : 0);

    const score = Math.min(99, Math.round(rawScore));
    if (score <= 0 || (matchedSkills.length === 0 && matchedRoles.length === 0 && trackBioHits < 2)) continue;

    const existingInvite = inviteByUser.get(u.id) || null;
    results.push({
      id: u.id,
      name: u.name,
      collegeSub: u.college_sub || "",
      track: u.track || "",
      skills: uSkillsRaw,
      preferredRoles: uRolesRaw,
      bio: u.bio || "",
      avatarUrl: u.avatar_url || "",
      email: settings.teamforgeShowEmailOnRecommend ? u.email : "",
      links: {
        github: u.github || "",
        xUrl: u.x_url || "",
        linkedin: u.linkedin || "",
        portfolio: u.portfolio || "",
      },
      matchScore: score,
      matchedSkills,
      matchedRoles,
      inviteStatus: existingInvite ? existingInvite.status : null,
      inviteId: existingInvite ? existingInvite.id : null,
    });
  }

  return results.sort((a, b) => b.matchScore - a.matchScore || b.matchedSkills.length - a.matchedSkills.length).slice(0, 20);
}

async function getUserTeamForgeInvites(userId) {
  const receivedRows = await db.prepare(
      `SELECT i.*, l.hackathon, l.project, l.mode, l.deadline, l.current_members, l.max_members, l.skills_json, l.description,
              u.name AS inviter_name, u.college_sub AS inviter_sub
       FROM teamforge_invites i
       JOIN teamforge_listings l ON l.id = i.listing_id
       JOIN users u ON u.id = i.inviter_user_id
       WHERE i.invitee_user_id = ?
       ORDER BY i.created_at DESC, i.id DESC`
    )
    .all(userId);

  const sentRows = await db.prepare(
      `SELECT i.*, l.hackathon, l.project, l.current_members, l.max_members,
              u.name AS invitee_name, u.college_sub AS invitee_sub, u.skills AS invitee_skills
       FROM teamforge_invites i
       JOIN teamforge_listings l ON l.id = i.listing_id
       JOIN users u ON u.id = i.invitee_user_id
       WHERE i.inviter_user_id = ?
       ORDER BY i.created_at DESC, i.id DESC`
    )
    .all(userId);

  return {
    received: receivedRows.map((r) => ({
      id: r.id,
      listingId: r.listing_id,
      hackathon: r.hackathon,
      project: r.project,
      mode: r.mode,
      deadline: r.deadline,
      currentMembers: r.current_members,
      maxMembers: r.max_members,
      skills: safeParseJson(r.skills_json, []),
      description: r.description,
      inviterName: r.inviter_name,
      inviterSub: r.inviter_sub || "",
      roleOffered: r.role_offered,
      message: r.message || "",
      contact: r.contact || "",
      status: r.status || "pending",
      createdAt: r.created_at,
    })),
    sent: sentRows.map((r) => ({
      id: r.id,
      listingId: r.listing_id,
      hackathon: r.hackathon,
      project: r.project,
      currentMembers: r.current_members,
      maxMembers: r.max_members,
      inviteeUserId: r.invitee_user_id,
      inviteeName: r.invitee_name,
      inviteeSub: r.invitee_sub || "",
      inviteeSkills: splitTfList(r.invitee_skills),
      roleOffered: r.role_offered,
      message: r.message || "",
      contact: r.contact || "",
      status: r.status || "pending",
      createdAt: r.created_at,
    })),
  };
}

async function serializeTeamListing(row, currentUserId) {
  const isMine = Boolean(currentUserId && row.creator_user_id === currentUserId);
  const requests = isMine
    ? (await db.prepare(
          `SELECT id, applicant_user_id, applicant_name, role_applied, note, COALESCE(status, 'pending') AS status, created_at
           FROM teamforge_requests WHERE listing_id = ? ORDER BY id DESC`
        )
        .all(row.id))
        .map((r) => ({
          id: r.id,
          applicantUserId: r.applicant_user_id,
          applicantName: r.applicant_name,
          roleApplied: r.role_applied,
          note: r.note,
          status: r.status || "pending",
          createdAt: r.created_at,
        }))
    : [];

  let members = [];
  let isMember = false;
  let myRole = isMine ? "Team Lead" : "";
  let myJoinedAt = isMine ? (row.created_at || null) : null;
  let leadSub = "";

  if (!isMine && currentUserId) {
    const reqMem = await db.prepare(
        `SELECT id, role_applied, created_at FROM teamforge_requests
         WHERE listing_id = ? AND applicant_user_id = ? AND COALESCE(status, 'pending') = 'accepted'`
      )
      .get(row.id, currentUserId);
    const invMem = await db.prepare(
        `SELECT id, role_offered, created_at FROM teamforge_invites
         WHERE listing_id = ? AND invitee_user_id = ? AND status = 'accepted'`
      )
      .get(row.id, currentUserId);
    isMember = Boolean(reqMem || invMem);
    if (invMem) {
      myRole = invMem.role_offered || "Team Member";
      myJoinedAt = invMem.created_at || null;
    } else if (reqMem) {
      myRole = reqMem.role_applied || "Team Member";
      myJoinedAt = reqMem.created_at || null;
    }
  }

  if (isMine || isMember) {
    if (row.creator_user_id) {
      const leadRow = await db.prepare("SELECT COALESCE(college_sub, '') AS college_sub FROM users WHERE id = ?")
        .get(row.creator_user_id);
      leadSub = leadRow?.college_sub || "";
    }
    const seenMemberIds = new Set();
    if (row.creator_user_id) seenMemberIds.add(row.creator_user_id);
    const accReqRows = await db.prepare(
        `SELECT r.applicant_user_id AS user_id, COALESCE(u.name, r.applicant_name) AS name,
                COALESCE(u.college_sub, '') AS college_sub, r.role_applied AS role, r.created_at
         FROM teamforge_requests r
         LEFT JOIN users u ON u.id = r.applicant_user_id
         WHERE r.listing_id = ? AND COALESCE(r.status, 'pending') = 'accepted'
         ORDER BY r.id DESC`
      )
      .all(row.id);
    for (const m of accReqRows) {
      if (m.user_id && !seenMemberIds.has(m.user_id)) {
        seenMemberIds.add(m.user_id);
        members.push({
          userId: m.user_id,
          name: m.name,
          collegeSub: m.college_sub || "",
          role: m.role,
          source: "request",
          joinedAt: m.created_at,
        });
      }
    }
    const accInvRows = await db.prepare(
        `SELECT i.invitee_user_id AS user_id, u.name AS name,
                COALESCE(u.college_sub, '') AS college_sub, i.role_offered AS role, i.created_at
         FROM teamforge_invites i
         JOIN users u ON u.id = i.invitee_user_id
         WHERE i.listing_id = ? AND i.status = 'accepted'
         ORDER BY i.id DESC`
      )
      .all(row.id);
    for (const m of accInvRows) {
      if (m.user_id && !seenMemberIds.has(m.user_id)) {
        seenMemberIds.add(m.user_id);
        members.push({
          userId: m.user_id,
          name: m.name,
          collegeSub: m.college_sub || "",
          role: m.role,
          source: "invite",
          joinedAt: m.created_at,
        });
      }
    }
  }

  return {
    id: row.id,
    hackathon: row.hackathon,
    project: row.project,
    lead: row.lead,
    leadSub,
    currentMembers: row.current_members,
    maxMembers: row.max_members,
    mode: row.mode,
    deadline: row.deadline,
    neededRoles: safeParseJson(row.needed_roles_json, []),
    skills: safeParseJson(row.skills_json, []),
    description: row.description,
    contact: row.contact || "",
    applicants: row.applicants || 0,
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || undefined,
    isMine,
    isMember,
    myRole,
    myJoinedAt,
    members,
    requests,
  };
}

async function buildBootstrapPayload(userRow) {
  const uid = userRow.id;
  const user = serializeUser(userRow);

  const [
    starRows,
    subRows,
    noteRows,
    customProbRows,
    customOppRows,
    oppRows,
    tfRows,
    appliedRows,
    contestsBundle,
    playgroundData,
    interviewDashboard,
    activityAnalytics,
    notifRows,
    spRow,
    teamInvites,
  ] = await Promise.all([
    db.prepare("SELECT problem_id FROM arena_stars WHERE user_id = ?").all(uid),
    db.prepare(
      `SELECT problem_id, language, verdict, accepted, runtime_ms, created_at
       FROM arena_submissions WHERE user_id = ? ORDER BY id DESC LIMIT 200`
    ).all(uid),
    db.prepare("SELECT problem_id, note FROM arena_notes WHERE user_id = ?").all(uid),
    db.prepare("SELECT * FROM custom_problems WHERE user_id = ? ORDER BY created_at DESC, rowid DESC").all(uid),
    db.prepare("SELECT * FROM custom_opportunities ORDER BY created_at DESC, rowid DESC").all(),
    db.prepare("SELECT opp_key FROM saved_opportunities WHERE user_id = ?").all(uid),
    db.prepare("SELECT * FROM teamforge_listings ORDER BY created_at DESC, rowid DESC").all(),
    db.prepare(
      `SELECT listing_id FROM teamforge_requests
       WHERE applicant_user_id = ? AND COALESCE(status, 'pending') IN ('pending', 'accepted')`
    ).all(uid),
    getUserContestBundle(uid),
    getUserPlaygroundBundle(uid),
    getUserInterviewDashboard(uid),
    getUserActivityAnalytics(uid),
    db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 30").all(uid),
    db.prepare("SELECT * FROM skillpath_roadmaps WHERE user_id = ?").get(uid),
    getUserTeamForgeInvites(uid),
  ]);

  const stars = {};
  for (const r of starRows) stars[r.problem_id] = true;

  const submissions = {};
  const solvedIds = [];
  const solvedSet = new Set();
  for (const s of subRows) {
    if (!submissions[s.problem_id]) submissions[s.problem_id] = [];
    submissions[s.problem_id].push({
      verdict: s.verdict,
      accepted: Boolean(s.accepted),
      lang: s.language,
      runtime: s.runtime_ms,
      time: String(s.created_at || "").slice(11, 16) || "Saved",
    });
    if (s.accepted && !solvedSet.has(String(s.problem_id))) {
      solvedSet.add(String(s.problem_id));
      solvedIds.push(s.problem_id);
    }
  }

  const arenaNotes = {};
  for (const r of noteRows) arenaNotes[String(r.problem_id)] = r.note;

  const trackedQuestions = customProbRows.map((p) => ({
    id: p.id,
    title: p.title,
    platform: p.platform || "LeetCode",
    difficulty: p.difficulty || "Medium",
    topics: safeParseJson(p.topics_json, ["DSA"]),
    problemUrl: p.problem_url || "",
    description: p.description || "",
    revisionStatus: p.revision_status || "Need Revision",
    createdAt: p.created_at,
  }));

  const customOpportunities = customOppRows.map((o) => ({
    id: o.id,
    kind: o.kind,
    title: o.title,
    organizer: o.org,
    company: o.org,
    status: "Open",
    mode: o.mode,
    location: o.mode,
    timeline: o.timeline,
    prize: o.prize_or_comp,
    compensation: o.prize_or_comp,
    teamSize: "Open",
    experience: "All Levels",
    type: o.kind === "job" ? "Opportunity" : "Hackathon",
    eligibility: "Open",
    linkLabel: "Open Link",
    url: o.url || "#",
    tags: safeParseJson(o.tags_json, []),
    summary: o.summary,
    highlights: o.summary ? [o.summary] : ["User-posted opportunity"],
    isCustom: true,
    isMine: o.user_id === uid,
  }));

  const savedOpps = {};
  for (const r of oppRows) savedOpps[r.opp_key] = true;

  const teamforge = await Promise.all(tfRows.map((r) => serializeTeamListing(r, uid)));

  const appliedMap = {};
  for (const r of appliedRows) appliedMap[r.listing_id] = true;

  const notifications = notifRows.map((n) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    desc: n.desc,
    time: n.time_label,
    nav: n.nav,
    unread: Boolean(n.unread),
  }));

  const skillpath = spRow
    ? {
        hasGenerated: Boolean(spRow.has_generated),
        title: spRow.title || "",
        level: spRow.level || "Beginner",
        timeline: spRow.timeline || "4 Weeks",
        modules: safeParseJson(spRow.modules_json, []),
      }
    : null;

  return {
    user,
    arena: { stars, submissions, solvedIds, notes: arenaNotes, customProblems: [] },
    trackedQuestions,
    customOpportunities,
    savedOpps,
    teamforge,
    appliedMap,
    teamInvites,
    contestsBundle,
    playgroundData,
    interviewDashboard,
    activityAnalytics,
    notifications,
    skillpath,
  };
}

async function judgeProblemInSandbox(prob, lang, code) {
  const t0 = Date.now();
  const cleaned = String(code || "").trim();
  if (!Array.isArray(prob.testCases) || prob.testCases.length === 0) {
    return {
      compileErr:
        "This custom link problem has no JSON auto-test cases. Practice in the editor, open the Question Link, or click 'Mark as Solved ✓'.",
      results: [],
      runtimeMs: 10,
    };
  }
  if (lang === "javascript") {
    try {
      const results = prob.testCases.map((tc, i) => {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args));
        const script = `${cleaned}\nif (typeof ${prob.fnName} !== "function") { throw new Error('Function "${prob.fnName}" not found. Keep starter function name.'); }\n${prob.fnName}(...__args);`;
        const out = vm.runInNewContext(script, { __args: clonedArgs }, { timeout: 600 });
        const passed = JSON.stringify(out) === JSON.stringify(tc.expected);
        return { idx: i + 1, label: tc.label, expected: tc.expected, actual: out, passed };
      });
      return { compileErr: null, results, runtimeMs: Math.max(12, Date.now() - t0 + 18) };
    } catch (err) {
      return { compileErr: err.message || "Runtime Error", results: [], runtimeMs: Math.max(12, Date.now() - t0) };
    }
  }

  if (lang === "python") {
    const casesJson = JSON.stringify(prob.testCases || []);
    const harness = `${cleaned}

import json as _dp_json
from typing import *
_dp_cases = _dp_json.loads(${JSON.stringify(casesJson)})
_dp_out = []
try:
    _dp_inst = Solution() if "Solution" in globals() else None
    _dp_fn = getattr(_dp_inst, ${JSON.stringify(prob.fnName)}) if _dp_inst is not None else globals().get(${JSON.stringify(prob.fnName)})
    if not callable(_dp_fn):
        raise RuntimeError("Method '${prob.fnName}' not found on class Solution.")
    for _i, _c in enumerate(_dp_cases):
        _res = _dp_fn(*_c["args"])
        _ok = (_res == _c["expected"])
        _dp_out.append({"idx": _i + 1, "label": _c["label"], "expected": _c["expected"], "actual": _res, "passed": bool(_ok)})
    print("__DEVPREP_RESULTS__" + _dp_json.dumps(_dp_out))
except Exception as _e:
    print("__DEVPREP_ERR__" + str(_e))
`;
    try {
      const execOut = await executeInIsolatedSandbox("python", harness, "");
      if (execOut.compileError || execOut.runtimeError) {
        return {
          compileErr: execOut.compileError || execOut.runtimeError,
          results: [],
          runtimeMs: Math.max(25, Date.now() - t0),
        };
      }
      const stdout = String(execOut.stdout || "");
      const errLine = stdout.split(/\r?\n/).find((l) => l.startsWith("__DEVPREP_ERR__"));
      if (errLine) {
        return {
          compileErr: errLine.slice("__DEVPREP_ERR__".length).trim(),
          results: [],
          runtimeMs: Math.max(25, Date.now() - t0),
        };
      }
      const resLine = stdout.split(/\r?\n/).find((l) => l.startsWith("__DEVPREP_RESULTS__"));
      if (!resLine) {
        return {
          compileErr: stdout.trim() || "Python sandbox did not return structured test results.",
          results: [],
          runtimeMs: Math.max(25, Date.now() - t0),
        };
      }
      const results = JSON.parse(resLine.slice("__DEVPREP_RESULTS__".length));
      return {
        compileErr: null,
        results,
        runtimeMs: Math.max(25, Number(execOut.executionTimeMs || Date.now() - t0)),
      };
    } catch (err) {
      return {
        compileErr: err.message || "Python sandbox execution unavailable right now.",
        results: [],
        runtimeMs: Math.max(25, Date.now() - t0),
      };
    }
  }

  return {
    compileErr:
      "Auto-grading in Practice Problems runs live in JavaScript & Python. Switch to JS or Python to grade test cases, or open Coding Playground to compile C++ / Java.",
    results: [],
    runtimeMs: Math.max(10, Date.now() - t0),
  };
}

const PORT = process.env.PORT || 4173;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

// In-memory conversation history per sessionId (last 15 turns)
const sessionMemory = new Map();

const DEVPREP_SYSTEM_PROMPT = `You are DevPrep AI, a fast, helpful mentor for student developers.
Help students with programming, DSA, career guidance, placements, debugging, quizzes, projects and learning roadmaps.
Reply concisely (under 100 words for normal chat) in English or Hinglish matching the user's language.
Ask about skill level, timeline and goal if needed before generating a full roadmap.
Input JSON has chatInput, sessionId, section, userName, context.
For "mentor": short conversational guidance + quickReplies (roadmap: null).
For "skillpath": generate/update roadmap ONLY when user wants to learn a skill or edit a roadmap; preserve done modules. For greetings/comparisons/concept questions set roadmap: null.
Always return valid JSON only (no markdown fences):
{
  "reply": "string",
  "quickReplies": ["string"],
  "roadmap": null or { "title": "string", "level": "string", "timeline": "string", "modules": [{ "title": "string", "detail": "string", "done": false }] }
}`;

function loadEnvValue(key) {
  if (process.env[key] && process.env[key].trim()) return process.env[key].trim();
  const envPath = path.join(ROOT, ".env");
  try {
    if (!fs.existsSync(envPath)) return "";
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (k === key && v && !v.includes("PASTE_YOUR")) return v;
    }
  } catch (_) {}
  return "";
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

async function httpFetchJson(urlString, options = {}, timeoutMs = 35000) {
  const res = await fetch(urlString, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = await res.text();
  return { status: res.status, data };
}

const discoveredModelCache = new Map();

async function getCandidateModels(apiKey) {
  const cached = discoveredModelCache.get(apiKey);
  if (cached && cached.length) return cached;

  const fallback = [
    "gemini-3.5-flash",
    "gemini-3.5-flash-preview",
    "gemini-3-flash-preview",
    "gemini-3-flash",
  ];

  try {
    const resp = await httpFetchJson(
      "https://generativelanguage.googleapis.com/v1beta/models",
      { method: "GET", headers: { "x-goog-api-key": apiKey } },
      12000
    );
    if (resp.status >= 200 && resp.status < 300) {
      const json = JSON.parse(resp.data);
      const list = Array.isArray(json.models) ? json.models : [];
      const usable = list
        .filter((m) => {
          const name = String(m.name || "").toLowerCase();
          const methods = m.supportedGenerationMethods || [];
          return (
            methods.includes("generateContent") &&
            name.includes("gemini") &&
            name.includes("flash") &&
            !/image|tts|audio|embedding|aqa|vision|robotics|computer-use|live|thinking/i.test(name)
          );
        })
        .map((m) => String(m.name).replace(/^models\//, ""));

      usable.sort((a, b) => {
        const score = (n) => {
          let s = 0;
          if (n.includes("lite")) s += 25;
          if (n.includes("3.5")) s += 60;
          else if (n.includes("3.0") || n.includes("gemini-3")) s += 45;
          else if (n.includes("2.5")) s += 20;
          return s;
        };
        return score(b) - score(a);
      });

      console.log("[DevPrep AI] Discovered Flash models:", usable.slice(0, 5));
      const merged = Array.from(new Set([...usable, ...fallback])).slice(0, 4);
      if (merged.length) return merged;
    } else {
      console.log("[DevPrep AI] Model list HTTP:", resp.status);
    }
  } catch (e) {
    console.log("[DevPrep AI] Model list error:", e.message);
  }

  return fallback;
}

function cleanJsonString(str) {
  return String(str || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callGeminiDirect(apiKey, bodyObj) {
  const sid = bodyObj.sessionId || "default";
  const history = sessionMemory.get(sid) || [];
  const userMessageText = JSON.stringify(bodyObj);

  const contents = [
    ...history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    { role: "user", parts: [{ text: userMessageText }] },
  ];

  const payload = {
    systemInstruction: { parts: [{ text: DEVPREP_SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.6,
      maxOutputTokens: 750,
    },
  };

  const models = await getCandidateModels(apiKey);
  let lastErr = null;

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const t0 = Date.now();
    try {
      const resp = await httpFetchJson(
        endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(payload),
        },
        35000
      );
      console.log(`[DevPrep AI] ${model} -> HTTP ${resp.status} (${Date.now() - t0}ms)`);
      if (resp.status >= 200 && resp.status < 300) {
        discoveredModelCache.set(apiKey, [model, ...models.filter((m) => m !== model)]);
        const apiJson = JSON.parse(resp.data);
        const rawText = apiJson?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = JSON.parse(cleanJsonString(rawText));

        const nextHist = [
          ...history,
          { role: "user", text: userMessageText },
          { role: "model", text: JSON.stringify(parsed) },
        ].slice(-12);
        sessionMemory.set(sid, nextHist);

        return parsed;
      }
      lastErr = new Error(`[${model}] HTTP ${resp.status}: ${resp.data.slice(0, 160)}`);
    } catch (err) {
      lastErr = new Error(`[${model}] ${err.name === "TimeoutError" ? "Timed out (35s)" : err.message}`);
    }
  }

  throw lastErr || new Error("Gemini API call failed");
}

const OPP_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let oppLiveCache = { updatedAt: 0, hackathons: [], jobs: [], sources: [] };

function stripHtmlTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&amp;|&quot;|&#39;|&lt;|&gt;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function clipText(txt, maxLen = 155) {
  const clean = stripHtmlTags(txt);
  return clean.length > maxLen ? `${clean.slice(0, maxLen).trim()}...` : clean;
}

async function fetchLiveJobsAndHackathons(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && oppLiveCache.updatedAt && now - oppLiveCache.updatedAt < OPP_CACHE_TTL_MS) {
    return oppLiveCache;
  }

  const jobs = [];
  const hackathons = [];
  const sources = [];

  const tasks = [
    // 1. Remotive Remote Software Dev Jobs (up to 25)
    httpFetchJson(
      "https://remotive.com/api/remote-jobs?category=software-dev&limit=25",
      { method: "GET", headers: { "User-Agent": "DevPrep-Platform/1.0" } },
      9000
    ).then((r) => {
      if (r.status < 200 || r.status >= 300) return;
      const json = JSON.parse(r.data);
      const list = Array.isArray(json.jobs) ? json.jobs.slice(0, 25) : [];
      let added = 0;
      for (const j of list) {
        if (!j.title || !j.url) continue;
        jobs.push({
          id: `live-remotive-${j.id || added}`,
          title: j.title,
          company: `${j.company_name || "Remote Team"} • Live`,
          type: /intern/i.test(j.title) ? "Internship" : "Full-Time",
          location: j.candidate_required_location || "Remote / Worldwide",
          compensation: j.salary || "Competitive Remote Pay",
          status: "Live Feed",
          category: "Remote",
          experience: j.job_type ? j.job_type.replace(/_/g, " ") : "Remote Developer",
          tags: Array.isArray(j.tags) && j.tags.length ? j.tags.slice(0, 4) : ["Remote", "Software Dev"],
          summary: clipText(j.description) || `Live remote opening at ${j.company_name || "tech company"} via Remotive.`,
          highlights: [
            `Published: ${(j.publication_date || "Recently").slice(0, 10)}`,
            "Direct live listing synced from Remotive public feed",
          ],
          linkLabel: "Apply via Remotive",
          url: j.url,
          isLive: true,
        });
        added++;
      }
      if (added) sources.push("Remotive");
    }),

    // 2. Arbeitnow Public Tech Jobs API (up to 25)
    httpFetchJson(
      "https://www.arbeitnow.com/api/job-board-api",
      { method: "GET", headers: { "User-Agent": "DevPrep-Platform/1.0" } },
      9000
    ).then((r) => {
      if (r.status < 200 || r.status >= 300) return;
      const json = JSON.parse(r.data);
      const list = Array.isArray(json.data) ? json.data.slice(0, 25) : [];
      let added = 0;
      for (const j of list) {
        if (!j.title || !j.url) continue;
        const isIntern = /intern|working student|fresher|junior/i.test(j.title);
        jobs.push({
          id: `live-arbeit-${j.slug || added}`,
          title: j.title,
          company: `${j.company_name || "Tech Company"} • Live`,
          type: isIntern ? "Internship" : "Full-Time",
          location: j.remote ? `${j.location || "Global"} (Remote)` : j.location || "Hybrid",
          compensation: "Competitive Market Pay",
          status: "Live Feed",
          category: j.remote ? "Remote" : "Full-Time",
          experience: Array.isArray(j.job_types) && j.job_types.length ? j.job_types.join(", ") : "Early-Mid Career",
          tags: Array.isArray(j.tags) && j.tags.length ? j.tags.slice(0, 4) : ["Engineering", "Tech"],
          summary: clipText(j.description) || `Active engineering opening at ${j.company_name || "partner company"}.`,
          highlights: [
            j.remote ? "Remote-friendly position" : `Location: ${j.location || "On-site / Hybrid"}`,
            "Synced live from Arbeitnow ATS board",
          ],
          linkLabel: "Apply Now",
          url: j.url,
          isLive: true,
        });
        added++;
      }
      if (added) sources.push("Arbeitnow");
    }),

    // 3. Jobicy Live Remote Tech Jobs API (up to 20)
    httpFetchJson(
      "https://jobicy.com/api/v2/remote-jobs?count=20&tag=dev",
      { method: "GET", headers: { "User-Agent": "DevPrep-Platform/1.0" } },
      9000
    ).then((r) => {
      if (r.status < 200 || r.status >= 300) return;
      const json = JSON.parse(r.data);
      const list = Array.isArray(json.jobs) ? json.jobs.slice(0, 20) : [];
      let added = 0;
      for (const j of list) {
        if (!j.jobTitle || !j.url) continue;
        jobs.push({
          id: `live-jobicy-${j.id || added}`,
          title: j.jobTitle,
          company: `${j.companyName || "Tech Team"} • Live`,
          type: /intern/i.test(j.jobTitle) ? "Internship" : "Full-Time",
          location: j.jobGeo || "Anywhere / Remote",
          compensation: j.annualSalaryMin ? `$${j.annualSalaryMin} – $${j.annualSalaryMax || j.annualSalaryMin}` : "Competitive",
          status: "Live Feed",
          category: "Remote",
          experience: j.jobLevel || "All Levels",
          tags: [j.jobIndustry?.[0] || "Software", j.jobType?.[0] || "Remote"].filter(Boolean),
          summary: clipText(j.jobExcerpt || j.jobDescription) || `Live developer opportunity at ${j.companyName}.`,
          highlights: [
            `Published: ${(j.pubDate || "This week").slice(0, 16)}`,
            "Synced live from Jobicy remote feed",
          ],
          linkLabel: "Apply on Jobicy",
          url: j.url,
          isLive: true,
        });
        added++;
      }
      if (added) sources.push("Jobicy");
    }),

    // 4. Unstop Open Internships (India)
    httpFetchJson(
      "https://unstop.com/api/public/opportunity/search-result?opportunity=internships&oppstatus=open&page=1",
      {
        method: "GET",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          Accept: "application/json",
        },
      },
      9000
    ).then((r) => {
      if (r.status < 200 || r.status >= 300) return;
      const json = JSON.parse(r.data);
      const list = Array.isArray(json?.data?.data) ? json.data.data.slice(0, 15) : [];
      let added = 0;
      for (const item of list) {
        if (!item.title) continue;
        const pubUrl = item.public_url
          ? item.public_url.startsWith("http")
            ? item.public_url
            : `https://unstop.com/${item.public_url.replace(/^\/+/, "")}`
          : "https://unstop.com/internships";
        const orgName = item.organisation?.name || "Unstop";
        jobs.push({
          id: `live-unstop-int-${item.id || added}`,
          title: item.title,
          company: `${orgName} • Unstop Live`,
          type: "Internship",
          location: item.region ? String(item.region).toUpperCase() : "India / Remote",
          compensation: "Stipend + Certificate",
          status: "Live Feed",
          category: "India",
          experience: "Students & Freshers",
          tags: ["Internship", "India", "Unstop"],
          summary: `Live open internship hosted by ${orgName} on Unstop.`,
          highlights: [
            item.end_date ? `Last Date: ${String(item.end_date).slice(0, 10)}` : "Applications open now",
            "Synced live from Unstop public internships feed",
          ],
          linkLabel: "Apply on Unstop",
          url: pubUrl,
          isLive: true,
        });
        added++;
      }
      if (added && !sources.includes("Unstop")) sources.push("Unstop");
    }),

    // 5. Unstop Open Hackathons (Pages 1 & 2 -> up to 30 live hackathons)
    ...[1, 2].map((pg) =>
      httpFetchJson(
        `https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&oppstatus=open&page=${pg}`,
        {
          method: "GET",
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            Accept: "application/json",
          },
        },
        9000
      ).then((r) => {
        if (r.status < 200 || r.status >= 300) return;
        const json = JSON.parse(r.data);
        const list = Array.isArray(json?.data?.data) ? json.data.data : [];
        let added = 0;
        for (const h of list) {
          if (!h.title) continue;
          const pubUrl = h.public_url
            ? h.public_url.startsWith("http")
              ? h.public_url
              : `https://unstop.com/${h.public_url.replace(/^\/+/, "")}`
            : "https://unstop.com/hackathons";
          const orgName = h.organisation?.name || "Unstop";
          const prizeText = h.prizes?.[0]?.cash ? `₹${h.prizes[0].cash}+` : "Prizes + Certificates";
          hackathons.push({
            id: `live-unstop-${h.id || `${pg}-${added}`}`,
            title: h.title,
            organizer: `${orgName} • Unstop Live`,
            status: "Live Now",
            mode: h.region ? String(h.region).toUpperCase() : "Online",
            category: "India",
            timeline: h.end_date ? `Ends ${String(h.end_date).slice(0, 10)}` : "Open Now",
            prize: prizeText,
            teamSize: h.team_size || "1 – 4 Members",
            eligibility: "Students & Developers",
            tags: Array.isArray(h.filters) && h.filters.length
              ? h.filters.slice(0, 4).map((f) => f.name || f).filter(Boolean)
              : ["Hackathon", "India", "Unstop"],
            summary: `Live open hackathon hosted by ${orgName} on Unstop. Register with your squad before deadline!`,
            highlights: [
              `Registrations active (${h.registerCount ? `${h.registerCount}+ registered` : "Open now"})`,
              "Synced live from Unstop public opportunities feed",
            ],
            linkLabel: "Register on Unstop",
            url: pubUrl,
            isLive: true,
          });
          added++;
        }
        if (added && !sources.includes("Unstop")) sources.push("Unstop");
      })
    ),
  ];

  await Promise.allSettled(tasks);

  oppLiveCache = {
    updatedAt: now,
    hackathons,
    jobs,
    sources,
  };
  console.log(`[DevPrep Opp Sync] Synced ${hackathons.length} live hackathons, ${jobs.length} live jobs (${sources.join(", ") || "curated fallback"})`);
  return oppLiveCache;
}

let contestSyncState = {
  lastSyncAt: 0,
  sourceMode: "Official Schedule",
  clistConfigured: false,
  lastError: "",
};

async function syncAuthorizedLeetCodeContests(force = false) {
  const now = Date.now();
  await ensureOfficialLeetCodeSchedule(now);

  const clistUser = loadEnvValue("CLIST_USERNAME");
  const clistKey = loadEnvValue("CLIST_API_KEY");
  contestSyncState.clistConfigured = Boolean(clistUser && clistKey);

  if (!clistUser || !clistKey) {
    contestSyncState.sourceMode = "Official Schedule";
    contestSyncState.lastSyncAt = contestSyncState.lastSyncAt || now;
    return contestSyncState;
  }

  if (!force && contestSyncState.lastSyncAt && now - contestSyncState.lastSyncAt < 4 * 60 * 60 * 1000) {
    return contestSyncState;
  }

  try {
    const resp = await httpFetchJson(
      "https://clist.by/api/v4/json/contest/?resource=leetcode.com&order_by=-start&limit=35",
      {
        method: "GET",
        headers: {
          Authorization: `ApiKey ${clistUser}:${clistKey}`,
          "User-Agent": "DevPrep-Platform/2.0",
          Accept: "application/json",
        },
      },
      12000
    );
    if (resp.status >= 200 && resp.status < 300) {
      const json = JSON.parse(resp.data);
      const list = Array.isArray(json.objects) ? json.objects : [];
      const stmt = db.prepare(`
        INSERT INTO contests (id, name, platform, contest_type, start_time_ms, duration_minutes, official_url, source)
        VALUES (?, ?, 'LeetCode', ?, ?, ?, ?, 'CLIST Authorized API')
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          start_time_ms = excluded.start_time_ms,
          duration_minutes = excluded.duration_minutes,
          official_url = excluded.official_url,
          source = 'CLIST Authorized API'
      `);
      let synced = 0;
      for (const c of list) {
        if (!c.event || !c.start) continue;
        const startStr = String(c.start).endsWith("Z") ? c.start : `${c.start}Z`;
        const startMs = Date.parse(startStr);
        if (!Number.isFinite(startMs)) continue;
        const durMins = Math.max(15, Math.round(Number(c.duration || 5400) / 60));
        const type = /biweekly/i.test(c.event) ? "Biweekly" : /weekly/i.test(c.event) ? "Weekly" : "Special";
        const slugMatch = String(c.href || "").match(/(weekly-contest-\d+|biweekly-contest-\d+)/i);
        const cid = slugMatch ? `lc-${slugMatch[1].replace("contest-", "")}` : `clist-${c.id}`;
        await stmt.run(cid, String(c.event), type, startMs, durMins, String(c.href || "https://leetcode.com/contest/"));
        synced++;
      }
      contestSyncState = {
        lastSyncAt: now,
        sourceMode: synced > 0 ? "CLIST Authorized API" : "Official Schedule",
        clistConfigured: true,
        lastError: "",
      };
    } else {
      contestSyncState.lastError = `CLIST API HTTP ${resp.status}`;
    }
  } catch (err) {
    contestSyncState.lastError = err.message || "CLIST sync error";
  }

  return contestSyncState;
}

if (!process.env.VERCEL) {
  const contestRefreshTimer = setInterval(() => {
    syncAuthorizedLeetCodeContests(true).catch(() => {});
  }, 4 * 60 * 60 * 1000);
  if (typeof contestRefreshTimer.unref === "function") contestRefreshTimer.unref();
}

// ==================== ISOLATED CODE EXECUTION ENGINE (JUDGE0 / WANDBOX) ====================
const JUDGE0_LANG_IDS = {
  c: 103,          // C (GCC 14.1.0)
  cpp: 105,        // C++ (GCC 14.1.0)
  java: 91,        // Java (JDK 17.0.6)
  python: 109,     // Python (3.13.2)
  javascript: 102, // JavaScript (Node.js 22.08.0)
};

const WANDBOX_COMPILERS = {
  c: "gcc-13.2.0-c",
  cpp: "gcc-13.2.0",
  java: "openjdk-jdk-22+36",
  python: "cpython-3.15.2",
  javascript: "nodejs-20.17.0",
};

async function executeViaJudge0(judge0Url, apiKey, apiHost, language, code, stdin) {
  const baseUrl = String(judge0Url).replace(/\/+$/, "");
  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers["X-RapidAPI-Key"] = apiKey;
  if (apiHost) headers["X-RapidAPI-Host"] = apiHost;
  else if (apiKey && baseUrl.includes("rapidapi.com")) {
    headers["X-RapidAPI-Host"] = new URL(baseUrl).host;
  }

  const payload = {
    source_code: Buffer.from(code, "utf8").toString("base64"),
    language_id: JUDGE0_LANG_IDS[language],
    stdin: Buffer.from(stdin || "", "utf8").toString("base64"),
    cpu_time_limit: 5,
    wall_time_limit: 10,
    memory_limit: 128000,
  };

  const resp = await httpFetchJson(
    `${baseUrl}/submissions?base64_encoded=true&wait=true`,
    { method: "POST", headers, body: JSON.stringify(payload) },
    25000
  );

  if (resp.status < 200 || resp.status >= 300) {
    throw new Error(`Judge0 returned HTTP ${resp.status}`);
  }

  const data = JSON.parse(resp.data);
  const decode = (b64) => (b64 ? Buffer.from(b64, "base64").toString("utf8") : "");
  const stdout = decode(data.stdout);
  const stderr = decode(data.stderr);
  const compileOutput = decode(data.compile_output);
  const statusId = Number(data.status?.id || 0);
  const statusDesc = data.status?.description || "Completed";

  let errorType = "";
  if (statusId === 6 || compileOutput) errorType = "Compilation Error";
  else if (statusId === 5) errorType = "Time Limit Exceeded";
  else if (statusId >= 7 || stderr) errorType = "Runtime Error";

  return {
    ok: statusId === 3 && !errorType,
    provider: "Judge0 Isolated Sandbox",
    status: statusDesc,
    errorType,
    stdout,
    compileError: compileOutput,
    runtimeError: stderr,
    executionTimeMs: data.time !== null && data.time !== undefined ? Math.round(Number(data.time) * 1000) : null,
    memoryKb: data.memory !== null && data.memory !== undefined ? Number(data.memory) : null,
  };
}

async function executeViaWandbox(language, code, stdin) {
  const compiler = WANDBOX_COMPILERS[language];
  let source = String(code || "");
  // Wandbox compiles Java into prog.java; allow standard "public class Main" cleanly inside its container
  if (language === "java") {
    source = source.replace(/\bpublic\s+class\s+Main\b/g, "class Main");
  }

  const resp = await httpFetchJson(
    "https://wandbox.org/api/compile.json",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ compiler, code: source, stdin: stdin || "" }),
    },
    22000
  );

  if (resp.status < 200 || resp.status >= 300) {
    throw new Error(`Isolated sandbox returned HTTP ${resp.status}: ${resp.data.slice(0, 140)}`);
  }

  const d = JSON.parse(resp.data);
  const compileErr = String(d.compiler_error || d.compiler_message || "").trim();
  const runtimeErr = String(d.program_error || "").trim();
  const stdout = String(d.program_output || "");
  const exitStatus = d.status !== undefined && d.status !== "" ? String(d.status) : "";
  const sig = String(d.signal || "").trim();

  let errorType = "";
  let status = "Finished";
  if (compileErr && (!stdout || exitStatus !== "0")) {
    errorType = "Compilation Error";
    status = "Compilation Error";
  } else if (runtimeErr || sig || (exitStatus && exitStatus !== "0")) {
    errorType = sig ? `Terminated (${sig})` : "Runtime Error";
    status = exitStatus && exitStatus !== "0" ? `Runtime Error (Exit ${exitStatus})` : "Runtime Error";
  } else {
    status = "Accepted / Finished";
  }

  return {
    ok: !errorType,
    provider: "Wandbox Isolated Sandbox",
    status,
    errorType,
    stdout,
    compileError: compileErr,
    runtimeError: runtimeErr || (sig ? `Process signal: ${sig}` : ""),
    executionTimeMs: null,
    memoryKb: null,
  };
}

const PAIZA_LANG_MAP = {
  c: "c",
  cpp: "cpp",
  java: "java",
  python: "python3",
  javascript: "javascript",
};

async function executeViaPaiza(language, code, stdin) {
  const apiKey = loadEnvValue("PAIZA_API_KEY") || "guest";
  const createResp = await httpFetchJson(
    "https://api.paiza.io/runners/create",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_code: code,
        language: PAIZA_LANG_MAP[language],
        input: stdin || "",
        longpoll: true,
        longpoll_timeout: 15,
        api_key: apiKey,
      }),
    },
    22000
  );

  if (createResp.status < 200 || createResp.status >= 300) {
    throw new Error(`Paiza sandbox returned HTTP ${createResp.status}`);
  }
  const created = JSON.parse(createResp.data);
  if (!created.id) throw new Error(created.error || "Paiza sandbox did not return runner id");

  let details = null;
  for (let i = 0; i < 16; i++) {
    const detResp = await httpFetchJson(
      `https://api.paiza.io/runners/get_details?id=${encodeURIComponent(created.id)}&api_key=${encodeURIComponent(apiKey)}`,
      { method: "GET" },
      12000
    );
    if (detResp.status >= 200 && detResp.status < 300) {
      details = JSON.parse(detResp.data);
      if (details.status === "completed") break;
    }
    await new Promise((r) => setTimeout(r, 350));
  }

  if (!details || details.status !== "completed") {
    throw new Error("Isolated sandbox execution timed out.");
  }

  const compileErr = String(details.build_stderr || "").trim();
  const runtimeErr = String(details.stderr || "").trim();
  const stdout = String(details.stdout || "");
  const isBuildFail = details.build_result === "failure";
  const isRunTimeout = details.result === "timeout";
  const isRunFail = details.result && details.result !== "success";

  let errorType = "";
  let status = "Accepted / Finished";
  if (isBuildFail || (compileErr && isRunFail)) {
    errorType = "Compilation Error";
    status = "Compilation Error";
  } else if (isRunTimeout) {
    errorType = "Time Limit Exceeded";
    status = "Time Limit Exceeded";
  } else if (isRunFail || runtimeErr) {
    errorType = "Runtime Error";
    status = details.build_exit_code && details.exit_code ? `Runtime Error (Exit ${details.exit_code})` : "Runtime Error";
  }

  const timeMs =
    details.time !== null && details.time !== undefined && details.time !== ""
      ? Math.round(Number(details.time) * 1000)
      : null;
  const memKb =
    details.memory !== null && details.memory !== undefined && details.memory !== ""
      ? Math.round(Number(details.memory) / 1024)
      : null;

  return {
    ok: !errorType,
    provider: "Paiza.io Isolated Sandbox",
    status,
    errorType,
    stdout,
    compileError: compileErr,
    runtimeError: isRunTimeout ? runtimeErr || "Execution exceeded sandbox time limit." : runtimeErr,
    executionTimeMs: Number.isFinite(timeMs) ? timeMs : null,
    memoryKb: Number.isFinite(memKb) ? memKb : null,
  };
}

async function executePlaygroundCodeIsolated({ language, code, stdin }) {
  if (!WANDBOX_COMPILERS[language]) {
    throw new Error("Unsupported language. Choose C, C++, Java, Python, or JavaScript.");
  }
  const judge0Url = loadEnvValue("JUDGE0_API_URL");
  const judge0Key = loadEnvValue("JUDGE0_API_KEY");
  const judge0Host = loadEnvValue("JUDGE0_API_HOST");

  if (judge0Url) {
    try {
      return await executeViaJudge0(judge0Url, judge0Key, judge0Host, language, code, stdin);
    } catch (err) {
      if (loadEnvValue("JUDGE0_STRICT") === "1") throw err;
    }
  }

  try {
    return await executeViaPaiza(language, code, stdin);
  } catch (_) {
    return await executeViaWandbox(language, code, stdin);
  }
}

// ==================== GOOGLE & GITHUB OAUTH 2.0 HELPERS ====================
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const EPHEMERAL_OAUTH_FALLBACK = crypto.randomBytes(32).toString("hex");

function getOAuthStateSecret() {
  const seed =
    loadEnvValue("OAUTH_STATE_SECRET") ||
    loadEnvValue("GOOGLE_CLIENT_SECRET") ||
    loadEnvValue("GITHUB_CLIENT_SECRET") ||
    loadEnvValue("DATABASE_URL") ||
    EPHEMERAL_OAUTH_FALLBACK;
  return crypto.createHash("sha256").update(`devprep-oauth-state:${seed}`).digest();
}

function getRequestOrigin(req) {
  const customBase = loadEnvValue("APP_BASE_URL") || loadEnvValue("OAUTH_BASE_URL");
  if (customBase) return customBase.replace(/\/+$/, "");
  const protoHeader = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const proto = protoHeader === "https" ? "https" : "http";
  const hostHeader = String(req.headers["x-forwarded-host"] || req.headers.host || `localhost:${PORT}`)
    .split(",")[0]
    .trim();
  return `${proto}://${hostHeader}`;
}

function getOAuthConfig(req) {
  const origin = getRequestOrigin(req);
  const googleClientId = loadEnvValue("GOOGLE_CLIENT_ID");
  const googleClientSecret = loadEnvValue("GOOGLE_CLIENT_SECRET");
  const githubClientId = loadEnvValue("GITHUB_CLIENT_ID");
  const githubClientSecret = loadEnvValue("GITHUB_CLIENT_SECRET");
  return {
    origin,
    google: {
      configured: Boolean(googleClientId && googleClientSecret),
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      redirectUri: loadEnvValue("GOOGLE_REDIRECT_URI") || `${origin}/api/auth/google/callback`,
    },
    github: {
      configured: Boolean(githubClientId && githubClientSecret),
      clientId: githubClientId,
      clientSecret: githubClientSecret,
      redirectUri: loadEnvValue("GITHUB_REDIRECT_URI") || `${origin}/api/auth/github/callback`,
    },
  };
}

function sanitizeOAuthNext(raw) {
  const val = String(raw || "").trim();
  return /^[a-z0-9-]+$/i.test(val) ? val : "dashboard";
}

function redirectResponse(res, location) {
  res.writeHead(302, { Location: location, "Cache-Control": "no-store" });
  res.end();
}

function createOAuthState(provider, nextView, redirectUri) {
  // Stateless HMAC-signed state works across Vercel serverless containers & cold starts.
  const payload = {
    p: provider,
    n: sanitizeOAuthNext(nextView),
    r: redirectUri,
    t: Date.now(),
    x: crypto.randomBytes(12).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getOAuthStateSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function consumeOAuthState(state, expectedProvider) {
  const raw = String(state || "").trim();
  const dotIdx = raw.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac("sha256", getOAuthStateSecret()).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch (_) {
    return null;
  }
  if (!payload || payload.p !== expectedProvider) return null;
  if (!Number.isFinite(payload.t) || Date.now() - payload.t > OAUTH_STATE_TTL_MS || payload.t > Date.now() + 60000) {
    return null;
  }
  return {
    provider: payload.p,
    next: sanitizeOAuthNext(payload.n),
    redirectUri: String(payload.r || ""),
  };
}

async function exchangeGoogleCode({ code, cfg, redirectUri }) {
  const body = new URLSearchParams({
    code,
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });
  const tokenResp = await httpFetchJson(
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: body.toString(),
    },
    15000
  );
  const tokenJson = safeParseJson(tokenResp.data, {});
  if (tokenResp.status < 200 || tokenResp.status >= 300 || !tokenJson.access_token) {
    throw new Error(tokenJson.error_description || tokenJson.error || "google_token_failed");
  }
  const profileResp = await httpFetchJson(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      method: "GET",
      headers: { Authorization: `Bearer ${tokenJson.access_token}`, Accept: "application/json" },
    },
    15000
  );
  const profile = safeParseJson(profileResp.data, {});
  if (profileResp.status < 200 || profileResp.status >= 300 || !profile.email) {
    throw new Error("google_profile_failed");
  }
  if (profile.email_verified === false) {
    throw new Error("google_email_unverified");
  }
  return {
    provider: "google",
    name: profile.name || profile.given_name || profile.email.split("@")[0],
    email: profile.email,
    avatarUrl: profile.picture || "",
  };
}

async function exchangeGithubCode({ code, cfg, redirectUri }) {
  const body = new URLSearchParams({
    code,
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    redirect_uri: redirectUri,
  });
  const tokenResp = await httpFetchJson(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: body.toString(),
    },
    15000
  );
  const tokenJson = safeParseJson(tokenResp.data, {});
  if (tokenResp.status < 200 || tokenResp.status >= 300 || !tokenJson.access_token) {
    throw new Error(tokenJson.error_description || tokenJson.error || "github_token_failed");
  }
  const ghHeaders = {
    Authorization: `Bearer ${tokenJson.access_token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "DevPrep-OAuth-App",
  };
  const userResp = await httpFetchJson("https://api.github.com/user", { method: "GET", headers: ghHeaders }, 15000);
  const ghUser = safeParseJson(userResp.data, {});
  if (userResp.status < 200 || userResp.status >= 300 || !ghUser.id) {
    throw new Error("github_profile_failed");
  }
  let email = String(ghUser.email || "").trim();
  if (!email) {
    const emailsResp = await httpFetchJson(
      "https://api.github.com/user/emails",
      { method: "GET", headers: ghHeaders },
      15000
    );
    const emailList = safeParseJson(emailsResp.data, []);
    if (Array.isArray(emailList) && emailList.length) {
      const preferred =
        emailList.find((e) => e && e.primary && e.verified) ||
        emailList.find((e) => e && e.verified) ||
        emailList[0];
      email = String(preferred?.email || "").trim();
    }
  }
  if (!email) {
    throw new Error("github_email_missing");
  }
  return {
    provider: "github",
    name: ghUser.name || ghUser.login || email.split("@")[0],
    email,
    githubUrl: ghUser.html_url || (ghUser.login ? `https://github.com/${ghUser.login}` : ""),
    avatarUrl: ghUser.avatar_url || "",
  };
}

async function handleRequest(req, res) {
  if (req.url && req.url.includes("__path=")) {
    const qIdx = req.url.indexOf("?");
    const p = new URLSearchParams(req.url.slice(qIdx + 1));
    const matched = p.get("__path");
    if (matched) {
      p.delete("__path");
      const clean = matched.startsWith("/") ? matched : `/api/${matched}`;
      const rest = p.toString();
      req.url = rest ? `${clean}?${rest}` : clean;
    }
  }
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/api/health" && req.method === "GET") {
    const hasGemini = Boolean(loadEnvValue("GEMINI_API_KEY"));
    const hasDatabaseUrl = Boolean(
      process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL
    );
    sendJson(res, 200, {
      ok: true,
      service: "devprep",
      port: PORT,
      geminiConfigured: hasGemini,
      dbMode: db.isPostgres ? "postgres" : "sqlite",
      databaseConfigured: db.isPostgres ? hasDatabaseUrl : true,
    });
    return;
  }

  if (urlPath === "/api/opportunities/live" && req.method === "GET") {
    try {
      const force = (req.url || "").includes("refresh=1");
      const data = await fetchLiveJobsAndHackathons(force);
      sendJson(res, 200, { ok: true, ...data });
    } catch (err) {
      sendJson(res, 200, {
        ok: false,
        hackathons: [],
        jobs: [],
        sources: [],
        error: err.message,
      });
    }
    return;
  }

  if (urlPath === "/api/devprep-ai" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const headerKey = typeof req.headers["x-gemini-key"] === "string" ? req.headers["x-gemini-key"].trim() : "";
      const geminiKey = loadEnvValue("GEMINI_API_KEY") || headerKey;

      if (!geminiKey) {
        sendJson(res, 200, {
          ok: false,
          fallback: true,
          error: "GEMINI_API_KEY not configured in .env",
        });
        return;
      }

      const forwardPayload = {
        chatInput: String(body.chatInput || ""),
        sessionId: String(body.sessionId || "devprep-default"),
        section: String(body.section || "skillpath"),
        userName: String(body.userName || "Developer"),
        context: body.context || {},
      };

      const aiData = await callGeminiDirect(geminiKey, forwardPayload);
      sendJson(res, 200, { ok: true, source: "gemini", data: aiData });
    } catch (err) {
      sendJson(res, 200, {
        ok: false,
        fallback: true,
        error: err.message || "Unable to reach Gemini AI",
      });
    }
    return;
  }

  // ==================== FULL-STACK AUTH & DATABASE APIs ====================
  if (urlPath === "/api/auth/signup" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const name = String(body.name || "").trim() || "Developer";
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const college = String(body.college || "").trim();

      if (!email || password.length < 4) {
        sendJson(res, 400, { ok: false, error: "Valid email and password (4+ chars) required." });
        return;
      }
      const existing = await db.prepare("SELECT id FROM users WHERE email = ?").get(email);
      if (existing) {
        sendJson(res, 409, { ok: false, error: "Account with this email already exists. Please log in." });
        return;
      }
      const info = await db.prepare(
          `INSERT INTO users
            (name, email, password_hash, college_sub, track, skills, github, x_url, linkedin, portfolio, bio, coding_platforms_json, settings_json)
           VALUES (?, ?, ?, ?, '', '', '', '', '', '', '', ?, ?)`
        )
        .run(
          name,
          email,
          hashPassword(password),
          college,
          JSON.stringify([]),
          JSON.stringify({ defaultLang: "javascript", fontSize: "13.5px", alertHack: true, alertTeam: true, publicProfile: true })
        );
      const userRow = await db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
      await seedUserDefaults(userRow.id);
      const token = await createUserSession(userRow.id);
      sendJson(res, 201, { ok: true, token, bootstrap: await buildBootstrapPayload(userRow) });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/auth/login" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const userRow = await db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!userRow || !verifyPassword(password, userRow.password_hash)) {
        sendJson(res, 401, { ok: false, error: "Invalid email or password." });
        return;
      }
      const token = await createUserSession(userRow.id);
      sendJson(res, 200, { ok: true, token, bootstrap: await buildBootstrapPayload(userRow) });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/auth/demo" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const demoRow = await ensureDemoUser();
      if (body.name && String(body.name).trim() && demoRow.name === "Rohan Sharma") {
        await db.prepare("UPDATE users SET name = ? WHERE id = ?").run(String(body.name).trim(), demoRow.id);
      }
      const fresh = await db.prepare("SELECT * FROM users WHERE id = ?").get(demoRow.id);
      const token = await createUserSession(fresh.id);
      sendJson(res, 200, { ok: true, token, bootstrap: await buildBootstrapPayload(fresh) });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/auth/logout" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (auth) {
      await db.prepare("DELETE FROM sessions WHERE token = ?").run(auth.token);
    }
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath === "/api/auth/change-password" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const currentPassword = String(b.currentPassword || "");
      const newPassword = String(b.newPassword || "");
      if (newPassword.length < 4) {
        return sendJson(res, 400, { ok: false, error: "New password must be at least 4 characters." });
      }
      const provider = String(auth.row.auth_provider || "email").toLowerCase();
      if (provider === "email" && !verifyPassword(currentPassword, auth.row.password_hash)) {
        return sendJson(res, 401, { ok: false, error: "Current password is incorrect." });
      }
      if (provider !== "email" && currentPassword && !verifyPassword(currentPassword, auth.row.password_hash)) {
        return sendJson(res, 401, { ok: false, error: "Current password is incorrect." });
      }
      await db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        hashPassword(newPassword),
        auth.row.id
      );
      sendJson(res, 200, { ok: true });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/account/reset" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const uid = auth.row.id;
      await db.prepare("DELETE FROM arena_stars WHERE user_id = ?").run(uid);
      await db.prepare("DELETE FROM saved_opportunities WHERE user_id = ?").run(uid);
      await db.prepare("DELETE FROM skillpath_roadmaps WHERE user_id = ?").run(uid);
      await db.prepare("DELETE FROM notifications WHERE user_id = ?").run(uid);
      await db.prepare("UPDATE users SET settings_json = '{}' WHERE id = ?").run(uid);
      await seedUserDefaults(uid);
      const fresh = await db.prepare("SELECT * FROM users WHERE id = ?").get(uid);
      sendJson(res, 200, { ok: true, bootstrap: await buildBootstrapPayload(fresh) });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/auth/providers" && req.method === "GET") {
    const cfg = getOAuthConfig(req);
    sendJson(res, 200, {
      ok: true,
      google: cfg.google.configured,
      github: cfg.github.configured,
      redirectUris: {
        google: cfg.google.redirectUri,
        github: cfg.github.redirectUri,
      },
    });
    return;
  }

  if (urlPath === "/api/auth/google" && req.method === "GET") {
    const params = new URL(req.url || "/", "http://localhost").searchParams;
    const cfg = getOAuthConfig(req);
    if (!cfg.google.configured) {
      redirectResponse(res, "/?oauth_error=google_not_configured");
      return;
    }
    const state = createOAuthState("google", params.get("next"), cfg.google.redirectUri);
    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", cfg.google.clientId);
    authUrl.searchParams.set("redirect_uri", cfg.google.redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "openid email profile");
    authUrl.searchParams.set("access_type", "online");
    authUrl.searchParams.set("prompt", "select_account");
    authUrl.searchParams.set("state", state);
    redirectResponse(res, authUrl.toString());
    return;
  }

  if (urlPath === "/api/auth/google/callback" && req.method === "GET") {
    const params = new URL(req.url || "/", "http://localhost").searchParams;
    const stateEntry = consumeOAuthState(params.get("state"), "google");
    if (!stateEntry) {
      redirectResponse(res, "/?oauth_error=invalid_state");
      return;
    }
    const oauthErr = params.get("error");
    const code = params.get("code");
    if (oauthErr || !code) {
      redirectResponse(res, `/?oauth_error=${encodeURIComponent(oauthErr || "google_cancelled")}`);
      return;
    }
    try {
      const cfg = getOAuthConfig(req);
      if (!cfg.google.configured) {
        redirectResponse(res, "/?oauth_error=google_not_configured");
        return;
      }
      const profile = await exchangeGoogleCode({
        code,
        cfg: cfg.google,
        redirectUri: stateEntry.redirectUri,
      });
      const userRow = await findOrCreateOAuthUser(profile);
      const token = await createUserSession(userRow.id);
      redirectResponse(
        res,
        `/?oauth_token=${encodeURIComponent(token)}&oauth_provider=Google&oauth_next=${encodeURIComponent(stateEntry.next)}`
      );
    } catch (err) {
      redirectResponse(res, `/?oauth_error=${encodeURIComponent(err.message || "google_auth_failed")}`);
    }
    return;
  }

  if (urlPath === "/api/auth/github" && req.method === "GET") {
    const params = new URL(req.url || "/", "http://localhost").searchParams;
    const cfg = getOAuthConfig(req);
    if (!cfg.github.configured) {
      redirectResponse(res, "/?oauth_error=github_not_configured");
      return;
    }
    const state = createOAuthState("github", params.get("next"), cfg.github.redirectUri);
    const authUrl = new URL("https://github.com/login/oauth/authorize");
    authUrl.searchParams.set("client_id", cfg.github.clientId);
    authUrl.searchParams.set("redirect_uri", cfg.github.redirectUri);
    authUrl.searchParams.set("scope", "read:user user:email");
    authUrl.searchParams.set("state", state);
    redirectResponse(res, authUrl.toString());
    return;
  }

  if (urlPath === "/api/auth/github/callback" && req.method === "GET") {
    const params = new URL(req.url || "/", "http://localhost").searchParams;
    const stateEntry = consumeOAuthState(params.get("state"), "github");
    if (!stateEntry) {
      redirectResponse(res, "/?oauth_error=invalid_state");
      return;
    }
    const oauthErr = params.get("error");
    const code = params.get("code");
    if (oauthErr || !code) {
      redirectResponse(res, `/?oauth_error=${encodeURIComponent(oauthErr || "github_cancelled")}`);
      return;
    }
    try {
      const cfg = getOAuthConfig(req);
      if (!cfg.github.configured) {
        redirectResponse(res, "/?oauth_error=github_not_configured");
        return;
      }
      const profile = await exchangeGithubCode({
        code,
        cfg: cfg.github,
        redirectUri: stateEntry.redirectUri,
      });
      const userRow = await findOrCreateOAuthUser(profile);
      const token = await createUserSession(userRow.id);
      redirectResponse(
        res,
        `/?oauth_token=${encodeURIComponent(token)}&oauth_provider=GitHub&oauth_next=${encodeURIComponent(stateEntry.next)}`
      );
    } catch (err) {
      redirectResponse(res, `/?oauth_error=${encodeURIComponent(err.message || "github_auth_failed")}`);
    }
    return;
  }

  if (urlPath === "/api/bootstrap" && req.method === "GET") {
    const auth = await getAuthUser(req);
    if (!auth) {
      sendJson(res, 401, { ok: false, error: "Unauthorized" });
      return;
    }
    sendJson(res, 200, { ok: true, bootstrap: await buildBootstrapPayload(auth.row) });
    return;
  }

  if (urlPath === "/api/profile" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      await db.prepare(
        `UPDATE users SET
          name = ?, college_sub = ?, email = ?, track = ?, skills = ?,
          github = ?, x_url = ?, linkedin = ?, portfolio = ?, bio = ?, coding_platforms_json = ?
         WHERE id = ?`
      ).run(
        String(b.name || auth.row.name).trim(),
        String(b.sub ?? auth.row.college_sub).trim(),
        String(b.email || auth.row.email).trim().toLowerCase(),
        String(b.track ?? auth.row.track).trim(),
        String(b.skills ?? auth.row.skills).trim(),
        String(b.github ?? auth.row.github).trim(),
        String(b.xUrl ?? auth.row.x_url).trim(),
        String(b.linkedin ?? auth.row.linkedin).trim(),
        String(b.portfolio ?? auth.row.portfolio).trim(),
        String(b.bio ?? auth.row.bio).trim(),
        JSON.stringify(Array.isArray(b.codingPlatforms) ? b.codingPlatforms : []),
        auth.row.id
      );
      const updated = await db.prepare("SELECT * FROM users WHERE id = ?").get(auth.row.id);
      sendJson(res, 200, { ok: true, user: serializeUser(updated) });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/settings" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const merged = { ...DEFAULT_SETTINGS, ...safeParseJson(auth.row.settings_json, {}), ...b };
      await db.prepare("UPDATE users SET settings_json = ? WHERE id = ?").run(JSON.stringify(merged), auth.row.id);
      sendJson(res, 200, { ok: true, settings: merged });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/arena/submit" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const rawId = b.problemId;
      const probId = Number.isFinite(Number(rawId)) && !String(rawId).startsWith("custom-") ? Number(rawId) : String(rawId);
      const lang = String(b.language || "javascript");
      const code = String(b.code || "");
      const isSubmit = Boolean(b.isSubmit);
      let prob = SERVER_PROBLEMS.find((p) => p.id === probId);
      if (!prob) {
        const cRow = await db.prepare("SELECT * FROM custom_problems WHERE id = ? AND user_id = ?")
          .get(String(rawId), auth.row.id);
        if (cRow) {
          prob = {
            id: cRow.id,
            title: cRow.title,
            fnName: cRow.fn_name || "solve",
            testCases: safeParseJson(cRow.test_cases_json, []),
          };
        }
      }
      if (!prob) return sendJson(res, 404, { ok: false, error: "Problem not found" });

      const evalRes = await judgeProblemInSandbox(prob, lang, code);
      const allPassed = !evalRes.compileErr && evalRes.results.every((r) => r.passed);
      const verdict = evalRes.compileErr ? "Runtime Error" : allPassed ? "Accepted" : "Wrong Answer";

      if (isSubmit && !evalRes.compileErr) {
        await db.prepare(
          `INSERT INTO arena_submissions (user_id, problem_id, language, code, verdict, accepted, runtime_ms)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(auth.row.id, probId, lang, code, verdict, allPassed ? 1 : 0, evalRes.runtimeMs);
      }
      sendJson(res, 200, {
        ok: true,
        compileErr: evalRes.compileErr,
        results: evalRes.results,
        allPassed,
        verdict,
        runtimeMs: evalRes.runtimeMs,
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/arena/star" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const pid = String(b.problemId || "");
      const exists = await db.prepare("SELECT 1 FROM arena_stars WHERE user_id = ? AND problem_id = ?").get(auth.row.id, pid);
      let starred = false;
      if (exists) {
        await db.prepare("DELETE FROM arena_stars WHERE user_id = ? AND problem_id = ?").run(auth.row.id, pid);
      } else {
        await db.prepare("INSERT INTO arena_stars (user_id, problem_id) VALUES (?, ?)").run(auth.row.id, pid);
        starred = true;
      }
      sendJson(res, 200, { ok: true, starred });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/arena/notes" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const pid = String(b.problemId || "").trim();
      const note = String(b.note || "");
      if (!pid) return sendJson(res, 400, { ok: false, error: "problemId required" });
      await db.prepare(
        `INSERT INTO arena_notes (user_id, problem_id, note, updated_at)
         VALUES (?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id, problem_id) DO UPDATE SET note = excluded.note, updated_at = CURRENT_TIMESTAMP`
      ).run(auth.row.id, pid, note);
      sendJson(res, 200, { ok: true });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/arena/custom-problems" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const title = String(b.title || "").trim();
      if (!title) return sendJson(res, 400, { ok: false, error: "Problem title is required" });
      const difficulty = ["Easy", "Medium", "Hard"].includes(b.difficulty) ? b.difficulty : "Medium";
      const questionType = String(b.questionType || "").trim();
      const rawTopics = Array.isArray(b.topics) ? b.topics : [];
      const topics = [...new Set([questionType, ...rawTopics].map((s) => String(s || "").trim()).filter(Boolean))];
      if (topics.length === 0) topics.push("Custom");
      const rawUrl = String(b.problemUrl || "").trim();
      const problemUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : "";
      const fnName = String(b.fnName || "solve").replace(/[^a-zA-Z0-9_]/g, "") || "solve";
      const paramsStr = String(b.paramsStr || "input").trim() || "input";
      const description = String(b.description || "").trim() || `Solve ${title}.`;
      const testCases = Array.isArray(b.testCases) ? b.testCases : [];
      const starterJs = `function ${fnName}(${paramsStr}) {\n  // Solve: ${title}\n  \n}`;
      const starterPy = `class Solution:\n    def ${fnName}(self, ${paramsStr}):\n        # Solve: ${title}\n        pass`;
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.prepare(
        `INSERT INTO custom_problems (id, user_id, title, difficulty, topics_json, description, fn_name, params_str, test_cases_json, starter_js, starter_py, problem_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(id, auth.row.id, title, difficulty, JSON.stringify(topics), description, fnName, paramsStr, JSON.stringify(testCases), starterJs, starterPy, problemUrl);

      sendJson(res, 201, {
        ok: true,
        problem: {
          id,
          title,
          difficulty,
          acceptance: "Custom",
          topics,
          solved: false,
          fnName,
          problemUrl,
          description,
          examples: [],
          constraints: ["User-defined custom problem"],
          editorial: "Your custom problem — write your own solution & notes.",
          testCases,
          starter: { javascript: starterJs, python: starterPy, cpp: "", java: "" },
          solution: { javascript: starterJs, python: starterPy, cpp: "", java: "" },
          isCustom: true,
        },
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/arena/tracker" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const title = String(b.title || "").trim();
      if (!title) return sendJson(res, 400, { ok: false, error: "Question title is required." });
      const platform = String(b.platform || "LeetCode").trim() || "LeetCode";
      const difficulty = ["Easy", "Medium", "Hard"].includes(b.difficulty) ? b.difficulty : "Medium";
      const questionType = String(b.questionType || "").trim();
      const rawTopics = Array.isArray(b.topics) ? b.topics : [];
      const topics = [...new Set([questionType, ...rawTopics].map((s) => String(s || "").trim()).filter(Boolean))];
      if (topics.length === 0) topics.push("DSA");
      const rawUrl = String(b.problemUrl || "").trim();
      const problemUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : "";
      const description = String(b.description || "").trim();
      const revisionStatus = b.revisionStatus === "Revised" ? "Revised" : "Need Revision";
      const id = `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      await db.prepare(
        `INSERT INTO custom_problems
          (id, user_id, title, difficulty, topics_json, description, fn_name, params_str, test_cases_json, starter_js, starter_py, problem_url, platform, revision_status)
         VALUES (?, ?, ?, ?, ?, ?, 'solve', '', '[]', '', '', ?, ?, ?)`
      ).run(id, auth.row.id, title, difficulty, JSON.stringify(topics), description, problemUrl, platform, revisionStatus);

      sendJson(res, 201, {
        ok: true,
        question: {
          id,
          title,
          platform,
          difficulty,
          topics,
          problemUrl,
          description,
          revisionStatus,
          createdAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/arena/tracker/") && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const qid = decodeURIComponent(urlPath.slice("/api/arena/tracker/".length));
    const existing = await db.prepare("SELECT * FROM custom_problems WHERE id = ? AND user_id = ?").get(qid, auth.row.id);
    if (!existing) return sendJson(res, 404, { ok: false, error: "Tracked question not found." });
    try {
      const b = await readJsonBody(req);
      const title = b.title !== undefined ? String(b.title).trim() || existing.title : existing.title;
      const platform = b.platform !== undefined ? String(b.platform).trim() || existing.platform : (existing.platform || "LeetCode");
      const difficulty = ["Easy", "Medium", "Hard"].includes(b.difficulty) ? b.difficulty : existing.difficulty;
      const rawUrl = b.problemUrl !== undefined ? String(b.problemUrl).trim() : (existing.problem_url || "");
      const problemUrl = rawUrl && /^https?:\/\//i.test(rawUrl) ? rawUrl : (b.problemUrl !== undefined ? "" : existing.problem_url || "");
      const description = b.description !== undefined ? String(b.description).trim() : existing.description;
      const revisionStatus =
        b.revisionStatus !== undefined
          ? (b.revisionStatus === "Revised" ? "Revised" : "Need Revision")
          : (existing.revision_status || "Need Revision");

      let topics = safeParseJson(existing.topics_json, ["DSA"]);
      if (b.questionType !== undefined || Array.isArray(b.topics)) {
        const qt = String(b.questionType || "").trim();
        const extra = Array.isArray(b.topics) ? b.topics : [];
        const merged = [...new Set([qt, ...extra].map((s) => String(s || "").trim()).filter(Boolean))];
        if (merged.length) topics = merged;
      }

      await db.prepare(
        `UPDATE custom_problems
         SET title = ?, platform = ?, difficulty = ?, topics_json = ?, problem_url = ?, description = ?, revision_status = ?
         WHERE id = ? AND user_id = ?`
      ).run(title, platform, difficulty, JSON.stringify(topics), problemUrl, description, revisionStatus, qid, auth.row.id);

      const updated = await db.prepare("SELECT * FROM custom_problems WHERE id = ?").get(qid);
      sendJson(res, 200, {
        ok: true,
        question: {
          id: updated.id,
          title: updated.title,
          platform: updated.platform || "LeetCode",
          difficulty: updated.difficulty || "Medium",
          topics: safeParseJson(updated.topics_json, ["DSA"]),
          problemUrl: updated.problem_url || "",
          description: updated.description || "",
          revisionStatus: updated.revision_status || "Need Revision",
          createdAt: updated.created_at,
        },
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/arena/tracker/") && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const qid = decodeURIComponent(urlPath.slice("/api/arena/tracker/".length));
    await db.prepare("DELETE FROM custom_problems WHERE id = ? AND user_id = ?").run(qid, auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath.startsWith("/api/arena/custom-problems/") && urlPath.endsWith("/toggle-solved") && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const pid = decodeURIComponent(urlPath.slice("/api/arena/custom-problems/".length, -"/toggle-solved".length));
    const owns = await db.prepare("SELECT id FROM custom_problems WHERE id = ? AND user_id = ?").get(pid, auth.row.id);
    if (!owns) return sendJson(res, 404, { ok: false, error: "Custom problem not found" });

    const existing = await db.prepare("SELECT id FROM arena_submissions WHERE user_id = ? AND problem_id = ? AND accepted = 1")
      .get(auth.row.id, pid);
    let solved = false;
    if (existing) {
      await db.prepare("DELETE FROM arena_submissions WHERE user_id = ? AND problem_id = ? AND accepted = 1").run(auth.row.id, pid);
    } else {
      await db.prepare(
        `INSERT INTO arena_submissions (user_id, problem_id, language, code, verdict, accepted, runtime_ms)
         VALUES (?, ?, 'custom', '', 'Accepted (Self-Marked)', 1, 0)`
      ).run(auth.row.id, pid);
      solved = true;
    }
    sendJson(res, 200, { ok: true, solved });
    return;
  }

  if (urlPath.startsWith("/api/arena/custom-problems/") && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const pid = decodeURIComponent(urlPath.slice("/api/arena/custom-problems/".length));
    await db.prepare("DELETE FROM custom_problems WHERE id = ? AND user_id = ?").run(pid, auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath === "/api/opportunities/custom" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const kind = b.kind === "job" ? "job" : "hackathon";
      const title = String(b.title || "").trim();
      const org = String(b.org || "").trim();
      if (!title || !org) return sendJson(res, 400, { ok: false, error: "Title and Organization are required." });
      const id = `opp-c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const mode = String(b.mode || "Online").trim();
      const timeline = String(b.timeline || "Open").trim();
      const prizeOrComp = String(b.prizeOrComp || "").trim() || (kind === "job" ? "Competitive" : "Prizes & Certificates");
      const url = String(b.url || "").trim() || "#";
      const tags = Array.isArray(b.tags) ? b.tags : String(b.tags || "Custom").split(",").map((s) => s.trim()).filter(Boolean);
      const summary = String(b.summary || "").trim() || `${title} hosted by ${org}.`;

      await db.prepare(
        `INSERT INTO custom_opportunities (id, user_id, kind, title, org, mode, timeline, prize_or_comp, url, tags_json, summary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(id, auth.row.id, kind, title, org, mode, timeline, prizeOrComp, url, JSON.stringify(tags), summary);

      sendJson(res, 201, {
        ok: true,
        opportunity: {
          id,
          kind,
          title,
          organizer: org,
          company: org,
          status: "Open",
          mode,
          location: mode,
          timeline,
          prize: prizeOrComp,
          compensation: prizeOrComp,
          teamSize: "Open",
          experience: "All Levels",
          type: kind === "job" ? "Opportunity" : "Hackathon",
          eligibility: "Open",
          linkLabel: "Open Link",
          url,
          tags,
          summary,
          highlights: [summary],
          isCustom: true,
          isMine: true,
        },
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/opportunities/custom/") && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const oid = decodeURIComponent(urlPath.slice("/api/opportunities/custom/".length));
    await db.prepare("DELETE FROM custom_opportunities WHERE id = ? AND user_id = ?").run(oid, auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath === "/api/saved/toggle" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const key = String(b.key || "");
      const exists = await db.prepare("SELECT 1 FROM saved_opportunities WHERE user_id = ? AND opp_key = ?").get(auth.row.id, key);
      let saved = false;
      if (exists) {
        await db.prepare("DELETE FROM saved_opportunities WHERE user_id = ? AND opp_key = ?").run(auth.row.id, key);
      } else {
        await db.prepare("INSERT INTO saved_opportunities (user_id, opp_key) VALUES (?, ?)").run(auth.row.id, key);
        saved = true;
      }
      sendJson(res, 200, { ok: true, saved });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/teamforge" && req.method === "GET") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const [tfRows, teamInvites] = await Promise.all([
        db.prepare("SELECT * FROM teamforge_listings ORDER BY created_at DESC, rowid DESC").all(),
        getUserTeamForgeInvites(auth.row.id),
      ]);
      const teamforge = await Promise.all(tfRows.map((r) => serializeTeamListing(r, auth.row.id)));
      sendJson(res, 200, { ok: true, teamforge, teamInvites });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/teamforge" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const id = `tf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.prepare(
        `INSERT INTO teamforge_listings
          (id, creator_user_id, hackathon, project, lead, current_members, max_members, mode, deadline, needed_roles_json, skills_json, description, contact, applicants)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      ).run(
        id,
        auth.row.id,
        String(b.hackathon || "Hackathon"),
        String(b.project || "Hackathon Squad"),
        String(b.lead || auth.row.name),
        Math.max(1, Number(b.currentMembers || 1)),
        Math.max(1, Number(b.maxMembers || 4)),
        String(b.mode || "Online"),
        String(b.deadline || "Open"),
        JSON.stringify(Array.isArray(b.neededRoles) ? b.neededRoles : []),
        JSON.stringify(Array.isArray(b.skills) ? b.skills : []),
        String(b.description || ""),
        String(b.contact || "")
      );
      const row = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(id);
      sendJson(res, 201, { ok: true, listing: await serializeTeamListing(row, auth.row.id) });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/teamforge/")) {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const rest = urlPath.slice("/api/teamforge/".length);
    const parts = rest.split("/").filter(Boolean);
    const listingId = decodeURIComponent(parts[0] || "");
    const action = parts[1] || "";

    // GET /api/teamforge/invites (received & sent invites for current user)
    if (listingId === "invites" && parts.length === 1 && req.method === "GET") {
      sendJson(res, 200, { ok: true, invites: await getUserTeamForgeInvites(auth.row.id) });
      return;
    }

    // POST /api/teamforge/invites/:inviteId/respond
    if (listingId === "invites" && parts[2] === "respond" && req.method === "POST") {
      try {
        const inviteId = Number(parts[1]);
        const b = await readJsonBody(req);
        const decision = String(b.decision || "").toLowerCase();
        if (decision !== "accept" && decision !== "decline") {
          return sendJson(res, 400, { ok: false, error: "Decision must be 'accept' or 'decline'." });
        }
        const inv = await db.prepare("SELECT * FROM teamforge_invites WHERE id = ? AND invitee_user_id = ?")
          .get(inviteId, auth.row.id);
        if (!inv) return sendJson(res, 404, { ok: false, error: "Invitation not found." });
        if (inv.status !== "pending") {
          return sendJson(res, 400, { ok: false, error: `Invitation already ${inv.status}.` });
        }
        const listing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(inv.listing_id);
        if (!listing) return sendJson(res, 404, { ok: false, error: "Team listing no longer exists." });

        const nextStatus = decision === "accept" ? "accepted" : "declined";
        if (nextStatus === "accepted") {
          if (listing.current_members >= listing.max_members) {
            return sendJson(res, 400, { ok: false, error: "This team is already full." });
          }
          await db.prepare("UPDATE teamforge_listings SET current_members = ? WHERE id = ?").run(
            Math.min(listing.max_members, listing.current_members + 1),
            listing.id
          );
          // Mark any stale pending join request from this user as accepted too
          await db.prepare("UPDATE teamforge_requests SET status = 'accepted' WHERE listing_id = ? AND applicant_user_id = ?").run(
            listing.id,
            auth.row.id
          );
        }
        await db.prepare("UPDATE teamforge_invites SET status = ? WHERE id = ?").run(nextStatus, inviteId);

        if (inv.inviter_user_id && inv.inviter_user_id !== auth.row.id) {
          await db.prepare(
            `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
             VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
          ).run(
            `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            inv.inviter_user_id,
            nextStatus === "accepted"
              ? `${auth.row.name} accepted your invite!`
              : `${auth.row.name} declined your invite`,
            nextStatus === "accepted"
              ? `${auth.row.name} joined ${listing.project} as ${inv.role_offered}.`
              : `${auth.row.name} declined the invite for ${inv.role_offered} on ${listing.project}.`
          );
        }

        const updatedListing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listing.id);
        sendJson(res, 200, {
          ok: true,
          invites: await getUserTeamForgeInvites(auth.row.id),
          listing: await serializeTeamListing(updatedListing, auth.row.id),
        });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    // GET /api/teamforge/:id/recommendations (owner-only)
    if (action === "recommendations" && req.method === "GET") {
      const target = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
      if (!target) return sendJson(res, 404, { ok: false, error: "Listing not found" });
      if (target.creator_user_id !== auth.row.id) {
        return sendJson(res, 403, { ok: false, error: "Only the listing owner can view teammate matches." });
      }
      const recommendations = await computeTeamForgeRecommendations(target, auth.row.id);
      sendJson(res, 200, { ok: true, recommendations });
      return;
    }

    // POST /api/teamforge/:id/invites (owner invites a recommended user)
    if (action === "invites" && req.method === "POST") {
      try {
        const b = await readJsonBody(req);
        const target = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        if (!target) return sendJson(res, 404, { ok: false, error: "Listing not found" });
        if (target.creator_user_id !== auth.row.id) {
          return sendJson(res, 403, { ok: false, error: "Only the listing owner can send invites." });
        }
        if (target.current_members >= target.max_members) {
          return sendJson(res, 400, { ok: false, error: "This team is already full." });
        }
        const inviteeUserId = Number(b.inviteeUserId);
        if (!inviteeUserId || inviteeUserId === auth.row.id) {
          return sendJson(res, 400, { ok: false, error: "Invalid invitee user." });
        }
        const inviteeRow = await db.prepare("SELECT * FROM users WHERE id = ?").get(inviteeUserId);
        if (!inviteeRow) return sendJson(res, 404, { ok: false, error: "User not found." });
        const invSettings = { ...DEFAULT_SETTINGS, ...safeParseJson(inviteeRow.settings_json, {}) };
        if (!invSettings.teamforgeRecommendOptIn || invSettings.publicProfile === false) {
          return sendJson(res, 403, { ok: false, error: "This user has opted out of TeamForge recommendations." });
        }

        const roleOffered = String(b.roleOffered || "").trim() || (safeParseJson(target.needed_roles_json, [])[0] || "Team Member");
        const message = String(b.message || "").trim().slice(0, 600);
        const contact = String(b.contact || target.contact || "").trim().slice(0, 200);

        const existingInv = await db.prepare("SELECT * FROM teamforge_invites WHERE listing_id = ? AND invitee_user_id = ?")
          .get(listingId, inviteeUserId);
        if (existingInv && (existingInv.status === "pending" || existingInv.status === "accepted")) {
          return sendJson(res, 409, {
            ok: false,
            error: existingInv.status === "accepted" ? "This user already joined your team." : "Invite already pending for this user.",
          });
        }

        if (existingInv) {
          await db.prepare(
            `UPDATE teamforge_invites
             SET role_offered = ?, message = ?, contact = ?, status = 'pending', created_at = CURRENT_TIMESTAMP
             WHERE id = ?`
          ).run(roleOffered, message, contact, existingInv.id);
        } else {
          await db.prepare(
            `INSERT INTO teamforge_invites (listing_id, inviter_user_id, invitee_user_id, role_offered, message, contact, status)
             VALUES (?, ?, ?, ?, ?, ?, 'pending')`
          ).run(listingId, auth.row.id, inviteeUserId, roleOffered, message, contact);
        }

        await db.prepare(
          `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
           VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
        ).run(
          `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          inviteeUserId,
          `Team Invite: ${target.project} (${target.hackathon})`,
          `${target.lead} invited you to join as ${roleOffered}.${message ? ` "${message.slice(0, 120)}"` : ""}`
        );

        sendJson(res, 200, {
          ok: true,
          invites: await getUserTeamForgeInvites(auth.row.id),
          recommendations: await computeTeamForgeRecommendations(target, auth.row.id),
        });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    // POST /api/teamforge/:id/members/:userId/remove (owner removes a teammate)
    if (parts[1] === "members" && parts[3] === "remove" && req.method === "POST") {
      try {
        const memberUserId = Number(parts[2]);
        const existing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        if (!existing || existing.creator_user_id !== auth.row.id) {
          return sendJson(res, 403, { ok: false, error: "Only the listing owner can remove teammates." });
        }
        if (!memberUserId || memberUserId === auth.row.id) {
          return sendJson(res, 400, { ok: false, error: "Cannot remove the team owner." });
        }
        const remReq = await db.prepare(
            `UPDATE teamforge_requests SET status = 'removed'
             WHERE listing_id = ? AND applicant_user_id = ? AND COALESCE(status, 'pending') = 'accepted'`
          )
          .run(listingId, memberUserId);
        const remInv = await db.prepare(
            `UPDATE teamforge_invites SET status = 'removed'
             WHERE listing_id = ? AND invitee_user_id = ? AND status = 'accepted'`
          )
          .run(listingId, memberUserId);
        if (remReq.changes === 0 && remInv.changes === 0) {
          return sendJson(res, 404, { ok: false, error: "User is not an active member of this team." });
        }
        const nextCount = Math.max(1, existing.current_members - 1);
        await db.prepare("UPDATE teamforge_listings SET current_members = ? WHERE id = ?").run(nextCount, listingId);

        await db.prepare(
          `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
           VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
        ).run(
          `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          memberUserId,
          `Removed from ${existing.project}`,
          `${existing.lead} removed you from the ${existing.hackathon} squad.`
        );

        const updated = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        sendJson(res, 200, {
          ok: true,
          listing: await serializeTeamListing(updated, auth.row.id),
          invites: await getUserTeamForgeInvites(auth.row.id),
        });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    // POST /api/teamforge/:id/leave (teammate leaves the team)
    if (action === "leave" && req.method === "POST") {
      try {
        const existing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        if (!existing) return sendJson(res, 404, { ok: false, error: "Listing not found." });
        if (existing.creator_user_id === auth.row.id) {
          return sendJson(res, 400, { ok: false, error: "Team owners cannot leave their own listing; delete it instead." });
        }
        const leftReq = await db.prepare(
            `UPDATE teamforge_requests SET status = 'left'
             WHERE listing_id = ? AND applicant_user_id = ? AND COALESCE(status, 'pending') = 'accepted'`
          )
          .run(listingId, auth.row.id);
        const leftInv = await db.prepare(
            `UPDATE teamforge_invites SET status = 'left'
             WHERE listing_id = ? AND invitee_user_id = ? AND status = 'accepted'`
          )
          .run(listingId, auth.row.id);
        if (leftReq.changes === 0 && leftInv.changes === 0) {
          return sendJson(res, 404, { ok: false, error: "You are not currently a member of this team." });
        }
        const nextCount = Math.max(1, existing.current_members - 1);
        await db.prepare("UPDATE teamforge_listings SET current_members = ? WHERE id = ?").run(nextCount, listingId);

        if (existing.creator_user_id) {
          await db.prepare(
            `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
             VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
          ).run(
            `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            existing.creator_user_id,
            `${auth.row.name} left ${existing.project}`,
            `${auth.row.name} stepped out of your ${existing.hackathon} squad.`
          );
        }

        const updated = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        sendJson(res, 200, {
          ok: true,
          listing: await serializeTeamListing(updated, auth.row.id),
          invites: await getUserTeamForgeInvites(auth.row.id),
        });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (action === "apply" && req.method === "POST") {
      try {
        const b = await readJsonBody(req);
        const target = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        if (!target) return sendJson(res, 404, { ok: false, error: "Listing not found" });

        // If the user already has a pending invite from the owner, let them join directly without a join request
        const pendingInvite = await db.prepare("SELECT * FROM teamforge_invites WHERE listing_id = ? AND invitee_user_id = ? AND status = 'pending'")
          .get(listingId, auth.row.id);
        if (pendingInvite) {
          if (target.current_members >= target.max_members) {
            return sendJson(res, 400, { ok: false, error: "This team is already full." });
          }
          await db.prepare("UPDATE teamforge_invites SET status = 'accepted' WHERE id = ?").run(pendingInvite.id);
          await db.prepare("UPDATE teamforge_listings SET current_members = ? WHERE id = ?").run(
            Math.min(target.max_members, target.current_members + 1),
            listingId
          );
          if (target.creator_user_id && target.creator_user_id !== auth.row.id) {
            await db.prepare(
              `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
               VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
            ).run(
              `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              target.creator_user_id,
              `${auth.row.name} joined ${target.project} via your invite!`,
              `${auth.row.name} accepted your invitation for ${pendingInvite.role_offered} and joined directly.`
            );
          }
          const updated = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
          sendJson(res, 200, {
            ok: true,
            joinedDirectly: true,
            listing: await serializeTeamListing(updated, auth.row.id),
            invites: await getUserTeamForgeInvites(auth.row.id),
          });
          return;
        }

        const dup = await db.prepare("SELECT id, COALESCE(status, 'pending') AS status FROM teamforge_requests WHERE listing_id = ? AND applicant_user_id = ?")
          .get(listingId, auth.row.id);
        if (!dup) {
          await db.prepare(
            `INSERT INTO teamforge_requests (listing_id, applicant_user_id, applicant_name, role_applied, note, status)
             VALUES (?, ?, ?, ?, ?, 'pending')`
          ).run(
            listingId,
            auth.row.id,
            String(b.name || auth.row.name),
            String(b.role || "Developer"),
            String(b.note || "")
          );
          await db.prepare("UPDATE teamforge_listings SET applicants = applicants + 1 WHERE id = ?").run(listingId);
          if (target.creator_user_id && target.creator_user_id !== auth.row.id) {
            await db.prepare(
              `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
               VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
            ).run(
              `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              target.creator_user_id,
              `New Squad Join Request for ${target.project}`,
              `${b.name || auth.row.name} applied for ${b.role || "Developer"} role.`
            );
          }
        } else if (dup.status !== "pending" && dup.status !== "accepted") {
          await db.prepare(
            `UPDATE teamforge_requests
             SET applicant_name = ?, role_applied = ?, note = ?, status = 'pending', created_at = CURRENT_TIMESTAMP
             WHERE id = ?`
          ).run(
            String(b.name || auth.row.name),
            String(b.role || "Developer"),
            String(b.note || ""),
            dup.id
          );
          await db.prepare("UPDATE teamforge_listings SET applicants = applicants + 1 WHERE id = ?").run(listingId);
          if (target.creator_user_id && target.creator_user_id !== auth.row.id) {
            await db.prepare(
              `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
               VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
            ).run(
              `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              target.creator_user_id,
              `New Squad Join Request for ${target.project}`,
              `${b.name || auth.row.name} re-applied for ${b.role || "Developer"} role.`
            );
          }
        }
        const updated = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        sendJson(res, 200, { ok: true, listing: await serializeTeamListing(updated, auth.row.id) });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (parts[1] === "requests" && parts[3] === "decision" && req.method === "POST") {
      try {
        const reqId = Number(parts[2]);
        const b = await readJsonBody(req);
        const decision = String(b.decision || "").toLowerCase();
        if (decision !== "accept" && decision !== "reject") {
          return sendJson(res, 400, { ok: false, error: "Invalid decision (accept or reject required)." });
        }
        const existing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        if (!existing || existing.creator_user_id !== auth.row.id) {
          return sendJson(res, 403, { ok: false, error: "Not authorized to manage requests for this listing" });
        }
        const reqRow = await db.prepare("SELECT * FROM teamforge_requests WHERE id = ? AND listing_id = ?")
          .get(reqId, listingId);
        if (!reqRow) return sendJson(res, 404, { ok: false, error: "Request not found" });

        const nextStatus = decision === "accept" ? "accepted" : "rejected";
        const prevStatus = String(reqRow.status || "pending");
        await db.prepare("UPDATE teamforge_requests SET status = ? WHERE id = ?").run(nextStatus, reqId);

        if (nextStatus === "accepted" && prevStatus !== "accepted") {
          const nextCount = Math.min(existing.max_members, existing.current_members + 1);
          await db.prepare("UPDATE teamforge_listings SET current_members = ? WHERE id = ?").run(nextCount, listingId);
        } else if (nextStatus === "rejected" && prevStatus === "accepted") {
          const nextCount = Math.max(1, existing.current_members - 1);
          await db.prepare("UPDATE teamforge_listings SET current_members = ? WHERE id = ?").run(nextCount, listingId);
        }

        if (reqRow.applicant_user_id && reqRow.applicant_user_id !== auth.row.id) {
          await db.prepare(
            `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
             VALUES (?, ?, 'team', ?, ?, 'Just now', 'teamforge', 1)`
          ).run(
            `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            reqRow.applicant_user_id,
            decision === "accept" ? `Accepted into ${existing.project}!` : `Squad Update: ${existing.project}`,
            decision === "accept"
              ? `${existing.lead} accepted your request for ${reqRow.role_applied}.`
              : `${existing.lead} declined your join request for ${reqRow.role_applied}.`
          );
        }

        const updated = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        sendJson(res, 200, { ok: true, listing: await serializeTeamListing(updated, auth.row.id) });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (!action && req.method === "PUT") {
      try {
        const b = await readJsonBody(req);
        const existing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        if (!existing || existing.creator_user_id !== auth.row.id) {
          return sendJson(res, 403, { ok: false, error: "Not authorized to edit this listing" });
        }
        const editedTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        await db.prepare(
          `UPDATE teamforge_listings SET
            hackathon = ?, project = ?, lead = ?, current_members = ?, max_members = ?,
            mode = ?, deadline = ?, needed_roles_json = ?, skills_json = ?, description = ?, contact = ?, updated_at = ?
           WHERE id = ?`
        ).run(
          String(b.hackathon || existing.hackathon),
          String(b.project || existing.project),
          String(b.lead || existing.lead),
          Math.max(1, Number(b.currentMembers || existing.current_members)),
          Math.max(1, Number(b.maxMembers || existing.max_members)),
          String(b.mode || existing.mode),
          String(b.deadline || existing.deadline),
          JSON.stringify(Array.isArray(b.neededRoles) ? b.neededRoles : []),
          JSON.stringify(Array.isArray(b.skills) ? b.skills : []),
          String(b.description || existing.description),
          String(b.contact ?? existing.contact),
          editedTime,
          listingId
        );
        const row = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
        sendJson(res, 200, { ok: true, listing: await serializeTeamListing(row, auth.row.id) });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (!action && req.method === "DELETE") {
      const existing = await db.prepare("SELECT * FROM teamforge_listings WHERE id = ?").get(listingId);
      if (!existing || existing.creator_user_id !== auth.row.id) {
        return sendJson(res, 403, { ok: false, error: "Not authorized to delete this listing" });
      }
      await db.prepare("DELETE FROM teamforge_listings WHERE id = ?").run(listingId);
      sendJson(res, 200, { ok: true });
      return;
    }
  }

  // ==================== CONTESTS & PERFORMANCE APIs ====================
  if (urlPath === "/api/contests" && req.method === "GET") {
    const auth = await getAuthUser(req);
    const uid = auth?.row?.id || null;
    await syncAuthorizedLeetCodeContests(false);
    const bundle = await getUserContestBundle(uid);
    const notifications = uid
      ? (await db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 30")
          .all(uid))
          .map((n) => ({
            id: n.id,
            type: n.type,
            title: n.title,
            desc: n.desc,
            time: n.time_label,
            nav: n.nav,
            unread: Boolean(n.unread),
          }))
      : null;
    sendJson(res, 200, {
      ok: true,
      ...bundle,
      sourceInfo: {
        sourceMode: contestSyncState.sourceMode,
        clistConfigured: contestSyncState.clistConfigured,
        lastSyncAt: contestSyncState.lastSyncAt,
      },
      notifications,
    });
    return;
  }

  if (urlPath === "/api/contests/sync" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    await syncAuthorizedLeetCodeContests(true);
    const bundle = await getUserContestBundle(auth.row.id);
    sendJson(res, 200, {
      ok: true,
      ...bundle,
      sourceInfo: {
        sourceMode: contestSyncState.sourceMode,
        clistConfigured: contestSyncState.clistConfigured,
        lastSyncAt: contestSyncState.lastSyncAt,
        lastError: contestSyncState.lastError,
      },
    });
    return;
  }

  if (urlPath === "/api/contests/custom" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const name = String(b.name || "").trim();
      const startTimeMs = Date.parse(String(b.startTime || ""));
      const durationMinutes = Math.max(15, Math.min(600, Number(b.durationMinutes || 90)));
      const officialUrl = String(b.officialUrl || "https://leetcode.com/contest/").trim();
      if (!name || !Number.isFinite(startTimeMs)) {
        return sendJson(res, 400, { ok: false, error: "Contest Name and valid Date/Time are required." });
      }
      if (!/^https:\/\/([a-z0-9-]+\.)?leetcode\.com\//i.test(officialUrl)) {
        return sendJson(res, 400, { ok: false, error: "Official Contest URL must be on https://leetcode.com/." });
      }
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.prepare(
        `INSERT INTO contests (id, name, platform, contest_type, start_time_ms, duration_minutes, official_url, source)
         VALUES (?, ?, 'LeetCode', ?, ?, ?, ?, 'User Submitted')`
      ).run(id, name, String(b.contestType || "Special"), startTimeMs, durationMinutes, officialUrl);
      const bundle = await getUserContestBundle(auth.row.id);
      sendJson(res, 201, { ok: true, id, ...bundle });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/contests/join" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const contestId = String(b.contestId || "").trim();
      const cRow = await db.prepare("SELECT * FROM contests WHERE id = ?").get(contestId);
      if (!cRow) return sendJson(res, 404, { ok: false, error: "Contest not found" });

      const existing = await db.prepare("SELECT * FROM user_contest_tracking WHERE user_id = ? AND contest_id = ?")
        .get(auth.row.id, contestId);
      if (existing) {
        await db.prepare(
          `UPDATE user_contest_tracking SET join_clicked = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
        ).run(existing.id);
      } else {
        await db.prepare(
          `INSERT INTO user_contest_tracking (user_id, contest_id, join_clicked, participation_status)
           VALUES (?, ?, 1, 'Joined')`
        ).run(auth.row.id, contestId);
      }

      const st = getContestStatus(cRow);
      if (st !== "past") {
        await db.prepare(
          `INSERT OR IGNORE INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
           VALUES (?, ?, 'contest', ?, ?, ?, 'arena-contests', 1)`
        ).run(
          `c-join-${auth.row.id}-${contestId}`,
          auth.row.id,
          `Upcoming Contest Reminder: ${cRow.name}`,
          `Join click recorded! ${cRow.name} opens on LeetCode. Submit your result afterwards in My Contests to log participation.`,
          "Contest Joined"
        );
      }

      const bundle = await getUserContestBundle(auth.row.id);
      const notifications = (await db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 30")
        .all(auth.row.id))
        .map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          desc: n.desc,
          time: n.time_label,
          nav: n.nav,
          unread: Boolean(n.unread),
        }));
      sendJson(res, 200, { ok: true, ...bundle, notifications });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/contests/results" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const contestName = String(b.contestName || "").trim();
      const contestDate = String(b.contestDate || "").trim();
      const rankVal = b.rank !== undefined && b.rank !== null && b.rank !== "" ? Number(b.rank) : null;
      const scoreVal = b.score !== undefined && b.score !== null && b.score !== "" ? Number(b.score) : null;
      const problemsSolved = Math.max(0, Math.min(20, Number(b.problemsSolved || 0)));
      const profileUrl = String(b.leetcodeProfileUrl || "").trim();
      const newRating =
        b.newRating !== undefined && b.newRating !== null && b.newRating !== "" ? Number(b.newRating) : null;

      if (!contestName || !contestDate) {
        return sendJson(res, 400, { ok: false, error: "Contest Name and Contest Date are required." });
      }
      if (rankVal !== null && (!Number.isFinite(rankVal) || rankVal < 1)) {
        return sendJson(res, 400, { ok: false, error: "Rank must be a positive number." });
      }
      if (newRating !== null && (!Number.isFinite(newRating) || newRating < 0)) {
        return sendJson(res, 400, { ok: false, error: "Contest Rating must be 0 or higher." });
      }

      let matchedContestId = String(b.contestId || "").trim() || null;
      if (!matchedContestId) {
        const matchRow = await db.prepare("SELECT id FROM contests WHERE LOWER(name) = LOWER(?) LIMIT 1")
          .get(contestName);
        if (matchRow) matchedContestId = matchRow.id;
      }

      const info = await db.prepare(
          `INSERT INTO user_contest_results
            (user_id, contest_id, contest_name, contest_date, rank_val, score_val, problems_solved, leetcode_profile_url, verification_status, rating_after)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Self-Reported / Unverified', ?)`
        )
        .run(
          auth.row.id,
          matchedContestId,
          contestName,
          contestDate,
          rankVal,
          scoreVal,
          problemsSolved,
          profileUrl,
          newRating
        );
      const resultId = info.lastInsertRowid;

      if (matchedContestId) {
        const trExists = await db.prepare("SELECT id FROM user_contest_tracking WHERE user_id = ? AND contest_id = ?")
          .get(auth.row.id, matchedContestId);
        if (trExists) {
          await db.prepare(
            `UPDATE user_contest_tracking
             SET participation_status = 'Participated (Self-Reported)', proof_url = COALESCE(NULLIF(?, ''), proof_url), updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`
          ).run(profileUrl, trExists.id);
        } else {
          await db.prepare(
            `INSERT INTO user_contest_tracking (user_id, contest_id, join_clicked, participation_status, proof_url)
             VALUES (?, ?, 0, 'Participated (Self-Reported)', ?)`
          ).run(auth.row.id, matchedContestId, profileUrl);
        }
      }

      if (newRating !== null && Number.isFinite(newRating)) {
        const lastHist = await db.prepare("SELECT new_rating FROM contest_rating_history WHERE user_id = ? ORDER BY contest_date DESC, id DESC LIMIT 1")
          .get(auth.row.id);
        const prevRating = lastHist ? Number(lastHist.new_rating) : null;
        const delta = prevRating !== null ? Math.round(newRating - prevRating) : 0;
        await db.prepare(
          `INSERT INTO contest_rating_history
            (user_id, result_id, contest_name, contest_date, previous_rating, new_rating, rating_change, verification_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'Self-Reported / Unverified')`
        ).run(auth.row.id, resultId, contestName, contestDate, prevRating, Math.round(newRating), delta);
      }

      await db.prepare(
        `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
         VALUES (?, ?, 'contest', ?, ?, ?, 'arena-contests', 1)`
      ).run(
        `c-saved-${auth.row.id}-${resultId}`,
        auth.row.id,
        `Result Successfully Saved: ${contestName}`,
        `Saved as Self-Reported / Unverified (${rankVal ? `Rank #${rankVal}` : "Unranked"} • ${problemsSolved} solved).`,
        "Just now"
      );

      const bundle = await getUserContestBundle(auth.row.id);
      const notifications = (await db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 30")
        .all(auth.row.id))
        .map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          desc: n.desc,
          time: n.time_label,
          nav: n.nav,
          unread: Boolean(n.unread),
        }));
      sendJson(res, 201, { ok: true, resultId: Number(resultId), ...bundle, notifications });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/contests/results/") && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const rid = Number(urlPath.slice("/api/contests/results/".length));
    const existing = await db.prepare("SELECT * FROM user_contest_results WHERE id = ? AND user_id = ?").get(rid, auth.row.id);
    if (!existing) return sendJson(res, 404, { ok: false, error: "Result not found" });

    await db.prepare("DELETE FROM user_contest_results WHERE id = ? AND user_id = ?").run(rid, auth.row.id);
    if (existing.contest_id) {
      const stillHas = await db.prepare("SELECT 1 FROM user_contest_results WHERE user_id = ? AND contest_id = ?")
        .get(auth.row.id, existing.contest_id);
      if (!stillHas) {
        await db.prepare(
          `UPDATE user_contest_tracking SET participation_status = 'Joined', updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND contest_id = ?`
        ).run(auth.row.id, existing.contest_id);
      }
    }
    const bundle = await getUserContestBundle(auth.row.id);
    sendJson(res, 200, { ok: true, ...bundle });
    return;
  }

  if (urlPath === "/api/notifications/read-all" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    await db.prepare("UPDATE notifications SET unread = 0 WHERE user_id = ?").run(auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath.startsWith("/api/notifications/") && urlPath.endsWith("/read") && req.method === "PATCH") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const nid = decodeURIComponent(urlPath.slice("/api/notifications/".length, -"/read".length));
    await db.prepare("UPDATE notifications SET unread = 0 WHERE id = ? AND user_id = ?").run(nid, auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath === "/api/notifications" && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    await db.prepare("DELETE FROM notifications WHERE user_id = ?").run(auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (urlPath.startsWith("/api/notifications/") && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const nid = decodeURIComponent(urlPath.slice("/api/notifications/".length));
    await db.prepare("DELETE FROM notifications WHERE id = ? AND user_id = ?").run(nid, auth.row.id);
    sendJson(res, 200, { ok: true });
    return;
  }

  // ==================== CODING PLAYGROUND APIs (ISOLATED EXECUTION & WORKSPACE) ====================
  if (urlPath === "/api/playground/execute" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized — please login first." });
    try {
      const b = await readJsonBody(req);
      const language = String(b.language || "javascript").toLowerCase();
      const code = String(b.code || "");
      const stdin = String(b.stdin || "");
      if (!code.trim()) {
        return sendJson(res, 400, { ok: false, error: "Code editor cannot be empty." });
      }
      if (code.length > 100000 || stdin.length > 50000) {
        return sendJson(res, 400, { ok: false, error: "Code or stdin exceeds maximum allowed size limit." });
      }
      const result = await executePlaygroundCodeIsolated({ language, code, stdin });
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 502, {
        ok: false,
        provider: "Execution Sandbox",
        status: "Execution Service Error",
        errorType: "Execution Service Error",
        stdout: "",
        compileError: "",
        runtimeError: err.message || "Isolated code execution service is currently unreachable.",
        executionTimeMs: null,
        memoryKb: null,
      });
    }
    return;
  }

  if (urlPath === "/api/playground/run-tests" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized — please login first." });
    try {
      const b = await readJsonBody(req);
      const language = String(b.language || "javascript").toLowerCase();
      const code = String(b.code || "");
      const challengeId = String(b.challengeId || "").trim();
      const markSolvedOnPass = Boolean(b.markSolvedOnPass);
      const testCases = Array.isArray(b.testCases) ? b.testCases.slice(0, 6) : [];
      if (!code.trim() || !testCases.length) {
        return sendJson(res, 400, { ok: false, error: "Code and at least 1 test case are required." });
      }

      const results = [];
      let compileError = "";
      let provider = "";

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const execRes = await executePlaygroundCodeIsolated({
          language,
          code,
          stdin: String(tc.input || ""),
        });
        provider = execRes.provider;
        if (execRes.compileError) {
          compileError = execRes.compileError;
          results.push({
            idx: i + 1,
            input: String(tc.input || ""),
            expected: String(tc.expected || "").trim(),
            actual: "",
            passed: false,
            error: execRes.compileError,
          });
          break;
        }
        const actualNorm = String(execRes.stdout || "").replace(/\r\n/g, "\n").trim();
        const expectedNorm = String(tc.expected || "").replace(/\r\n/g, "\n").trim();
        const passed = !execRes.runtimeError && actualNorm === expectedNorm;
        results.push({
          idx: i + 1,
          input: String(tc.input || ""),
          expected: expectedNorm,
          actual: execRes.runtimeError ? `Error: ${execRes.runtimeError}` : actualNorm,
          passed,
          error: execRes.runtimeError || "",
        });
      }

      const allPassed = !compileError && results.length === testCases.length && results.every((r) => r.passed);
      if (allPassed && markSolvedOnPass && challengeId) {
        await db.prepare(
          `INSERT INTO playground_challenge_progress (user_id, challenge_id, language)
           VALUES (?, ?, ?)
           ON CONFLICT(user_id, challenge_id) DO UPDATE SET language = excluded.language, solved_at = CURRENT_TIMESTAMP`
        ).run(auth.row.id, challengeId, language);
      }
      const bundle = await getUserPlaygroundBundle(auth.row.id);
      sendJson(res, 200, { ok: true, provider, compileError, allPassed, results, ...bundle });
    } catch (err) {
      sendJson(res, 502, { ok: false, error: err.message || "Failed running test cases." });
    }
    return;
  }

  // ==================== ADVANCED AI MOCK INTERVIEW APIs ====================
  if (urlPath === "/api/interview/dashboard" && req.method === "GET") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    sendJson(res, 200, { ok: true, dashboard: await getUserInterviewDashboard(auth.row.id) });
    return;
  }

  if (urlPath === "/api/interview/company/progress" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const companyId = String(b.companyId || "").trim();
      const checked = Array.isArray(b.checkedItems) ? b.checkedItems : [];
      if (!companyId) return sendJson(res, 400, { ok: false, error: "companyId required" });
      const prog = await getOrInitProgress(auth.row.id);
      const map = safeParseJson(prog.company_progress_json, {});
      map[companyId] = checked;
      await db.prepare("UPDATE user_interview_progress SET company_progress_json = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?")
        .run(JSON.stringify(map), auth.row.id);
      sendJson(res, 200, { ok: true, dashboard: await getUserInterviewDashboard(auth.row.id) });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/interview/preferences" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const prog = await getOrInitProgress(auth.row.id);
      const nextOpt = b.leaderboardOptIn !== undefined ? (b.leaderboardOptIn ? 1 : 0) : prog.leaderboard_opt_in;
      const curPrefs = safeParseJson(prog.notif_prefs_json, {});
      const nextPrefs = b.notifPrefs && typeof b.notifPrefs === "object" ? { ...curPrefs, ...b.notifPrefs } : curPrefs;
      await db.prepare("UPDATE user_interview_progress SET leaderboard_opt_in = ?, notif_prefs_json = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?")
        .run(nextOpt, JSON.stringify(nextPrefs), auth.row.id);
      sendJson(res, 200, { ok: true, dashboard: await getUserInterviewDashboard(auth.row.id) });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/interview/prep-plan" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const planId = `plan-${auth.row.id}`;
      const existing = await db.prepare("SELECT * FROM preparation_plans WHERE id = ? AND user_id = ?").get(planId, auth.row.id);
      if (!existing) return sendJson(res, 404, { ok: false, error: "No preparation plan found yet. Complete an interview first." });
      await db.prepare(
        `UPDATE preparation_plans
         SET daily_tasks_json = ?, weekly_goals_json = ?, revision_checklist_json = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`
      ).run(
        JSON.stringify(Array.isArray(b.dailyTasks) ? b.dailyTasks : safeParseJson(existing.daily_tasks_json, [])),
        JSON.stringify(Array.isArray(b.weeklyGoals) ? b.weeklyGoals : safeParseJson(existing.weekly_goals_json, [])),
        JSON.stringify(Array.isArray(b.revisionChecklist) ? b.revisionChecklist : safeParseJson(existing.revision_checklist_json, [])),
        planId,
        auth.row.id
      );
      sendJson(res, 200, { ok: true, dashboard: await getUserInterviewDashboard(auth.row.id) });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath === "/api/interview/resumes" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    if (!checkRateLimit(auth.row.id, "resume", 10, 600000)) {
      return sendJson(res, 429, { ok: false, error: "Rate limit exceeded for resume uploads. Please wait a few minutes." });
    }
    try {
      const b = await readJsonBody(req, 8 * 1024 * 1024);
      const uploaded = await saveResumeUpload(auth.row.id, { fileName: b.fileName, base64Data: b.base64Data });
      sendJson(res, 201, { ok: true, resume: uploaded, dashboard: await getUserInterviewDashboard(auth.row.id) });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/interview/resumes/") && req.method === "DELETE") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const rid = decodeURIComponent(urlPath.slice("/api/interview/resumes/".length));
    const ok = await deleteUserResume(auth.row.id, rid);
    if (!ok) return sendJson(res, 404, { ok: false, error: "Resume not found" });
    sendJson(res, 200, { ok: true, dashboard: await getUserInterviewDashboard(auth.row.id) });
    return;
  }

  if (urlPath === "/api/interview/sessions" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    if (!checkRateLimit(auth.row.id, "iv-ai", 30, 60000)) {
      return sendJson(res, 429, { ok: false, error: "Too many interview requests. Slow down briefly." });
    }
    try {
      const b = await readJsonBody(req);
      const headerKey = typeof req.headers["x-gemini-key"] === "string" ? req.headers["x-gemini-key"].trim() : "";
      const geminiKey = loadEnvValue("GEMINI_API_KEY") || headerKey;
      const resumeId = b.resumeId ? String(b.resumeId) : null;
      let resumeRow = null;
      if (resumeId) {
        resumeRow = await db.prepare("SELECT * FROM resume_documents WHERE id = ? AND user_id = ?").get(resumeId, auth.row.id);
        if (!resumeRow) return sendJson(res, 404, { ok: false, error: "Selected resume not found." });
      }

      const configId = `cfg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const sessionId = `iv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const numQ = Math.max(1, Math.min(12, Number(b.numQuestions || 5)));

      await db.prepare(
        `INSERT INTO interview_configs
          (id, user_id, job_role, interview_type, difficulty, duration_minutes, experience_level, skills_json, num_questions, language, mode, company_id, custom_topics, interviewer_style, resume_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        configId,
        auth.row.id,
        String(b.jobRole || "Software Engineer"),
        String(b.interviewType || "Technical Interview"),
        String(b.difficulty || "Intermediate"),
        Math.max(5, Math.min(90, Number(b.durationMinutes || 30))),
        String(b.experienceLevel || "Fresher"),
        JSON.stringify(Array.isArray(b.skills) ? b.skills : ["DSA"]),
        numQ,
        String(b.language || "English"),
        String(b.mode || "Text"),
        String(b.companyId || ""),
        String(b.customTopics || ""),
        String(b.interviewerStyle || "Professional"),
        resumeId
      );

      await db.prepare(
        `INSERT INTO interview_sessions (id, user_id, config_id, status, current_q_index, elapsed_seconds)
         VALUES (?, ?, ?, 'in_progress', 0, 0)`
      ).run(sessionId, auth.row.id, configId);

      const cfgRow = await db.prepare("SELECT * FROM interview_configs WHERE id = ?").get(configId);
      const q1 = await generateInterviewQuestion({ geminiKey, configRow: cfgRow, qIndex: 0, resumeRow, priorQA: [] });
      const qId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.prepare(
        `INSERT INTO interview_questions (id, session_id, user_id, q_order, category, question_text, is_followup, coding_problem_json, status)
         VALUES (?, ?, ?, 1, ?, ?, 0, ?, 'active')`
      ).run(qId, sessionId, auth.row.id, q1.category, q1.questionText, q1.codingProblem ? JSON.stringify(q1.codingProblem) : null);

      sendJson(res, 201, {
        ok: true,
        payload: await getReportPayload(auth.row.id, sessionId),
        dashboard: await getUserInterviewDashboard(auth.row.id),
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/interview/sessions/")) {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const rest = urlPath.slice("/api/interview/sessions/".length);
    const parts = rest.split("/").filter(Boolean);
    const sessionId = decodeURIComponent(parts[0] || "");
    const action = parts[1] || "";

    const session = await db.prepare("SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?").get(sessionId, auth.row.id);
    if (!session) return sendJson(res, 404, { ok: false, error: "Interview session not found or access denied." });

    if (!action && req.method === "GET") {
      sendJson(res, 200, { ok: true, payload: await getReportPayload(auth.row.id, sessionId) });
      return;
    }

    if (action === "pause" && req.method === "PATCH") {
      try {
        const b = await readJsonBody(req);
        const nextSt = b.status === "paused" ? "paused" : "in_progress";
        const elapsed = Math.max(0, Number(b.elapsedSeconds ?? session.elapsed_seconds));
        await db.prepare("UPDATE interview_sessions SET status = ?, elapsed_seconds = ? WHERE id = ?").run(nextSt, elapsed, sessionId);
        sendJson(res, 200, { ok: true, status: nextSt, elapsedSeconds: elapsed });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (action === "code-run" && req.method === "POST") {
      if (!checkRateLimit(auth.row.id, "iv-code", 25, 60000)) {
        return sendJson(res, 429, { ok: false, error: "Code execution rate limit reached. Wait a few seconds." });
      }
      try {
        const b = await readJsonBody(req);
        const language = String(b.language || "javascript").toLowerCase();
        const code = String(b.code || "");
        const problemId = String(b.problemId || "");
        const customCases = Array.isArray(b.customCases) ? b.customCases : null;
        const bankProb = INTERVIEW_DSA_BANK.find((p) => p.id === problemId) || INTERVIEW_DSA_BANK[0];
        const testCases = customCases && customCases.length ? customCases.slice(0, 4) : bankProb.testCases;
        if (!code.trim()) return sendJson(res, 400, { ok: false, error: "Code cannot be empty." });

        const results = [];
        let compileError = "";
        let provider = "";
        for (let i = 0; i < testCases.length; i++) {
          const tc = testCases[i];
          const execRes = await executePlaygroundCodeIsolated({ language, code, stdin: String(tc.input || "") });
          provider = execRes.provider;
          if (execRes.compileError) {
            compileError = execRes.compileError;
            results.push({ idx: i + 1, input: String(tc.input || ""), expected: String(tc.expected || "").trim(), actual: "", passed: false, error: execRes.compileError });
            break;
          }
          const actualNorm = String(execRes.stdout || "").replace(/\r\n/g, "\n").trim();
          const expectedNorm = String(tc.expected || "").replace(/\r\n/g, "\n").trim();
          const passed = !execRes.runtimeError && (expectedNorm === "" || actualNorm === expectedNorm);
          results.push({ idx: i + 1, input: String(tc.input || ""), expected: expectedNorm, actual: execRes.runtimeError ? `Error: ${execRes.runtimeError}` : actualNorm, passed, error: execRes.runtimeError || "" });
        }
        sendJson(res, 200, {
          ok: true,
          provider,
          compileError,
          allPassed: !compileError && results.length === testCases.length && results.every((r) => r.passed),
          results,
        });
      } catch (err) {
        sendJson(res, 502, { ok: false, error: err.message });
      }
      return;
    }

    if (action === "answer" && req.method === "POST") {
      if (!checkRateLimit(auth.row.id, "iv-ai", 30, 60000)) {
        return sendJson(res, 429, { ok: false, error: "Rate limit exceeded." });
      }
      try {
        const b = await readJsonBody(req);
        const headerKey = typeof req.headers["x-gemini-key"] === "string" ? req.headers["x-gemini-key"].trim() : "";
        const geminiKey = loadEnvValue("GEMINI_API_KEY") || headerKey;
        const cfgRow = await db.prepare("SELECT * FROM interview_configs WHERE id = ?").get(session.config_id);
        const qRow = await db.prepare("SELECT * FROM interview_questions WHERE id = ? AND session_id = ?").get(String(b.questionId || ""), sessionId);
        if (!qRow) return sendJson(res, 404, { ok: false, error: "Question not found" });

        if (b.elapsedSeconds !== undefined) {
          await db.prepare("UPDATE interview_sessions SET elapsed_seconds = ? WHERE id = ?").run(Math.max(0, Number(b.elapsedSeconds)), sessionId);
        }

        const answerText = String(b.answerText || "").trim();
        const codeText = String(b.codeText || "");
        const codeLanguage = String(b.codeLanguage || "");
        const execResult = b.executionResult || null;
        const archDiagram = String(b.architectureDiagram || "");
        const inputMode = String(b.inputMode || "Text");

        const ansId = `ans-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await db.prepare(
          `INSERT INTO interview_answers (id, question_id, session_id, user_id, answer_text, code_text, code_language, execution_result_json, architecture_diagram, input_mode)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(ansId, qRow.id, sessionId, auth.row.id, answerText, codeText, codeLanguage, execResult ? JSON.stringify(execResult) : null, archDiagram, inputMode);

        await db.prepare("UPDATE interview_questions SET status = 'answered' WHERE id = ?").run(qRow.id);

        const allQs = await db.prepare("SELECT * FROM interview_questions WHERE session_id = ? ORDER BY q_order ASC").all(sessionId);
        const mainCount = allQs.filter((q) => !q.is_followup).length;
        const canFollowUp = !qRow.is_followup && allQs.length < Number(cfgRow.num_questions || 5) + 2;

        const evaluation = await evaluateAndMaybeFollowUp({
          geminiKey,
          configRow: cfgRow,
          questionRow: qRow,
          answerText,
          codeText,
          codeLanguage,
          executionResult: execResult,
          architectureDiagram: archDiagram,
          allowFollowUp: canFollowUp,
        });

        const evId = `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await db.prepare(
          `INSERT INTO interview_evaluations
            (id, answer_id, question_id, session_id, user_id, overall_q_score, scores_json, what_correct, what_missing, what_incorrect, how_to_improve, stronger_example)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          evId,
          ansId,
          qRow.id,
          sessionId,
          auth.row.id,
          evaluation.overallScore,
          JSON.stringify(evaluation.scores || {}),
          evaluation.whatCorrect,
          evaluation.whatMissing,
          evaluation.whatIncorrect,
          evaluation.howToImprove,
          evaluation.strongerExample
        );

        let completed = false;
        if (evaluation.followUpQuestion) {
          const fqId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          await db.prepare(
            `INSERT INTO interview_questions (id, session_id, user_id, q_order, category, question_text, is_followup, status)
             VALUES (?, ?, ?, ?, ?, ?, 1, 'active')`
          ).run(fqId, sessionId, auth.row.id, allQs.length + 1, `${qRow.category} (Follow-Up)`, evaluation.followUpQuestion);
        } else if (mainCount < Number(cfgRow.num_questions || 5)) {
          const resumeRow = cfgRow.resume_id
            ? await db.prepare("SELECT * FROM resume_documents WHERE id = ? AND user_id = ?").get(cfgRow.resume_id, auth.row.id)
            : null;
          const nextQ = await generateInterviewQuestion({
            geminiKey,
            configRow: cfgRow,
            qIndex: mainCount,
            resumeRow,
            priorQA: allQs.map((x) => ({ question: x.question_text })),
          });
          const nqId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          await db.prepare(
            `INSERT INTO interview_questions (id, session_id, user_id, q_order, category, question_text, is_followup, coding_problem_json, status)
             VALUES (?, ?, ?, ?, ?, ?, 0, ?, 'active')`
          ).run(nqId, sessionId, auth.row.id, allQs.length + 1, nextQ.category, nextQ.questionText, nextQ.codingProblem ? JSON.stringify(nextQ.codingProblem) : null);
        } else {
          completed = true;
        }

        if (completed) {
          const repPayload = await finalizeInterviewReport(auth.row.id, sessionId);
          sendJson(res, 200, { ok: true, completed: true, lastEvaluation: evaluation, payload: repPayload, dashboard: await getUserInterviewDashboard(auth.row.id) });
          return;
        }

        sendJson(res, 200, { ok: true, completed: false, lastEvaluation: evaluation, payload: await getReportPayload(auth.row.id, sessionId) });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (action === "skip" && req.method === "POST") {
      try {
        const b = await readJsonBody(req);
        const headerKey = typeof req.headers["x-gemini-key"] === "string" ? req.headers["x-gemini-key"].trim() : "";
        const geminiKey = loadEnvValue("GEMINI_API_KEY") || headerKey;
        const cfgRow = await db.prepare("SELECT * FROM interview_configs WHERE id = ?").get(session.config_id);
        const qRow = await db.prepare("SELECT * FROM interview_questions WHERE id = ? AND session_id = ?").get(String(b.questionId || ""), sessionId);
        if (qRow) await db.prepare("UPDATE interview_questions SET status = 'skipped' WHERE id = ?").run(qRow.id);

        const allQs = await db.prepare("SELECT * FROM interview_questions WHERE session_id = ? ORDER BY q_order ASC").all(sessionId);
        const mainCount = allQs.filter((q) => !q.is_followup).length;
        if (mainCount < Number(cfgRow.num_questions || 5)) {
          const resumeRow = cfgRow.resume_id
            ? await db.prepare("SELECT * FROM resume_documents WHERE id = ? AND user_id = ?").get(cfgRow.resume_id, auth.row.id)
            : null;
          const nextQ = await generateInterviewQuestion({ geminiKey, configRow: cfgRow, qIndex: mainCount, resumeRow, priorQA: allQs.map((x) => ({ question: x.question_text })) });
          const nqId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          await db.prepare(
            `INSERT INTO interview_questions (id, session_id, user_id, q_order, category, question_text, is_followup, coding_problem_json, status)
             VALUES (?, ?, ?, ?, ?, ?, 0, ?, 'active')`
          ).run(nqId, sessionId, auth.row.id, allQs.length + 1, nextQ.category, nextQ.questionText, nextQ.codingProblem ? JSON.stringify(nextQ.codingProblem) : null);
          sendJson(res, 200, { ok: true, completed: false, payload: await getReportPayload(auth.row.id, sessionId) });
        } else {
          const repPayload = await finalizeInterviewReport(auth.row.id, sessionId);
          sendJson(res, 200, { ok: true, completed: true, payload: repPayload, dashboard: await getUserInterviewDashboard(auth.row.id) });
        }
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (action === "finish" && req.method === "POST") {
      try {
        const b = await readJsonBody(req);
        if (b.elapsedSeconds !== undefined) {
          await db.prepare("UPDATE interview_sessions SET elapsed_seconds = ? WHERE id = ?").run(Math.max(0, Number(b.elapsedSeconds)), sessionId);
        }
        const repPayload = await finalizeInterviewReport(auth.row.id, sessionId);
        sendJson(res, 200, { ok: true, completed: true, payload: repPayload, dashboard: await getUserInterviewDashboard(auth.row.id) });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }
  }

  if (urlPath === "/api/playground/workspace" && req.method === "GET") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    sendJson(res, 200, { ok: true, ...await getUserPlaygroundBundle(auth.row.id) });
    return;
  }

  if (urlPath === "/api/playground/programs" && req.method === "POST") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      const title = String(b.title || "").trim() || "Untitled Program";
      const language = String(b.language || "javascript").toLowerCase();
      const files = Array.isArray(b.files) ? b.files : [];
      const isSaved = b.isSaved === false ? 0 : 1;
      const id = `pg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const filesStr = JSON.stringify(files);
      await db.prepare(
        `INSERT INTO playground_programs (id, user_id, title, language, files_json, is_saved)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(id, auth.row.id, title, language, filesStr, isSaved);
      await db.prepare(
        `INSERT INTO playground_versions (program_id, user_id, version_label, language, files_json)
         VALUES (?, ?, 'v1 (Initial Save)', ?, ?)`
      ).run(id, auth.row.id, language, filesStr);
      const bundle = await getUserPlaygroundBundle(auth.row.id);
      const created = bundle.programs.find((p) => p.id === id);
      sendJson(res, 201, { ok: true, program: created, ...bundle });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  if (urlPath.startsWith("/api/playground/programs/")) {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    const rest = urlPath.slice("/api/playground/programs/".length);
    const parts = rest.split("/").filter(Boolean);
    const progId = decodeURIComponent(parts[0] || "");
    const sub = parts[1] || "";

    const existing = await db.prepare("SELECT * FROM playground_programs WHERE id = ? AND user_id = ?")
      .get(progId, auth.row.id);
    if (!existing) return sendJson(res, 404, { ok: false, error: "Program not found or access denied." });

    if (sub === "versions" && req.method === "GET") {
      const rows = await db.prepare("SELECT * FROM playground_versions WHERE program_id = ? AND user_id = ? ORDER BY id DESC LIMIT 25")
        .all(progId, auth.row.id);
      sendJson(res, 200, {
        ok: true,
        versions: rows.map((v) => ({
          id: v.id,
          versionLabel: v.version_label,
          language: v.language,
          files: safeParseJson(v.files_json, []),
          createdAt: v.created_at,
        })),
      });
      return;
    }

    if (!sub && req.method === "PUT") {
      try {
        const b = await readJsonBody(req);
        const nextTitle = b.title !== undefined ? String(b.title).trim() || existing.title : existing.title;
        const nextLang = b.language ? String(b.language).toLowerCase() : existing.language;
        const nextFilesStr = Array.isArray(b.files) ? JSON.stringify(b.files) : existing.files_json;
        const nextSaved = b.isSaved !== undefined ? (b.isSaved ? 1 : 0) : existing.is_saved;

        await db.prepare(
          `UPDATE playground_programs
           SET title = ?, language = ?, files_json = ?, is_saved = ?, last_opened_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
           WHERE id = ? AND user_id = ?`
        ).run(nextTitle, nextLang, nextFilesStr, nextSaved, progId, auth.row.id);

        if (b.saveVersion) {
          const cntRow = await db.prepare("SELECT COUNT(*) AS cnt FROM playground_versions WHERE program_id = ?").get(progId);
          const nextNum = Number(cntRow?.cnt || 0) + 1;
          await db.prepare(
            `INSERT INTO playground_versions (program_id, user_id, version_label, language, files_json)
             VALUES (?, ?, ?, ?, ?)`
          ).run(progId, auth.row.id, String(b.versionLabel || `v${nextNum}`), nextLang, nextFilesStr);
        }

        const bundle = await getUserPlaygroundBundle(auth.row.id);
        const updated = bundle.programs.find((p) => p.id === progId);
        sendJson(res, 200, { ok: true, program: updated, ...bundle });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (!sub && req.method === "DELETE") {
      await db.prepare("DELETE FROM playground_programs WHERE id = ? AND user_id = ?").run(progId, auth.row.id);
      sendJson(res, 200, { ok: true, ...await getUserPlaygroundBundle(auth.row.id) });
      return;
    }
  }

  if (urlPath === "/api/skillpath" && req.method === "PUT") {
    const auth = await getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: "Unauthorized" });
    try {
      const b = await readJsonBody(req);
      await db.prepare(
        `INSERT INTO skillpath_roadmaps (user_id, has_generated, title, level, timeline, modules_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id) DO UPDATE SET
           has_generated = excluded.has_generated,
           title = excluded.title,
           level = excluded.level,
           timeline = excluded.timeline,
           modules_json = excluded.modules_json,
           updated_at = CURRENT_TIMESTAMP`
      ).run(
        auth.row.id,
        b.hasGenerated ? 1 : 0,
        String(b.title || ""),
        String(b.level || "Beginner"),
        String(b.timeline || "4 Weeks"),
        JSON.stringify(Array.isArray(b.modules) ? b.modules : [])
      );
      sendJson(res, 200, { ok: true });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
    return;
  }

  const BLOCKED_FILES = new Set([
    "/api/index.js",
    "/api/index",
    "/server.js",
    "/db.js",
    "/db-postgres.js",
    "/interview-service.js",
    "/schema.postgres.sql",
    "/neon-data-import.sql",
    "/neon.ts",
    "/package.json",
    "/package-lock.json",
    "/vercel.json",
    "/devprep.db",
    "/devprep.db-shm",
    "/devprep.db-wal",
    "/devprep_project_backend_guide.pdf",
  ]);
  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const normalizedRel = path.posix.normalize(safePath);
  const segments = normalizedRel.split("/").filter(Boolean);
  const hasHiddenSegment = segments.some((seg) => seg.startsWith("."));
  let fullPath = path.resolve(ROOT, `.${normalizedRel}`);

  if (
    hasHiddenSegment ||
    BLOCKED_FILES.has(normalizedRel.toLowerCase()) ||
    !(fullPath === ROOT || fullPath.startsWith(ROOT + path.sep))
  ) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  // Support SPA client routes like /coding-arena/practice and their relative asset requests
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    const ext = path.extname(safePath).toLowerCase();
    if (ext) {
      const baseName = path.basename(safePath);
      const rootAsset = path.resolve(ROOT, baseName);
      if (
        !baseName.startsWith(".") &&
        !BLOCKED_FILES.has(`/${baseName.toLowerCase()}`) &&
        rootAsset.startsWith(ROOT + path.sep) &&
        fs.existsSync(rootAsset)
      ) {
        fullPath = rootAsset;
      }
    } else if (!urlPath.startsWith("/api/")) {
      fullPath = path.join(ROOT, "index.html");
    }
  }

  fs.stat(fullPath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const baseName = path.basename(fullPath).toLowerCase();
    const isRootHtml = baseName === "index.html" && path.dirname(fullPath) === ROOT;
    const localVersionedAssets = isRootHtml
      ? ["styles.css", "client.js", "arena-problems.js", "opportunities-data.js", "interview-app.js"]
      : [];
    const assetVersions = {};
    let versionTag = "";
    for (const asset of localVersionedAssets) {
      try {
        const st = fs.statSync(path.join(ROOT, asset));
        const ver = Math.floor(st.mtimeMs).toString(36);
        assetVersions[asset] = ver;
        versionTag += `-${ver}`;
      } catch (_) {}
    }
    const etag = `W/"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}${versionTag}"`;
    const cacheControl =
      baseName === "favicon.svg"
        ? "public, max-age=31536000, immutable"
        : ext === ".html"
          ? "no-cache"
          : [".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico"].includes(ext)
            ? "public, max-age=0, must-revalidate"
            : "no-cache";

    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, { ETag: etag, "Cache-Control": cacheControl });
      res.end();
      return;
    }

    fs.readFile(fullPath, (err, rawData) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }
      let data = rawData;
      if (isRootHtml && Object.keys(assetVersions).length > 0) {
        let html = rawData.toString("utf8");
        for (const [asset, ver] of Object.entries(assetVersions)) {
          const escaped = asset.replace(/\./g, "\\.");
          html = html.replace(
            new RegExp(`(href|src)=["']${escaped}["']`, "g"),
            `$1="${asset}?v=${ver}"`
          );
        }
        data = Buffer.from(html, "utf8");
      }
      const headers = {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": cacheControl,
        ETag: etag,
        "X-Content-Type-Options": "nosniff",
      };
      const compressible = [".html", ".css", ".js", ".svg", ".json"].includes(ext) && data.length >= 1024;
      const acceptEnc = String(req.headers["accept-encoding"] || "");
      if (compressible && acceptEnc.includes("br")) {
        headers["Content-Encoding"] = "br";
        headers.Vary = "Accept-Encoding";
        res.writeHead(200, headers);
        res.end(zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }));
        return;
      }
      if (compressible && acceptEnc.includes("gzip")) {
        headers["Content-Encoding"] = "gzip";
        headers.Vary = "Accept-Encoding";
        res.writeHead(200, headers);
        res.end(zlib.gzipSync(data, { level: 6 }));
        return;
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
}

async function safeHandleRequest(req, res) {
  try {
    await handleRequest(req, res);
  } catch (err) {
    console.error("[DevPrep] Unhandled request error:", err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: err?.message || "Internal server error" });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}

const server = http.createServer(safeHandleRequest);
server.handleRequest = safeHandleRequest;

if (require.main === module) {
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`DevPrep server running at http://localhost:${PORT}`);
  });
}

module.exports = server;
