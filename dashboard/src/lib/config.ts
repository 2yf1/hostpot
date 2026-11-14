import configSource from "../../../hotspot/config.js?raw";
import type { HotspotConfig } from "../types/config";

/**
 * المصدر الوحيد للإعدادات الافتراضية هو ملف القالب الحقيقي hotspot/config.js.
 * نقرأه كنص وننفّذه في كائن window وهمي، حتى لا تتكرر القيم في مكانين
 * ويبقى زر "استعادة الافتراضي" مطابقاً للقالب الفعلي.
 */
function readDefaults(): HotspotConfig {
  const sandbox: { HOTSPOT_CONFIG?: HotspotConfig } = {};
  // eslint-disable-next-line no-new-func
  new Function("window", configSource)(sandbox);
  if (!sandbox.HOTSPOT_CONFIG) {
    throw new Error("تعذر قراءة الإعدادات الافتراضية من hotspot/config.js");
  }
  return sandbox.HOTSPOT_CONFIG;
}

export const defaultConfig: HotspotConfig = readDefaults();

export function cloneConfig(config: HotspotConfig): HotspotConfig {
  return JSON.parse(JSON.stringify(config)) as HotspotConfig;
}

export function createDefaultConfig(): HotspotConfig {
  return cloneConfig(defaultConfig);
}

type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * دمج عميق يحافظ على الإعدادات الافتراضية عند إضافة مفاتيح جديدة
 * في إصدارات لاحقة من config.js بينما LocalStorage يحمل نسخة أقدم.
 */
export function deepMerge<T>(base: T, override: unknown): T {
  if (Array.isArray(base)) {
    return (Array.isArray(override) ? override : base) as T;
  }
  if (isPlainObject(base) && isPlainObject(override)) {
    const result: PlainObject = { ...base };
    for (const key of Object.keys(override)) {
      if (key in base) {
        result[key] = deepMerge((base as PlainObject)[key], override[key]);
      }
    }
    return result as T;
  }
  return (override === undefined ? base : override) as T;
}

export function getByPath(source: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (value, key) =>
        isPlainObject(value) || Array.isArray(value)
          ? (value as Record<string, unknown>)[key]
          : undefined,
      source,
    );
}

export function setByPath<T>(source: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const next: unknown = Array.isArray(source) ? [...source] : { ...source };
  let cursor = next as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    const current = cursor[key];
    cursor[key] = Array.isArray(current) ? [...current] : { ...(current as object) };
    cursor = cursor[key] as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
  return next as T;
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
