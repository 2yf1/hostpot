import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { HotspotConfig, SavedTemplate } from "../types/config";
import {
  cloneConfig,
  createDefaultConfig,
  deepMerge,
  setByPath,
} from "./config";

interface DashboardState {
  config: HotspotConfig;
  lastSaved: number | null;
  templates: SavedTemplate[];
  activeTemplateId: string | null;
  update: (path: string, value: unknown) => void;
  reset: () => void;
  markSaved: () => void;
  createTemplate: (name: string) => string | null;
  loadTemplate: (id: string) => boolean;
  updateTemplateFromCurrent: (id: string) => boolean;
  renameTemplate: (id: string, name: string) => void;
  duplicateTemplate: (id: string) => string | null;
  deleteTemplate: (id: string) => void;
  detachTemplate: () => void;
}

const STORAGE_KEY = "fikrsoft-hotspot-dashboard-v2";

/**
 * يمنع امتلاء مساحة المتصفح (بسبب صور الإعلانات داخل القوالب) من كسر اللوحة:
 * يفشل الحفظ بهدوء ويُطلق حدثاً تعرضه الواجهة كتنبيه واضح.
 */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      try {
        window.dispatchEvent(new Event("fikrsoft-storage-full"));
      } catch {
        // لا شيء إضافي يمكن فعله.
      }
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // تجاهل.
    }
  },
};

function newTemplateId(): string {
  return `tpl_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function sanitizeTemplates(value: unknown): SavedTemplate[] {
  if (!Array.isArray(value)) return [];
  const result: SavedTemplate[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const template = item as Partial<SavedTemplate>;
    if (
      typeof template.id !== "string" ||
      typeof template.name !== "string" ||
      !template.config ||
      typeof template.config !== "object"
    ) {
      continue;
    }
    const createdAt =
      typeof template.createdAt === "number" ? template.createdAt : Date.now();
    const updatedAt =
      typeof template.updatedAt === "number" ? template.updatedAt : createdAt;
    result.push({
      id: template.id,
      name: template.name,
      createdAt,
      updatedAt,
      // دمج مع الافتراضيات حتى تعمل القوالب المحفوظة بنسخة أقدم بعد أي تحديث.
      config: deepMerge(createDefaultConfig(), template.config),
    });
  }
  return result;
}

export const useConfigStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      config: createDefaultConfig(),
      lastSaved: null,
      templates: [],
      activeTemplateId: null,

      // كل تعديل يُحدِّث القالب النشط تلقائياً، فلا يحتاج المستخدم
      // إلى حفظ يدوي ولا يفقد التعديلات عند التنقل بين الصفحات.
      update: (path, value) =>
        set((state) => {
          const config = setByPath(state.config, path, value);
          const templates = state.activeTemplateId
            ? state.templates.map((template) =>
                template.id === state.activeTemplateId
                  ? { ...template, config, updatedAt: Date.now() }
                  : template,
              )
            : state.templates;
          return { config, templates };
        }),

      // الاستعادة تبدأ مسودة جديدة مستقلة ولا تمسّ القوالب المحفوظة.
      reset: () =>
        set({
          config: createDefaultConfig(),
          lastSaved: Date.now(),
          activeTemplateId: null,
        }),

      markSaved: () =>
        set((state) => {
          const now = Date.now();
          if (!state.activeTemplateId) return { lastSaved: now };
          return {
            lastSaved: now,
            templates: state.templates.map((template) =>
              template.id === state.activeTemplateId
                ? { ...template, config: state.config, updatedAt: now }
                : template,
            ),
          };
        }),

      createTemplate: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return null;
        const id = newTemplateId();
        const now = Date.now();
        set((state) => ({
          templates: [
            {
              id,
              name: trimmed,
              createdAt: now,
              updatedAt: now,
              config: cloneConfig(state.config),
            },
            ...state.templates,
          ],
          activeTemplateId: id,
          lastSaved: now,
        }));
        return id;
      },

      loadTemplate: (id) => {
        const template = get().templates.find((item) => item.id === id);
        if (!template) return false;
        set({
          config: deepMerge(createDefaultConfig(), cloneConfig(template.config)),
          activeTemplateId: id,
          lastSaved: Date.now(),
        });
        return true;
      },

      updateTemplateFromCurrent: (id) => {
        const exists = get().templates.some((item) => item.id === id);
        if (!exists) return false;
        const now = Date.now();
        set((state) => ({
          templates: state.templates.map((template) =>
            template.id === id
              ? {
                  ...template,
                  config: cloneConfig(state.config),
                  updatedAt: now,
                }
              : template,
          ),
          activeTemplateId: id,
          lastSaved: now,
        }));
        return true;
      },

      renameTemplate: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          templates: state.templates.map((template) =>
            template.id === id
              ? { ...template, name: trimmed, updatedAt: Date.now() }
              : template,
          ),
        }));
      },

      duplicateTemplate: (id) => {
        const source = get().templates.find((item) => item.id === id);
        if (!source) return null;
        const copyId = newTemplateId();
        const now = Date.now();
        set((state) => ({
          templates: [
            {
              id: copyId,
              name: `${source.name} — نسخة`,
              createdAt: now,
              updatedAt: now,
              config: cloneConfig(source.config),
            },
            ...state.templates,
          ],
        }));
        return copyId;
      },

      deleteTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((item) => item.id !== id),
          activeTemplateId:
            state.activeTemplateId === id ? null : state.activeTemplateId,
        })),

      detachTemplate: () => set({ activeTemplateId: null }),
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        config: state.config,
        lastSaved: state.lastSaved,
        templates: state.templates,
        activeTemplateId: state.activeTemplateId,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<DashboardState> | undefined;
        const templates = sanitizeTemplates(saved?.templates);
        const activeTemplateId =
          typeof saved?.activeTemplateId === "string" &&
          templates.some((template) => template.id === saved.activeTemplateId)
            ? saved.activeTemplateId
            : null;
        return {
          ...current,
          config: saved?.config
            ? deepMerge(createDefaultConfig(), saved.config)
            : current.config,
          lastSaved: saved?.lastSaved ?? current.lastSaved,
          templates,
          activeTemplateId,
        };
      },
    },
  ),
);

export function useConfig(): HotspotConfig {
  return useConfigStore((state) => state.config);
}

export function useConfigValue<T>(path: string, fallback: T): T {
  return useConfigStore((state) => {
    const value = path
      .split(".")
      .reduce<unknown>(
        (current, key) =>
          current && typeof current === "object"
            ? (current as Record<string, unknown>)[key]
            : undefined,
        state.config,
      );
    return (value === undefined ? fallback : value) as T;
  });
}

export function useActiveTemplate(): SavedTemplate | null {
  return useConfigStore(
    (state) =>
      state.templates.find(
        (template) => template.id === state.activeTemplateId,
      ) ?? null,
  );
}
