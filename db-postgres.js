// PostgreSQL / Neon connection adapter for Vercel serverless & online deployment.
// Usage: set DATABASE_URL in .env / Vercel Environment Variables and run `npm install`.
const fs = require("fs");
const path = require("path");

let pool = null;
let schemaPromise = null;
let envLoaded = false;

// Load .env / .env.local into process.env without overriding already-set variables (e.g. Vercel/CLI env).
function loadEnvFiles() {
  if (envLoaded) return;
  envLoaded = true;
  for (const name of [".env.local", ".env"]) {
    const envPath = path.join(__dirname, name);
    try {
      if (!fs.existsSync(envPath)) continue;
      const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eq = trimmed.indexOf("=");
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        let val = trimmed.slice(eq + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (key && !(key in process.env)) {
          process.env[key] = val;
        }
      }
    } catch (_) {}
  }
}

loadEnvFiles();

const SERIAL_INSERT_TABLES = new Set([
  "users",
  "arena_submissions",
  "user_contest_tracking",
  "user_contest_results",
  "contest_rating_history",
  "teamforge_requests",
  "teamforge_invites",
  "playground_versions",
]);

function getDatabaseUrl({ direct = false } = {}) {
  const pooled =
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL || "";
  if (direct) {
    return process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || pooled;
  }
  return pooled;
}

function getSslConfig(connectionString) {
  const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
  return isLocal ? false : { rejectUnauthorized: true };
}

function getPool() {
  if (pool) return pool;
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Add your Neon PostgreSQL connection string in .env or Vercel Environment Variables."
    );
  }
  const { Pool } = require("pg");
  pool = new Pool({
    connectionString,
    max: Number(process.env.PG_POOL_MAX || 8),
    ssl: getSslConfig(connectionString),
  });
  return pool;
}

// Convert SQLite-style SQL (`?`, `INSERT OR IGNORE`, `rowid`, unquoted `desc` column) to PostgreSQL.
function convertSqlForPostgres(rawSql, { forInsertReturning = false } = {}) {
  let sql = String(rawSql || "");

  // 1. Strip SQLite-only rowid ordering
  sql = sql.replace(/,\s*(?:[a-zA-Z_][a-zA-Z0-9_]*\.)?rowid\s+(?:ASC|DESC)/gi, "");

  // 2. Convert INSERT OR IGNORE INTO ... -> INSERT INTO ... ON CONFLICT DO NOTHING
  const isOrIgnore = /^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i.test(sql);
  if (isOrIgnore) {
    sql = sql.replace(/^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i, "INSERT INTO");
    if (!/\bON\s+CONFLICT\b/i.test(sql)) {
      sql = sql.replace(/;\s*$/, "") + " ON CONFLICT DO NOTHING";
    }
  }

  // 3. Quote reserved column name `desc` in notifications table
  if (/\bnotifications\b/i.test(sql)) {
    sql = sql.replace(/\(\s*id\s*,\s*user_id\s*,\s*type\s*,\s*title\s*,\s*desc\s*,/i, (m) =>
      m.replace(/\bdesc\b/i, '"desc"')
    );
    sql = sql.replace(/\bSELECT\s+([^;]*?)\bFROM\s+notifications\b/i, (full, cols) =>
      `SELECT ${cols.replace(/(?<!")\bdesc\b(?!")/gi, '"desc"')} FROM notifications`
    );
  }

  // 4. Replace `?` placeholders outside single-quoted literals with `$1, $2, ...`
  let out = "";
  let idx = 1;
  let inSingle = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      if (inSingle && sql[i + 1] === "'") {
        out += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      out += ch;
    } else if (ch === "?" && !inSingle) {
      out += `$${idx++}`;
    } else {
      out += ch;
    }
  }

  // 5. Append RETURNING id on SERIAL table INSERTs (when not already returning & not OR IGNORE)
  if (forInsertReturning && !/\bRETURNING\b/i.test(out)) {
    const m = out.match(/^\s*INSERT\s+INTO\s+"?([a-zA-Z_][a-zA-Z0-9_]*)"?\b/i);
    if (m && SERIAL_INSERT_TABLES.has(m[1].toLowerCase())) {
      out = out.replace(/;\s*$/, "") + " RETURNING id";
    }
  }

  return out;
}

async function query(text, params = []) {
  await ensureSchema();
  return getPool().query(text, params);
}

async function exec(rawSql) {
  return getPool().query(rawSql);
}

async function initSchema() {
  loadEnvFiles();
  // Fast path: skip opening a separate DDL connection & re-running 376 lines of DDL
  // on every Vercel cold start when the schema is already initialized.
  if (getDatabaseUrl()) {
    try {
      const check = await getPool().query("SELECT to_regclass('public.users') AS tbl");
      if (check.rows && check.rows[0] && check.rows[0].tbl) {
        return;
      }
    } catch (_) {
      // Fall through to full schema initialization if check fails.
    }
  }
  const sqlPath = path.join(__dirname, "schema.postgres.sql");
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`PostgreSQL schema file not found at ${sqlPath}`);
  }
  const sql = fs.readFileSync(sqlPath, "utf8");
  // Prefer direct (unpooled) connection for DDL/migrations per Neon best practices.
  const directUrl = getDatabaseUrl({ direct: true });
  if (!directUrl) {
    throw new Error(
      "DATABASE_URL_UNPOOLED / DATABASE_URL is not configured. Add your Neon PostgreSQL connection string in .env or Vercel Environment Variables."
    );
  }
  const { Client } = require("pg");
  const client = new Client({
    connectionString: directUrl,
    ssl: getSslConfig(directUrl),
  });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = initSchema().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

async function withTransaction(fn) {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

function normalizePgRow(row) {
  if (!row || typeof row !== "object") return row;
  for (const key of Object.keys(row)) {
    if (row[key] instanceof Date) {
      row[key] = row[key].toISOString();
    }
  }
  return row;
}

// Drop-in async-compatible wrapper mirroring node:sqlite's db.prepare(sql).get/all/run API
function createPgCompatDb() {
  return {
    isPostgres: true,
    async exec(sql) {
      return ensureSchema().then(() => getPool().query(sql));
    },
    prepare(rawSql) {
      return {
        async get(...params) {
          await ensureSchema();
          const sql = convertSqlForPostgres(rawSql);
          const res = await getPool().query(sql, params);
          return res.rows[0] ? normalizePgRow(res.rows[0]) : undefined;
        },
        async all(...params) {
          await ensureSchema();
          const sql = convertSqlForPostgres(rawSql);
          const res = await getPool().query(sql, params);
          return res.rows.map(normalizePgRow);
        },
        async run(...params) {
          await ensureSchema();
          const sql = convertSqlForPostgres(rawSql, { forInsertReturning: true });
          const res = await getPool().query(sql, params);
          const insertedId =
            res.rows && res.rows[0] && res.rows[0].id !== undefined ? Number(res.rows[0].id) : undefined;
          return {
            changes: res.rowCount || 0,
            lastInsertRowid: insertedId,
          };
        },
      };
    },
  };
}

async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    schemaPromise = null;
  }
}

module.exports = {
  loadEnvFiles,
  getDatabaseUrl,
  getPool,
  query,
  exec,
  initSchema,
  ensureSchema,
  withTransaction,
  convertSqlForPostgres,
  createPgCompatDb,
  closePool,
};
