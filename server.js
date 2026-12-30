const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/api/state" && req.method === "GET") {
    if (!fs.existsSync(DB_FILE)) {
      return sendJson(res, 404, { error: "Belum ada state tersimpan" });
    }
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(content);
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (urlPath === "/api/state" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const parsed = JSON.parse(body);
        ensureDataDir();
        const toSave = {
          entries: Array.isArray(parsed.entries) ? parsed.entries : [],
          loginLogs: Array.isArray(parsed.loginLogs) ? parsed.loginLogs : []
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(toSave, null, 2), "utf-8");
        return sendJson(res, 200, { ok: true });
      } catch (err) {
        return sendJson(res, 400, { error: "JSON tidak valid" });
      }
    });
    return;
  }

  if (path.extname(urlPath).toLowerCase() === ".docx") {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("File tidak ditemukan");
  }

  const safePath = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const fullPath = path.resolve(ROOT_DIR, safePath);
  if (!fullPath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("File tidak ditemukan");
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`SIPENDATA Prototype server berjalan di http://localhost:${PORT}`);
});
