// Copies only public frontend assets into ./public for Vercel static serving,
// so backend source files (server.js, db.js, schema.postgres.sql, etc.) are never exposed.
const crypto = require("crypto");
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

const VERSIONED_ASSETS = [
  "styles.css",
  "client.js",
  "arena-problems.js",
  "opportunities-data.js",
  "interview-app.js",
];

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const hashes = {};
for (const file of PUBLIC_FILES) {
  const src = path.join(ROOT, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required public asset: ${file}`);
  }
  const dest = path.join(OUT_DIR, file);
  fs.copyFileSync(src, dest);
  if (VERSIONED_ASSETS.includes(file)) {
    hashes[file] = crypto
      .createHash("sha256")
      .update(fs.readFileSync(src))
      .digest("hex")
      .slice(0, 8);
  }
}

// Bust mobile browser caches (e.g. Opera Mobile) whenever CSS/JS changes.
const outIndexPath = path.join(OUT_DIR, "index.html");
let indexHtml = fs.readFileSync(outIndexPath, "utf8");
for (const [asset, hash] of Object.entries(hashes)) {
  const escaped = asset.replace(/\./g, "\\.");
  indexHtml = indexHtml.replace(
    new RegExp(`(href|src)=["']${escaped}["']`, "g"),
    `$1="${asset}?v=${hash}"`
  );
}
fs.writeFileSync(outIndexPath, indexHtml, "utf8");

console.log(`Copied ${PUBLIC_FILES.length} static assets to ./public (cache-busted ${VERSIONED_ASSETS.length} assets)`);
