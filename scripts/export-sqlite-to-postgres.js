#!/usr/bin/env node
// Exports existing local SQLite data (devprep.db) into a Neon/PostgreSQL-ready SQL file.
// Non-destructive: only reads devprep.db and writes neon-data-import.sql.
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const sqlitePath = path.join(__dirname, "..", "devprep.db");
if (!fs.existsSync(sqlitePath)) {
  console.error(`Local SQLite database not found at ${sqlitePath}`);
  process.exit(1);
}
const db = new DatabaseSync(sqlitePath, { readOnly: true });

// Ordered by foreign-key dependencies so imports succeed cleanly on a fresh Postgres DB.
const TABLE_ORDER = [
  "users",
  "sessions",
  "arena_notes",
  "arena_stars",
  "arena_submissions",
  "contests",
  "user_contest_tracking",
  "user_contest_results",
  "contest_rating_history",
  "custom_opportunities",
  "custom_problems",
  "saved_opportunities",
  "teamforge_listings",
  "teamforge_requests",
  "teamforge_invites",
  "notifications",
  "skillpath_roadmaps",
  "playground_programs",
  "playground_versions",
  "playground_challenge_progress",
  "resume_documents",
  "interview_configs",
  "interview_sessions",
  "interview_questions",
  "interview_answers",
  "interview_evaluations",
  "interview_reports",
  "preparation_plans",
  "user_interview_progress",
];

const SERIAL_TABLES = [
  "users",
  "arena_submissions",
  "user_contest_tracking",
  "user_contest_results",
  "contest_rating_history",
  "teamforge_requests",
  "teamforge_invites",
  "playground_versions",
];

function quoteIdent(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`;
}

function sqlLiteral(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "NULL";
  if (typeof val === "bigint") return String(val);
  if (typeof val === "boolean") return val ? "1" : "0";
  const str = String(val).replace(/\0/g, "");
  return `'${str.replace(/'/g, "''")}'`;
}

const outPath = path.join(__dirname, "..", "neon-data-import.sql");
const lines = [
  "-- DevPrep SQLite -> Neon PostgreSQL Data Export",
  `-- Generated: ${new Date().toISOString()}`,
  "-- Prerequisite: run schema.postgres.sql first.",
  "BEGIN;",
  "",
];

let totalRows = 0;

for (const table of TABLE_ORDER) {
  const exists = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?")
    .get(table);
  if (!exists) continue;

  const rows = db.prepare(`SELECT * FROM ${quoteIdent(table)}`).all();
  if (!rows.length) continue;

  const cols = Object.keys(rows[0]);
  const colList = cols.map(quoteIdent).join(", ");
  lines.push(`-- ${table} (${rows.length} rows)`);

  for (const row of rows) {
    const values = cols.map((c) => sqlLiteral(row[c])).join(", ");
    lines.push(`INSERT INTO ${quoteIdent(table)} (${colList}) VALUES (${values}) ON CONFLICT DO NOTHING;`);
  }
  lines.push("");
  totalRows += rows.length;
}

lines.push("-- Reset SERIAL sequences to match imported IDs");
for (const table of SERIAL_TABLES) {
  lines.push(
    `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${quoteIdent(table)}), 0) + 1, false);`
  );
}

lines.push("");
lines.push("COMMIT;");
lines.push("");

fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Exported ${totalRows} rows from devprep.db -> ${outPath}`);
