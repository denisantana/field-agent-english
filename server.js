#!/usr/bin/env node
/* =====================================================================
   Field Agent — static host + visit counter (zero dependencies).

   Usage:
     TG_BOT_TOKEN=123:abc TG_CHAT_ID=456 node server.js
     PORT=8080 node server.js          # telegram optional; visit still counted

   Endpoints:
     GET  /*            static files (index.html, styles.css, app.js, ...)
     POST /api/visit    {visitorId, environment, product} -> dedupes, counts,
                        sends one Telegram message per NEW visitor
     GET  /api/visits   {unique, total} for your own checks
   ===================================================================== */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 8080);
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "visitors.json");
const TG_TOKEN = process.env.TG_BOT_TOKEN || "";
const TG_CHAT = process.env.TG_CHAT_ID || "";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

/** @type {{ visitors: string[], hits: number }} */
let store = { visitors: [], hits: 0 };
try {
  if (fs.existsSync(DATA_FILE)) store = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
} catch (err) {
  console.warn("[visit] could not read store, starting fresh:", err.message);
}

function saveStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store));
  } catch (err) {
    console.warn("[visit] could not persist store:", err.message);
  }
}

function notifyTelegram(text) {
  if (!TG_TOKEN || !TG_CHAT) return;
  const url = `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`;
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TG_CHAT, text: text })
  }).then(res => {
    if (!res.ok) console.warn("[telegram] send failed:", res.status);
  }).catch(err => console.warn("[telegram] send failed:", err.message));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", chunk => {
      data += chunk;
      if (data.length > 4096) req.destroy(); // payloads are tiny; cap abuse
    });
    req.on("end", () => resolve(data));
    req.on("error", () => resolve(""));
  });
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body);
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  let filePath = path.normalize(path.join(ROOT, urlPath === "/" ? "index.html" : urlPath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
}

let COMMIT_SHA = process.env.GIT_SHA || "unknown";
try {
  COMMIT_SHA = require("child_process")
    .execSync("git rev-parse --short HEAD", { cwd: ROOT })
    .toString()
    .trim();
} catch (err) {
  // not a git checkout (e.g. local dev copy) — keep env/unknown
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/api/health") {
    return sendJson(res, 200, { ok: true, sha: COMMIT_SHA, uptime: Math.round(process.uptime()) });
  }

  if (req.method === "POST" && req.url === "/api/visit") {
    const raw = await readBody(req);
    let payload = {};
    try {
      payload = JSON.parse(raw || "{}");
    } catch (err) {
      return sendJson(res, 400, { ok: false });
    }
    const visitorId = String(payload.visitorId || "").slice(0, 80);
    if (!visitorId) return sendJson(res, 400, { ok: false });

    store.hits += 1;
    const isNew = !store.visitors.includes(visitorId);
    if (isNew) {
      store.visitors.push(visitorId);
      const env = String(payload.environment || "Workplace");
      const product = String(payload.product || "Field Agent");
      notifyTelegram(
        `🎯 New visitor on ${product}\n` +
        `Environment: ${env}\n` +
        `Unique visitors: ${store.visitors.length} (hits: ${store.hits})`
      );
      console.log(`[visit] new visitor ${visitorId.slice(0, 8)}... — total unique: ${store.visitors.length}`);
    }
    saveStore();
    return sendJson(res, 200, { ok: true, isNew: isNew });
  }

  if (req.method === "GET" && req.url === "/api/visits") {
    return sendJson(res, 200, { unique: store.visitors.length, hits: store.hits });
  }

  if (req.method === "GET" || req.method === "HEAD") {
    return serveStatic(req, res);
  }

  res.writeHead(405);
  res.end("Method not allowed");
});

server.listen(PORT, () => {
  console.log(`Field Agent running at http://localhost:${PORT}`);
  if (!TG_TOKEN || !TG_CHAT) {
    console.log("Telegram disabled (set TG_BOT_TOKEN and TG_CHAT_ID to enable).");
  }
});
