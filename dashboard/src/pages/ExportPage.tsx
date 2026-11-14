import { useMemo, useState } from "react";
import {
  Check,
  ClipboardCopy,
  Download,
  Eye,
  FileCode2,
  FolderArchive,
  Package,
  RefreshCw,
  Save,
  UploadCloud,
} from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import {
  downloadConfigFile,
  downloadPackage,
  generateConfigFile,
  listTemplatePaths,
} from "../lib/exporters";
import { LivePreview } from "../components/LivePreview";
import { PageHeader, SectionCard } from "../components/ui";
import { useToast } from "../components/Toast";

export function ExportPage() {
  const config = useConfig();
  const markSaved = useConfigStore((state) => state.markSaved);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const configText = useMemo(() => generateConfigFile(config), [config]);
  const files = useMemo(() => listTemplatePaths(), []);
  const configSize = new Blob([configText]).size;

  const handleConfig = () => {
    downloadConfigFile(config);
    markSaved();
    toast("تم تنزيل config.js");
  };

  const handlePackage = async () => {
    try {
      setBusy(true);
      const result = await downloadPackage(config);
      markSaved();
      toast(`تم إنشاء الحزمة (${result.fileCount} ملفاً)`);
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
    try {
      await navigator.clipboard.writeText(configText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast("تم نسخ محتوى config.js");
    } catch {
      toast("تعذر النسخ من المتصفح", "error");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="المعاينة والتصدير"
        description="أنشئ ملف الإعدادات أو حزمة ZIP كاملة (بما فيها الإعلانات والحركات والخطوط) جاهزة للنقل إلى MikroTik."
      />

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
              تنزيل config.js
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
            {busy ? "جارٍ إنشاء الحزمة..." : "تنزيل حزمة ZIP كاملة"}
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
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              markSaved();
              toast("تم حفظ الإعدادات محلياً");
            }}
          >
            <Save className="h-4 w-4" />
            حفظ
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
