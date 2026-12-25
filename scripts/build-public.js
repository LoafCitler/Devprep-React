// Copies only public frontend assets into ./public for Vercel static serving,
// so backend source files (server.js, db.js, schema.postgres.sql, etc.) are never exposed.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public");

const PUBLIC_FILES = [
  "index.html",
  "mobile.html",
  "styles.css",
  "client.js",
  "arena-problems.js",
  "opportunities-data.js",
  "interview-app.js",
  "favicon.svg",
];

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const file of PUBLIC_FILES) {
  const src = path.join(ROOT, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required public asset: ${file}`);
  }
  fs.copyFileSync(src, path.join(OUT_DIR, file));
}

console.log(`Copied ${PUBLIC_FILES.length} static assets to ./public`);
