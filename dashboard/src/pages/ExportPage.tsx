import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ClipboardCopy,
  Download,
  Eye,
  FileCode2,
  FolderArchive,
  HardDrive,
  Package,
  RefreshCw,
  Save,
  UploadCloud,
} from "lucide-react";
import {
  useActiveTemplate,
  useConfig,
  useConfigStore,
} from "../lib/store";
import {
  downloadConfigFile,
  downloadPackage,
  generateConfigFile,
  listTemplatePaths,
} from "../lib/exporters";
import { saveNow } from "../lib/fileSync";
import { LivePreview } from "../components/LivePreview";
import { PageHeader, SectionCard } from "../components/ui";
import { useToast } from "../components/Toast";

export function ExportPage() {
  const config = useConfig();
  const activeTemplate = useActiveTemplate();
  const storageMode = useConfigStore((state) => state.storageMode);
  const storageMessage = useConfigStore((state) => state.storageMessage);
  const createTemplate = useConfigStore((state) => state.createTemplate);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [templateName, setTemplateName] = useState("");

  const configText = useMemo(() => generateConfigFile(config), [config]);
  const files = useMemo(() => listTemplatePaths(), []);
  const configSize = new Blob([configText]).size;

  /**
   * قبل أي تصدير: إن لم يكن هناك قالب نشط، ننشئ واحداً باسم العميل،
   * ثم نثبّت آخر تعديل ونكتبه في dashboard/data/templates.json.
   */
  const prepareTemplate = (): boolean => {
    const state = useConfigStore.getState();
    if (!state.activeTemplateId) {
      const base =
        templateName.trim() || state.config.brand.name.trim() || "قالب جديد";
      const names = new Set(state.templates.map((template) => template.name));
      let name = base;
      let suffix = 2;
      while (names.has(name)) {
        name = `${base} (${suffix})`;
        suffix += 1;
      }
      if (!createTemplate(name)) return false;
    }
    useConfigStore.getState().markSaved();
    return true;
  };

  const handleConfig = async () => {
    if (!prepareTemplate()) return;
    const fileSaved = await saveNow();
    downloadConfigFile(useConfigStore.getState().config);
    toast(
      fileSaved
        ? "تم حفظ القالب في الملف وتنزيل config.js للعميل"
        : "تم تنزيل config.js — تعذر تحديث ملف القوالب",
      fileSaved ? "success" : "error",
    );
  };

  const handlePackage = async () => {
    if (!prepareTemplate()) return;
    try {
      setBusy(true);
      const fileSaved = await saveNow();
      const result = await downloadPackage(useConfigStore.getState().config);
      toast(
        fileSaved
          ? `تم حفظ القالب وتنزيل الحزمة (${result.fileCount} ملفاً)`
          : `تم تنزيل الحزمة (${result.fileCount} ملفاً) — تعذر تحديث ملف القوالب`,
        fileSaved ? "success" : "error",
      );
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "تعذر إنشاء الحزمة",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!prepareTemplate()) return;
    try {
      const fileSaved = await saveNow();
      await navigator.clipboard.writeText(
        generateConfigFile(useConfigStore.getState().config),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast(
        fileSaved
          ? "تم حفظ القالب ونسخ محتوى config.js"
          : "تم النسخ — تعذر تحديث ملف القوالب",
        fileSaved ? "success" : "error",
      );
    } catch {
      toast("تعذر النسخ من المتصفح", "error");
    }
  };

  const handleSave = async () => {
    useConfigStore.getState().markSaved();
    const fileSaved = await saveNow();
    toast(
      fileSaved
        ? "تم حفظ القالب في ملف القوالب"
        : "تعذر حفظ ملف القوالب — تحقق من تشغيل اللوحة عبر npm run dev",
      fileSaved ? "success" : "error",
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="المعاينة والتصدير"
        description="كل تصدير يحفظ القالب أولاً في ملفك المحلي، ثم ينزّل نسخة العميل في Downloads — ملفان منفصلان دائماً."
      />

      <SectionCard
        title="ملف القوالب المحلي"
        description="هذا الملف هو المرجع: تعدّل هنا، يُحفظ تلقائياً، وتصدّر نسخة منفصلة للعميل."
        icon={<HardDrive className="h-4 w-4" />}
      >
        {storageMode === "local" ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[12px] leading-6 text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-extrabold">حفظ القوالب في الملف غير متاح</p>
              <p>{storageMessage}</p>
              <p className="mt-1 text-amber-700">
                شغّل اللوحة عبر{" "}
                <code dir="ltr" className="font-mono">
                  npm run dev
                </code>{" "}
                أو{" "}
                <code dir="ltr" className="font-mono">
                  npm start
                </code>{" "}
                ثم أعد تحميل الصفحة. سيعمل التنزيل للعميل في كل الأحوال.
              </p>
            </div>
          </div>
        ) : activeTemplate ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50/60 px-3 py-2.5">
            <div>
              <p className="text-[12px] font-extrabold text-slate-800">
                القالب النشط: {activeTemplate.name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                سيُحدَّث هذا القالب في{" "}
                <code dir="ltr" className="font-mono">
                  data/templates.json
                </code>{" "}
                قبل كل تصدير.
              </p>
            </div>
            <span className="badge bg-white text-emerald-700">
              <Check className="h-3 w-3" />
              محفوظ تلقائياً
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="field-label" htmlFor="export-template-name">
              اسم القالب/العميل — سيُحفظ في القوالب المعدّلة
            </label>
            <input
              id="export-template-name"
              className="input"
              placeholder="مثال: قالب عميل رمضان"
              value={templateName}
              onChange={(event) => setTemplateName(event.target.value)}
            />
            <p className="text-[11px] leading-5 text-slate-400">
              عند الضغط على أي زر تصدير سيُنشأ قالب بهذا الاسم (أو باسم العلامة
              التجارية إن تُرك الحقل فارغاً)، ثم يُنزَّل ملف العميل.
            </p>
          </div>
        )}
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title="تصدير ملف الإعدادات"
          description="ملف واحد يوضع بجانب login.html داخل مجلد Hotspot."
          icon={<FileCode2 className="h-4 w-4" />}
        >
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-[12px] text-slate-600">
            <p>
              الحجم: <strong>{Math.round(configSize / 1024)} كيلوبايت</strong>
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              يشمل كل الألوان والنصوص والصور المرفوعة (Data URL).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={handleConfig}>
              <Download className="h-4 w-4" />
              حفظ وتنزيل config.js
            </button>
            <button type="button" className="btn-ghost" onClick={handleCopy}>
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <ClipboardCopy className="h-4 w-4" />
              )}
              نسخ المحتوى
            </button>
          </div>
          <pre
            dir="ltr"
            className="scroll-area max-h-56 overflow-auto rounded-xl border border-slate-100 bg-ink-950 p-3 text-left font-mono text-[10px] leading-5 text-slate-300"
          >
            {configText}
          </pre>
        </SectionCard>

        <SectionCard
          title="تصدير الحزمة الكاملة"
          description="كل ملفات القالب + config.js الجديد داخل ZIP واحد."
          icon={<FolderArchive className="h-4 w-4" />}
        >
          <div className="grid grid-cols-2 gap-2 text-[12px] text-slate-600">
            <p className="rounded-xl bg-slate-50 px-3 py-2">
              ملفات القالب: <strong>{files.length}</strong>
            </p>
            <p className="rounded-xl bg-slate-50 px-3 py-2">
              الصيغة: <strong>ZIP</strong>
            </p>
          </div>
          <button
            type="button"
            className="btn-primary w-full"
            disabled={busy}
            onClick={handlePackage}
          >
            {busy ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Package className="h-4 w-4" />
            )}
            {busy ? "جارٍ إنشاء الحزمة..." : "حفظ وتنزيل حزمة ZIP كاملة"}
          </button>
          <div className="scroll-area max-h-40 overflow-auto rounded-xl border border-slate-100 bg-slate-50 p-2">
            <div className="flex flex-wrap gap-1">
              {files.map((file) => (
                <span
                  key={file}
                  dir="ltr"
                  className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[9px] text-slate-400"
                >
                  {file}
                </span>
              ))}
            </div>
          </div>
          <p className="text-[11px] leading-5 text-slate-400">
            ملفات لوحة التحكم نفسها غير مضمّنة. لا تُعاد تسمية أي ملف، ويُحتفظ
            بمسارات <code dir="ltr">css/</code> و <code dir="ltr">img/</code> و
            <code dir="ltr">xml/</code> و <code dir="ltr">fonts/</code>.
          </p>
        </SectionCard>
      </div>

      <SectionCard
        title="خطوات النقل إلى MikroTik"
        description="رفع يدوي عبر WinBox أو WebFig"
        icon={<UploadCloud className="h-4 w-4" />}
      >
        <ol className="grid gap-2 text-[12px] leading-6 text-slate-600 sm:grid-cols-2">
          {[
            "افتح Files في الراوتر وادخل إلى مجلد hotspot.",
            "احتفظ بنسخة من الملفات الحالية قبل الاستبدال.",
            "اسحب ملفات الحزمة (أو config.js فقط) إلى نفس المجلد.",
            "تأكد من بقاء login.html و status.html بأسمائها الأصلية.",
            "أعد تحميل صفحة الدخول من جهاز عميل واختبر الدخول والخروج.",
          ].map((step, index) => (
            <li key={step} className="flex items-start gap-2">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-700">
          الطريقة الآمنة: صدّر <code dir="ltr">config.js</code> فقط إذا لم تغيّر
          الصور أو الهيكل. استخدم الحزمة الكاملة عند تعديل ملفات القالب نفسها أو
          عند إعداد راوتر جديد.
        </p>
      </SectionCard>

      <SectionCard
        title="معاينة مباشرة قبل التصدير"
        description="تتحدث تلقائياً مع كل تعديل. جرّب فتح الأسعار وأماكن البيع من الزرّين."
        icon={<Eye className="h-4 w-4" />}
        action={
          <button type="button" className="btn-ghost" onClick={handleSave}>
            <Save className="h-4 w-4" />
            حفظ الآن
          </button>
        }
      >
        <div className="flex h-[720px] flex-col">
          <LivePreview />
        </div>
      </SectionCard>
    </div>
  );
}
