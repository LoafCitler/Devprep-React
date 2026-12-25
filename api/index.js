// Vercel Serverless entry point — forwards /api/* requests to DevPrep's HTTP handler.
const server = require("../server");

module.exports = (req, res) => {
  server.emit("request", req, res);
};
