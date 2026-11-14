import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/** مجلد البيانات المحلي داخل لوحة التحكم (غير مرفوع إلى Git). */
export const DATA_DIR = path.join(here, "..", "data");

/** ملف القوالب الوحيد: كل القوالب + المسودة الحالية. */
export const DATA_FILE = path.join(DATA_DIR, "templates.json");

const SCHEMA_VERSION = 1;
const MAX_BODY_BYTES = 80 * 1024 * 1024; // 80MB لاستيعاب صور الإعلانات Data URL

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * يتحقق من شكل الحالة القادمة من المتصفح قبل كتابتها، حتى لا يُفسد
 * ملف القوالب بسبب طلب ناقص أو تالف.
 */
export function normalizeState(value) {
  if (!isObject(value)) {
    throw new Error("صيغة ملف القوالب غير صحيحة");
  }
  const templates = Array.isArray(value.templates)
    ? value.templates.filter(isObject)
    : [];
  const activeTemplateId =
    typeof value.activeTemplateId === "string" &&
    templates.some((template) => template.id === value.activeTemplateId)
      ? value.activeTemplateId
      : null;

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt:
      typeof value.updatedAt === "number" && Number.isFinite(value.updatedAt)
        ? value.updatedAt
        : Date.now(),
    activeTemplateId,
    templates,
    draft: isObject(value.draft) ? value.draft : null,
  };
}

/** يقرأ ملف القوالب. يعيد `{ exists: false }` إذا لم يُنشأ بعد. */
export async function readStateFile() {
  let text;
  try {
    text = await fs.readFile(DATA_FILE, "utf8");
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return { exists: false };
    }
    throw error;
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      "ملف القوالب تالف (JSON غير صالح). أصلحه أو احذفه قبل المتابعة.",
    );
  }

  return { exists: true, state: normalizeState(parsed) };
}

/** كتابة ذرية: ملف مؤقت ثم استبدال، حتى لا يبقى الملف نصف مكتوب. */
export async function writeStateFile(value) {
  const state = normalizeState(value);
  await fs.mkdir(DATA_DIR, { recursive: true });
  const text = `${JSON.stringify(state, null, 2)}\n`;
  const tempFile = `${DATA_FILE}.tmp`;

  await fs.writeFile(tempFile, text, "utf8");
  try {
    await fs.rename(tempFile, DATA_FILE);
  } catch {
    // بعض أنظمة ويندوز ترفض الاستبدال أحياناً؛ الكتابة المباشرة بديل آمن.
    await fs.writeFile(DATA_FILE, text, "utf8");
    await fs.unlink(tempFile).catch(() => undefined);
  }
  return state;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("حجم البيانات أكبر من الحد المسموح"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

/**
 * معالج HTTP مشترك بين Vite (تطوير/معاينة) وخادم الإنتاج.
 * المسارات:
 *   GET /api/state  → { exists, state? }
 *   PUT /api/state  → حفظ الحالة كاملة
 *   POST /api/state → نفس الحفظ (يُستخدم مع sendBeacon عند إغلاق الصفحة)
 */
export async function templatesApi(req, res, next) {
  const url = new URL(req.url || "/", "http://localhost");
  if (url.pathname !== "/api/state") {
    next();
    return;
  }

  try {
    if (req.method === "GET" || req.method === "HEAD") {
      const result = await readStateFile();
      sendJson(res, 200, result);
      return;
    }

    if (req.method === "PUT" || req.method === "POST") {
      const raw = await readBody(req);
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        sendJson(res, 400, { error: "البيانات المرسلة ليست JSON صالحاً" });
        return;
      }
      const state = await writeStateFile(parsed);
      sendJson(res, 200, { ok: true, updatedAt: state.updatedAt });
      return;
    }

    res.setHeader("Allow", "GET, PUT, POST");
    sendJson(res, 405, { error: "طريقة الطلب غير مدعومة" });
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : "خطأ غير متوقع",
    });
  }
}
