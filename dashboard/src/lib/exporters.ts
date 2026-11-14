import JSZip from "jszip";
import type { HotspotConfig } from "../types/config";
import {
  binaryTemplatePaths,
  getBinaryTemplateFiles,
  getTextTemplateFiles,
  templateFileCount,
} from "./templateFiles";

const fileHeader = `/*
 * MikroTik Hotspot — إعدادات القالب
 * ------------------------------------------------------------
 * تم إنشاء هذا الملف من لوحة التحكم.
 * ضعه داخل مجلد Hotspot في الراوتر بجانب login.html.
 *
 * لا يحتوي على أي متغيرات RouterOS بصيغة $(...) لأنه يُنفَّذ
 * في المتصفح بعد أن يعالج الراوتر الصفحة.
 */
`;

/** ينتج محتوى config.js الجاهز للنسخ أو التضمين في الحزمة. */
export function generateConfigFile(config: HotspotConfig): string {
  return `${fileHeader}window.HOTSPOT_CONFIG = ${JSON.stringify(config, null, 2)};\n`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadConfigFile(config: HotspotConfig): void {
  const blob = new Blob([generateConfigFile(config)], {
    type: "text/javascript;charset=utf-8",
  });
  downloadBlob(blob, "config.js");
}

function today(): string {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export interface PackageResult {
  filename: string;
  fileCount: number;
}

/**
 * حزمة ZIP تحتوي القالب كاملاً (صفحات، CSS، JS، صور، xml) مع
 * config.js المولّد من اللوحة. تُفكّ مباشرة داخل مجلد Hotspot.
 */
export async function downloadPackage(
  config: HotspotConfig,
): Promise<PackageResult> {
  const zip = new JSZip();
  const textFiles = getTextTemplateFiles();
  const binaryFiles = await getBinaryTemplateFiles();

  for (const file of textFiles) {
    if (file.path === "config.js") continue;
    zip.file(file.path, file.content as string);
  }
  for (const file of binaryFiles) {
    zip.file(file.path, file.content as Uint8Array);
  }
  zip.file("config.js", generateConfigFile(config));

  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
  const filename = `hotspot-package-${today()}.zip`;
  downloadBlob(blob, filename);
  return {
    filename,
    fileCount: templateFileCount(),
  };
}

/** قائمة أسماء الملفات لعرضها في صفحة التصدير. */
export function listTemplatePaths(): string[] {
  return [
    ...getTextTemplateFiles().map((file) => file.path),
    ...binaryTemplatePaths(),
  ].sort((a, b) => a.localeCompare(b));
}
