import { promises as fs } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DATA_FILE, templatesApi } from "./templateStore.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(here, "..", "dist");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function sendText(res, status, text) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end(text);
}

async function sendFile(res, filePath) {
  try {
    const content = await fs.readFile(filePath);
    res.statusCode = 200;
    res.setHeader(
      "Content-Type",
      mimeTypes[path.extname(filePath).toLowerCase()] ||
        "application/octet-stream",
    );
    res.end(content);
  } catch {
    sendText(res, 404, "الملف غير موجود");
  }
}

async function serveDashboard(req, res) {
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(req.url || "/", `http://${req.headers.host || "localhost"}`)
        .pathname,
    );
  } catch {
    sendText(res, 400, "مسار غير صالح");
    return;
  }

  if (pathname === "/") pathname = "/index.html";

  const target = path.resolve(distDir, `.${pathname}`);
  const indexFile = path.join(distDir, "index.html");

  // منع الخروج عن مجلد dist عبر مسارات مثل ../../.
  if (target !== indexFile && !target.startsWith(`${distDir}${path.sep}`)) {
    sendText(res, 403, "غير مسموح");
    return;
  }

  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) {
      await sendFile(res, path.join(target, "index.html"));
      return;
    }
    await sendFile(res, target);
  } catch {
    // SPA fallback: أي مسار غير موجود يعود إلى index.html.
    try {
      await fs.access(indexFile);
      await sendFile(res, indexFile);
    } catch {
      sendText(
        res,
        503,
        "مجلد dist غير موجود. شغّل npm run build أولاً ثم npm start.",
      );
    }
  }
}

const server = http.createServer((req, res) => {
  if (req.url && req.url.startsWith("/api/")) {
    void templatesApi(req, res, () => {
      sendText(res, 404, "المسار غير موجود");
    });
    return;
  }
  void serveDashboard(req, res);
});

server.on("error", (error) => {
  if (error && error.code === "EADDRINUSE") {
    console.error(
      `المنفذ ${port} مستخدم بالفعل. أغلق النسخة الأخرى أو شغّل: PORT=4174 npm start`,
    );
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`لوحة التحكم تعمل على: http://${host}:${port}`);
  console.log(`ملف القوالب: ${DATA_FILE}`);
});
