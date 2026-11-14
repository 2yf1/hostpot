const rawModules = import.meta.glob(
  "../../../hotspot/**/*.{html,css,js,json,txt,svg,xsd}",
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

/**
 * الأصول الثنائية (favicon + خطوط Cairo) تُدار عبر Vite كروابط أصول،
 * ثم تُقرأ عند التصدير. لا يوجد أي اتصال بالإنترنت.
 */
const binaryModules = import.meta.glob(
  "../../../hotspot/**/*.{woff2,ico}",
  { query: "?url", import: "default", eager: true },
) as Record<string, string>;

const prefix = "../../../hotspot/";

export interface TemplateFile {
  /** مسار نسبي داخل مجلد Hotspot، مثل css/style.css */
  path: string;
  content: string | Uint8Array;
}

function toRelative(key: string): string {
  return key.replace(prefix, "");
}

/** كل ملفات القالب النصية كما هي على القرص. */
export function getTextTemplateFiles(): TemplateFile[] {
  return Object.entries(rawModules).map(([key, content]) => ({
    path: toRelative(key),
    content,
  }));
}

/** أسماء ومسارات الملفات الثنائية دون قراءتها (للعرض والعدّ). */
export function binaryTemplatePaths(): string[] {
  return Object.keys(binaryModules).map(toRelative).sort();
}

/** ملفات ثنائية (favicon.ico وخطوط WOFF2) تُقرأ كـ ArrayBuffer. */
export async function getBinaryTemplateFiles(): Promise<TemplateFile[]> {
  return Promise.all(
    Object.entries(binaryModules).map(async ([key, url]) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`تعذر قراءة الملف الثنائي ${toRelative(key)}`);
      }
      const buffer = await response.arrayBuffer();
      return { path: toRelative(key), content: new Uint8Array(buffer) };
    }),
  );
}

export function templateFileCount(): number {
  return Object.keys(rawModules).length + Object.keys(binaryModules).length;
}
