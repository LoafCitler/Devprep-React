// Vercel Serverless entry point — forwards /api/* requests to DevPrep's HTTP handler.
let server = null;
let loadError = null;

try {
  server = require("../server");
} catch (err) {
  loadError = err;
  console.error("[DevPrep] Failed to initialize server:", err);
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
