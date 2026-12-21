const fs = require("node:fs");
const path = require("node:path");
const { sendJson } = require("../utils/http");
const handleItemsRoutes = require("./items.routes");
const handleProductsRoutes = require("./products.routes");
const handleAuthRoutes = require("./auth.routes");
const handleOrdersRoutes = require("./orders.routes");

async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  const htmlHeaders = {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' https: data:; connect-src 'self' http://localhost:3000;",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  };

  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    const filePath = path.join(__dirname, "../../public/index.html");
    const html = fs.readFileSync(filePath, "utf8");
    res.writeHead(200, htmlHeaders);
    return res.end(html);
  }

  if (req.method === "GET" && (pathname === "/buy" || pathname === "/buy.html")) {
    const filePath = path.join(__dirname, "../../public/buy.html");
    const html = fs.readFileSync(filePath, "utf8");
    res.writeHead(200, {
      ...htmlHeaders,
      "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' https: data:; connect-src 'self' http://localhost:3000;",
    });
    return res.end(html);
  }

  if (req.method === "GET" && (pathname === "/detail" || pathname === "/detail.html")) {
    const filePath = path.join(__dirname, "../../public/detail.html");
    const html = fs.readFileSync(filePath, "utf8");
    res.writeHead(200, {
      ...htmlHeaders,
      "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' https: data:; connect-src 'self' http://localhost:3000;",
    });
    return res.end(html);
  }

  if (req.method === "GET" && (pathname === "/admin" || pathname === "/admin.html")) {
    const filePath = path.join(__dirname, "../../public/admin.html");
    const html = fs.readFileSync(filePath, "utf8");
    res.writeHead(200, {
      ...htmlHeaders,
      "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' https: data:; connect-src 'self' http://localhost:3000;",
    });
    return res.end(html);
  }

  if (req.method === "GET" && (pathname === "/builder" || pathname === "/builder.html")) {
    const filePath = path.join(__dirname, "../../public/builder.html");
    const html = fs.readFileSync(filePath, "utf8");
    res.writeHead(200, {
      ...htmlHeaders,
      "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' https: data:; connect-src 'self' http://localhost:3000;",
    });
    return res.end(html);
  }

  if (req.method === "GET" && (pathname === "/styles.css" || pathname === "/app.js")) {
    const fileName = pathname.slice(1);
    const filePath = path.join(__dirname, "../../public", fileName);
    if (fs.existsSync(filePath)) {
      const mimeTypes = {
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
      };
      res.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(fileName)] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      return fs.createReadStream(filePath).pipe(res);
    }
    return sendJson(res, 404, { error: "Asset not found" });
  }

  if (req.method === "GET" && pathname.startsWith("/images/")) {
    const fileName = path.basename(pathname);
    const filePath = path.join(__dirname, "../../public/images", fileName);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(fileName).toLowerCase();
      const mimeTypes = {
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
      };
      res.writeHead(200, {
        "Content-Type": mimeTypes[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=86400",
      });
      return fs.createReadStream(filePath).pipe(res);
    }
    return sendJson(res, 404, { error: "Image not found" });
  }

  if (req.method === "GET" && pathname === "/health") {
    return sendJson(res, 200, { status: "ok" });
  }

  if (req.method === "GET" && pathname === "/api/menu") {
    return sendJson(res, 200, [
      { id: "all", label: "All Products", filter: "all" },
      { id: "instock", label: "In Stock", filter: "instock" },
      { id: "deals", label: "Deals", filter: "deals" },
      { id: "outstock", label: "Out of Stock", filter: "outstock" },
    ]);
  }

  if (req.method === "GET" && pathname === "/api/gift") {
    const hourBucket = Math.floor(Date.now() / (60 * 60 * 1000));
    const tiers = [10, 15, 20, 25, 30, 40, 50, 75, 100];
    const discountPercent = tiers[hourBucket % tiers.length];
    const code = `XMAS${discountPercent}`;
    const nextDropAt = (hourBucket + 1) * 60 * 60 * 1000;
    return sendJson(res, 200, { code, discountPercent, hourBucket, nextDropAt });
  }

  if (req.method === "POST" && pathname === "/api/gift/validate") {
    const { readJsonBody } = require("../utils/http");
    const body = await readJsonBody(req);
    const inputCode = String(body.code || "").trim().toUpperCase();
    const hourBucket = Math.floor(Date.now() / (60 * 60 * 1000));
    const tiers = [10, 15, 20, 25, 30, 40, 50, 75, 100];
    const activePercent = tiers[hourBucket % tiers.length];
    const activeCode = `XMAS${activePercent}`;
    if (inputCode === activeCode) {
      return sendJson(res, 200, { valid: true, code: activeCode, discountPercent: activePercent });
    }
    return sendJson(res, 400, { valid: false, error: "Invalid or expired gift code" });
  }

  if (await handleAuthRoutes(req, res, pathname)) return;
  if (await handleOrdersRoutes(req, res, pathname)) return;
  if (await handleItemsRoutes(req, res, pathname)) return;
  if (await handleProductsRoutes(req, res, pathname)) return;

  return sendJson(res, 404, { error: "Route not found" });
}

module.exports = router;
