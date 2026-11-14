import type { DashboardFileState } from "../types/config";

const API_URL = "/api/state";

export type FileReadResult =
  | { status: "missing" }
  | { status: "ok"; state: DashboardFileState }
  | { status: "unavailable"; message: string };

export interface FileWriteResult {
  ok: boolean;
  message?: string;
}

function isJson(response: Response): boolean {
  return (response.headers.get("content-type") ?? "").includes(
    "application/json",
  );
}

/**
 * يقرأ ملف القوالب من خادم اللوحة المحلي.
 * `missing` تعني أن الخادم متاح لكن الملف لم يُنشأ بعد (أول تشغيل).
 * `unavailable` تعني أن اللوحة تُقدَّم كملفات ثابتة بلا خادم حفظ.
 */
export async function readStateFile(): Promise<FileReadResult> {
  try {
    const response = await fetch(API_URL, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    // خادم ثابت يعيد index.html بدل JSON: الحفظ في الملف غير متاح.
    if (!isJson(response)) {
      return {
        status: "unavailable",
        message:
          "خادم حفظ القوالب غير متاح. شغّل اللوحة عبر npm run dev أو npm start لتفعيل الحفظ في الملف.",
      };
    }

    const payload = (await response.json()) as {
      exists?: boolean;
      state?: DashboardFileState;
      error?: string;
    };

    if (!response.ok) {
      return {
        status: "unavailable",
        message: payload.error || "تعذر قراءة ملف القوالب",
      };
    }

    if (payload.exists === false) {
      return { status: "missing" };
    }

    if (!payload.state || !Array.isArray(payload.state.templates)) {
      return {
        status: "unavailable",
        message: "ملف القوالب لا يحتوي بيانات صالحة",
      };
    }

    return { status: "ok", state: payload.state };
  } catch {
    return {
      status: "unavailable",
      message:
        "تعذر الاتصال بخادم حفظ القوالب. شغّل اللوحة عبر npm run dev أو npm start لتفعيل الحفظ في الملف.",
    };
  }
}

/** يكتب الحالة كاملة إلى dashboard/data/templates.json. */
export async function writeStateFile(
  state: DashboardFileState,
): Promise<FileWriteResult> {
  try {
    const response = await fetch(API_URL, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });

    if (!isJson(response)) {
      return {
        ok: false,
        message: "خادم حفظ القوالب غير متاح",
      };
    }

    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      return { ok: false, message: payload.error || "تعذر حفظ ملف القوالب" };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: "تعذر الاتصال بخادم حفظ القوالب",
    };
  }
}

/** حفظ أخير عند إغلاق الصفحة قبل أن ينتهي مؤقت الحفظ التلقائي. */
export function sendStateBeacon(state: DashboardFileState): void {
  try {
    const blob = new Blob([JSON.stringify(state)], {
      type: "application/json",
    });
    navigator.sendBeacon(API_URL, blob);
  } catch {
    // لا يمكن فعل شيء عند إغلاق الصفحة.
  }
}
