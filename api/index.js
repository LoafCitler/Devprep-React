// Vercel Serverless entry point — forwards /api/* requests to DevPrep's HTTP handler.
let server = null;
let loadError = null;

try {
  server = require("../server");
} catch (err) {
  loadError = err;
  console.error("[DevPrep] Failed to initialize server:", err);
}

function normalizeVercelApiUrl(req) {
  const rawUrl = req.url || "/";
  const qIdx = rawUrl.indexOf("?");
  const pathname = qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx);
  const search = qIdx === -1 ? "" : rawUrl.slice(qIdx + 1);
  const params = new URLSearchParams(search);
  const matched = params.get("__path");
  params.delete("__path");
  const rest = params.toString();

  // Case 1: Vercel preserved the original /api/<route> path.
  if (pathname.startsWith("/api/") && pathname !== "/api/index.js" && pathname !== "/api/index") {
    return rest ? `${pathname}?${rest}` : pathname;
  }

  // Case 2: Rewrite passed the original path in ?__path=...
  if (matched) {
    const cleanPath = matched.startsWith("/") ? matched : `/api/${matched}`;
    return rest ? `${cleanPath}?${rest}` : cleanPath;
  }

  // Case 3: Fall back to Vercel forwarding headers.
  const headerPath =
    req.headers?.["x-vercel-original-path"] ||
    req.headers?.["x-invoke-path"] ||
    req.headers?.["x-matched-path"] ||
    "";
  if (
    typeof headerPath === "string" &&
    headerPath.startsWith("/api/") &&
    headerPath !== "/api/index.js" &&
    headerPath !== "/api/index"
  ) {
    const cleanHeaderPath = headerPath.split("?")[0];
    return rest ? `${cleanHeaderPath}?${rest}` : cleanHeaderPath;
  }

  return rest ? `${pathname}?${rest}` : pathname;
}

module.exports = async (req, res) => {
  if (loadError) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(
      JSON.stringify({
        ok: false,
        error: "Server initialization failed",
        detail: loadError?.message || String(loadError),
      })
    );
    return;
  }

  req.url = normalizeVercelApiUrl(req);

  try {
    if (typeof server.handleRequest === "function") {
      await server.handleRequest(req, res);
    } else {
      server.emit("request", req, res);
    }
  } catch (err) {
    console.error("[DevPrep] Unhandled handler error:", err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ ok: false, error: err?.message || "Internal server error" }));
    } else if (!res.writableEnded) {
      res.end();
    }
  }
};
