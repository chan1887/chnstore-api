const http = require("node:http");
const router = require("./routes");
const { sendJson } = require("./utils/http");

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    return res.end();
  }

  try {
    await router(req, res);
  } catch (err) {
    if (err.message === "Invalid JSON") {
      return sendJson(res, 400, { error: "Invalid JSON body" });
    }
    if (err.message === "Payload too large") {
      return sendJson(res, 413, { error: "Request body exceeds 1 MB limit" });
    }
    console.error(err);
    return sendJson(res, 500, { error: "Internal server error" });
  }
});

module.exports = server;
