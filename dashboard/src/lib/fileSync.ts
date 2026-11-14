import type { DashboardFileState } from "../types/config";
import { readStateFile, sendStateBeacon, writeStateFile } from "./fileStore";
import { setFilePersistenceActive, useConfigStore } from "./store";

const SAVE_DELAY_MS = 600;

let started = false;
let ready = false;
let timer: number | null = null;
let currentWrite: Promise<boolean> | null = null;
let lastSavedRevision = -1;

function buildFileState(): DashboardFileState {
  const state = useConfigStore.getState();
  const activeTemplate =
    state.templates.find((template) => template.id === state.activeTemplateId) ??
    null;

  return {
    schemaVersion: 1,
    updatedAt: Date.now(),
    activeTemplateId: activeTemplate ? activeTemplate.id : null,
    templates: state.templates,
    draft: activeTemplate ? null : state.config,
  };
}

async function writeCurrent(): Promise<boolean> {
  if (!ready) return false;

  // انتظر أي كتابة جارية كي لا تتزاحم النسخ.
  if (currentWrite) {
    await currentWrite.catch(() => false);
  }

  const revision = useConfigStore.getState().revision;
  if (revision === lastSavedRevision) {
    setFilePersistenceActive(true);
    return true;
  }

  const payload = buildFileState();
  currentWrite = (async () => {
    const result = await writeStateFile(payload);
    if (result.ok) {
      lastSavedRevision = revision;
      setFilePersistenceActive(true);
      useConfigStore.getState().setStorageStatus("file", Date.now(), null);
      return true;
    }

    setFilePersistenceActive(false);
    useConfigStore
      .getState()
      .setStorageStatus("local", null, result.message ?? null);
    return false;
  })();

  try {
    return await currentWrite;
  } finally {
    currentWrite = null;
  }
}

/** حفظ فوري (يُستخدم عند التصدير وعند زر الحفظ). */
export function saveNow(): Promise<boolean> {
  return writeCurrent();
}

function schedule(): void {
  if (!ready) return;
  if (timer !== null) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = null;
    void writeCurrent();
  }, SAVE_DELAY_MS);
}

function flush(): void {
  if (!ready || timer === null) return;
  window.clearTimeout(timer);
  timer = null;

  const revision = useConfigStore.getState().revision;
  if (revision === lastSavedRevision) return;

  const payload = buildFileState();
  sendStateBeacon(payload);
  lastSavedRevision = revision;
}

/**
 * يبدأ مزامنة اللوحة مع dashboard/data/templates.json.
 * الملف هو المصدر الأساسي؛ localStorage يبقى للقراءة السريعة وللعمل
 * المؤقت إذا فُتحت اللوحة كملفات ثابتة بلا خادم.
 */
export async function startFileSync(): Promise<void> {
  if (started) return;
  started = true;

  const result = await readStateFile();

  if (result.status === "ok") {
    useConfigStore.getState().hydrateFromFile(result.state);
    ready = true;
    const state = useConfigStore.getState();
    // إن أعاد التحميل ربط قالب كان فاقداً للربط، نثبّت الربط في الملف فوراً.
    const needsPersist = result.state.activeTemplateId !== state.activeTemplateId;
    lastSavedRevision = needsPersist ? -1 : state.revision;
    setFilePersistenceActive(true);
    if (needsPersist) await writeCurrent();
  } else if (result.status === "missing") {
    ready = true;
    setFilePersistenceActive(true);
    useConfigStore.getState().setStorageStatus("file", null, null);

    // أول تشغيل: ننقل أي بيانات موجودة في localStorage إلى الملف.
    await writeCurrent();
  } else {
    ready = false;
    setFilePersistenceActive(false);
    useConfigStore.getState().setStorageStatus("local", null, result.message);
  }

  useConfigStore.subscribe(schedule);
  window.addEventListener("pagehide", flush);
  window.addEventListener("beforeunload", flush);
}
