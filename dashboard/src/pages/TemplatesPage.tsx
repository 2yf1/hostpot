import { useState } from "react";
import {
  AlertTriangle,
  Check,
  FolderOpen,
  HardDrive,
  Layers,
  Moon,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader, SectionCard } from "../components/ui";
import { useToast } from "../components/Toast";
import { useActiveTemplate, useConfigStore } from "../lib/store";
import type { HotspotConfig, SavedTemplate } from "../types/config";

function formatDate(value: number | null): string {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("ar-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return new Date(value).toLocaleDateString("ar-EG");
  }
}

function TemplateThumb({ config }: { config: HotspotConfig }) {
  const palette =
    config.theme.mode === "light" ? config.theme.light : config.theme.dark;
  return (
    <div
      className="relative h-28 overflow-hidden"
      style={{
        background: `linear-gradient(160deg, ${palette.bgMain} 0%, ${palette.bgSecondary} 100%)`,
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 85% 0%, ${config.theme.primary}33 0%, transparent 55%)`,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center p-3">
        <div
          className="w-full max-w-[200px] rounded-xl border p-2.5 shadow-sm"
          style={{ background: palette.card, borderColor: palette.border }}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="h-4 w-4 shrink-0 rounded-md"
              style={{ background: config.theme.primary }}
            />
            <span
              className="h-1.5 w-16 rounded-full"
              style={{ background: palette.textPrimary, opacity: 0.75 }}
            />
          </div>
          <div className="mt-2 space-y-1">
            <div
              className="h-1.5 w-full rounded-full"
              style={{ background: palette.border }}
            />
            <div
              className="h-1.5 w-3/4 rounded-full"
              style={{ background: palette.border }}
            />
          </div>
          <div
            className="mt-2 h-4 rounded-md"
            style={{ background: config.theme.primary }}
          />
        </div>
      </div>
      <span
        className="absolute end-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-bold text-white shadow"
        style={{ background: config.theme.primaryDark }}
      >
        {config.brand.name}
      </span>
    </div>
  );
}

function TemplateCard({
  template,
  isActive,
  editing,
  draftName,
  onDraftName,
  onStartRename,
  onCancelRename,
  onRename,
  onOpen,
  onDelete,
}: {
  template: SavedTemplate;
  isActive: boolean;
  editing: boolean;
  draftName: string;
  onDraftName: (value: string) => void;
  onStartRename: () => void;
  onCancelRename: () => void;
  onRename: () => void;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const { config } = template;
  const palette =
    config.theme.mode === "light" ? config.theme.light : config.theme.dark;
  const visibleCount = (items: Array<{ visible: boolean }>) =>
    `${items.filter((item) => item.visible).length}/${items.length}`;

  return (
    <article
      className={`card overflow-hidden transition ${
        isActive
          ? "ring-2 ring-brand-400/80 shadow-[0_18px_38px_-24px_rgba(8,145,178,0.6)]"
          : "hover:border-brand-200"
      }`}
    >
      <TemplateThumb config={config} />

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          {editing ? (
            <div className="flex w-full items-center gap-1.5">
              <input
                className="input h-9"
                value={draftName}
                autoFocus
                onChange={(event) => onDraftName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") onRename();
                  if (event.key === "Escape") onCancelRename();
                }}
              />
              <button
                type="button"
                className="icon-button shrink-0"
                title="حفظ الاسم"
                aria-label="حفظ الاسم"
                onClick={onRename}
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="icon-button shrink-0"
                title="إلغاء"
                aria-label="إلغاء"
                onClick={onCancelRename}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="min-w-0">
                <h3 className="truncate text-[14px] font-extrabold text-slate-800">
                  {template.name}
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  آخر حفظ: {formatDate(template.updatedAt)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span
                  className={`badge ${
                    config.theme.mode === "light"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  {config.theme.mode === "light" ? (
                    <Sun className="h-3 w-3" />
                  ) : (
                    <Moon className="h-3 w-3" />
                  )}
                  {config.theme.mode === "light" ? "نهاري" : "ليلي"}
                </span>
                {isActive ? (
                  <span className="badge bg-emerald-50 text-emerald-600">
                    <Sparkles className="h-3 w-3" />
                    قيد التعديل
                  </span>
                ) : null}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {[
            config.theme.primary,
            config.theme.secondary,
            config.theme.accent,
            palette.bgMain,
            palette.card,
          ].map((color, index) => (
            <span
              key={`${color}-${index}`}
              className="h-5 w-5 rounded-full border border-black/10 shadow-inner"
              style={{ background: color }}
              title={color}
            />
          ))}
          <span className="ms-auto text-[10px] font-bold text-slate-400">
            {config.brand.name}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg bg-slate-50 px-1 py-1.5">
            <p className="text-[9px] text-slate-400">الأسعار</p>
            <p className="text-[11px] font-bold text-slate-700">
              {visibleCount(config.login.prices.items)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 px-1 py-1.5">
            <p className="text-[9px] text-slate-400">المتاجر</p>
            <p className="text-[11px] font-bold text-slate-700">
              {visibleCount(config.login.stores.items)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 px-1 py-1.5">
            <p className="text-[9px] text-slate-400">الإعلانات</p>
            <p className="text-[11px] font-bold text-slate-700">
              {visibleCount(config.ads.items)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            className="btn-primary flex-1"
            onClick={onOpen}
          >
            <FolderOpen className="h-4 w-4" />
            {isActive ? "متابعة التعديل" : "فتح وتعديل"}
          </button>
          <button
            type="button"
            className="icon-button"
            title="إعادة تسمية"
            aria-label="إعادة تسمية"
            onClick={onStartRename}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="icon-button hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            title="حذف القالب"
            aria-label="حذف القالب"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function TemplatesPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const templates = useConfigStore((state) => state.templates);
  const activeTemplateId = useConfigStore((state) => state.activeTemplateId);
  const storageMode = useConfigStore((state) => state.storageMode);
  const storageMessage = useConfigStore((state) => state.storageMessage);
  const lastFileSave = useConfigStore((state) => state.lastFileSave);
  const createTemplate = useConfigStore((state) => state.createTemplate);
  const loadTemplate = useConfigStore((state) => state.loadTemplate);
  const renameTemplate = useConfigStore((state) => state.renameTemplate);
  const deleteTemplate = useConfigStore((state) => state.deleteTemplate);
  const reset = useConfigStore((state) => state.reset);
  const activeTemplate = useActiveTemplate();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  const handleCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (templates.some((template) => template.name.trim() === trimmed)) {
      toast("يوجد قالب بنفس الاسم — اختر اسماً آخر للتمييز", "error");
      return;
    }
    const id = createTemplate(trimmed);
    if (!id) return;
    setNewName("");
    toast(`تم حفظ «${trimmed}» في ملف القوالب`);
  };

  const handleOpen = (template: SavedTemplate) => {
    if (template.id === activeTemplateId) {
      navigate("/");
      return;
    }
    if (
      !window.confirm(
        `سيتم فتح القالب «${template.name}» واستبدال الإعدادات المعروضة الآن.\nمسودتك الحالية محفوظة في ملف القوالب ويمكنك حفظها كقالب مستقل. هل تريد المتابعة؟`,
      )
    ) {
      return;
    }
    if (loadTemplate(template.id)) {
      toast(`تم فتح «${template.name}» — تابع التعديل وسيُحفظ تلقائياً`);
      navigate("/");
    }
  };

  const handleStartRename = (template: SavedTemplate) => {
    setEditingId(template.id);
    setDraftName(template.name);
  };

  const handleRename = (template: SavedTemplate) => {
    const trimmed = draftName.trim();
    if (!trimmed) {
      toast("اسم القالب لا يمكن أن يكون فارغاً", "error");
      return;
    }
    renameTemplate(template.id, trimmed);
    setEditingId(null);
    setDraftName("");
    toast(`تمت إعادة التسمية إلى «${trimmed}»`);
  };

  const handleDelete = (template: SavedTemplate) => {
    if (
      !window.confirm(
        `سيتم حذف القالب «${template.name}» نهائياً من ملف القوالب. لا يمكن التراجع. هل تريد الحذف؟`,
      )
    ) {
      return;
    }
    deleteTemplate(template.id);
    toast(`تم حذف «${template.name}»`);
  };

  const handleNewDraft = () => {
    if (
      !window.confirm(
        "سيتم بدء مسودة جديدة بالإعدادات الافتراضية. القوالب المحفوظة في الملف لن تُحذف. هل تريد المتابعة؟",
      )
    ) {
      return;
    }
    reset();
    toast("بدأت مسودة جديدة — عدّلها ثم احفظها باسم القالب");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="القوالب المعدّلة"
        description="قوالبك تُحفظ في ملف على جهازك وتبقى بعد إغلاق المتصفح. افتح أي قالب لتكمل التعديل من حيث توقفت."
      />

      {storageMode === "file" ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
            <HardDrive className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-extrabold text-emerald-800">
              الحفظ التلقائي في ملف على جهازك مفعّل
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700/80">
              الملف:{" "}
              <code dir="ltr" className="font-mono">
                dashboard/data/templates.json
              </code>
              {" — "}
              آخر حفظ: {formatDate(lastFileSave)}
            </p>
          </div>
          <span className="badge bg-white text-emerald-700">
            <Check className="h-3 w-3" />
            محفوظ
          </span>
        </div>
      ) : storageMode === "loading" ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[12px] text-slate-500">
          جارٍ الاتصال بملف القوالب...
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="text-[12px] leading-6">
            <p className="font-extrabold">الحفظ في الملف غير متاح الآن</p>
            <p>{storageMessage}</p>
            <p className="mt-1 text-amber-700">
              شغّل اللوحة من مجلد dashboard بالأمر{" "}
              <code dir="ltr" className="font-mono">
                npm run dev
              </code>{" "}
              أو{" "}
              <code dir="ltr" className="font-mono">
                npm start
              </code>{" "}
              ثم أعد تحميل الصفحة.
            </p>
          </div>
        </div>
      )}

      <SectionCard
        title="القالب النشط"
        description="أي تعديل في القالب النشط يُحدَّث في الملف تلقائياً."
        icon={<Layers className="h-4 w-4" />}
        action={
          <button type="button" className="btn-ghost" onClick={handleNewDraft}>
            <Sparkles className="h-4 w-4" />
            قالب جديد فارغ
          </button>
        }
      >
        {activeTemplate ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                <FolderOpen className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[13px] font-extrabold text-slate-800">
                  {activeTemplate.name}
                </p>
                <p className="text-[10px] text-slate-500">
                  آخر تحديث في الملف: {formatDate(activeTemplate.updatedAt)}
                </p>
              </div>
            </div>
            <span className="badge bg-emerald-100 text-emerald-700">
              <Check className="h-3 w-3" />
              التعديلات تُحفظ في هذا القالب
            </span>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-[12px] leading-6 text-slate-500">
            لا يوجد قالب نشط الآن. مسودتك الحالية محفوظة في ملف القوالب، ويمكنك
            حفظها كقالب باسم واضح من الحقل أدناه.
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="input"
            placeholder="اسم القالب — مثال: عميل رمضان / أزرق داكن"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleCreate();
            }}
          />
          <button
            type="button"
            className="btn-primary shrink-0"
            disabled={!newName.trim()}
            onClick={handleCreate}
          >
            <Plus className="h-4 w-4" />
            حفظ كقالب جديد
          </button>
        </div>
        <p className="text-[11px] leading-5 text-slate-400">
          الحفظ يشمل النصوص والألوان والإعلانات والحركات والإظهار/الإخفاء
          والأسعار والمتاجر والسرعات. الملف على جهازك وليس على الراوتر.
        </p>
      </SectionCard>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-slate-800">
          <Save className="h-4 w-4 text-brand-600" />
          القوالب المحفوظة
          <span className="badge bg-slate-100 text-slate-500">
            {templates.length}
          </span>
        </h2>
        <p className="text-[11px] text-slate-400">
          اضغط «فتح وتعديل» لتحميل القالب في لوحة التحكم.
        </p>
      </div>

      {templates.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Layers className="h-7 w-7" />
          </span>
          <div>
            <p className="text-[14px] font-extrabold text-slate-800">
              لا توجد قوالب محفوظة بعد
            </p>
            <p className="mt-1 max-w-md text-[12px] leading-6 text-slate-400">
              عدّل إعدادات القالب كما تحب، ثم اكتب اسماً في الحقل أعلاه واضغط
              «حفظ كقالب جديد». سيظهر القالب هنا في كل مرة تفتح فيها اللوحة.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isActive={template.id === activeTemplateId}
              editing={editingId === template.id}
              draftName={draftName}
              onDraftName={setDraftName}
              onStartRename={() => handleStartRename(template)}
              onCancelRename={() => {
                setEditingId(null);
                setDraftName("");
              }}
              onRename={() => handleRename(template)}
              onOpen={() => handleOpen(template)}
              onDelete={() => handleDelete(template)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
