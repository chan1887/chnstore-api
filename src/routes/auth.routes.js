const { ADMIN_EMAIL, ADMIN_PASSWORD } = require("../config/env");
const { sendJson, readJsonBody } = require("../utils/http");
const { signToken } = require("../utils/auth");

async function handleAuthRoutes(req, res, pathname) {
  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await readJsonBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (email !== ADMIN_EMAIL.toLowerCase() || password !== ADMIN_PASSWORD) {
      sendJson(res, 401, { error: "Invalid email or password" });
      return true;
    }

    const token = signToken({ email, role: "admin" });
    sendJson(res, 200, { token, role: "admin", email });
    return true;
  }

  return false;
}

module.exports = handleAuthRoutes;
