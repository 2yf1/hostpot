import { Info, Settings, Share2, Tags } from "lucide-react";
import {
  ImageField,
  PageHeader,
  SectionCard,
  TextField,
} from "../components/ui";
import { useConfig } from "../lib/store";
import { listTemplatePaths } from "../lib/exporters";

export function GeneralPage() {
  const config = useConfig();
  const files = listTemplatePaths();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الإعدادات العامة"
        description="هوية الشبكة والشعار وعناوين الصفحات والملفات المشمولة في التصدير."
      />

      <SectionCard
        title="هوية الشبكة"
        description="اسم الشبكة يظهر أعلى كل الصفحات. «فكر سوفت» تبقى في حقوق النشر فقط."
        icon={<Settings className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="brand.name" label="اسم الشبكة" />
          <TextField path="brand.subtitle" label="الوصف / الشعار الفرعي" />
          <TextField path="brand.copyright" label="نص حقوق النشر" />
        </div>
        <ImageField
          path="brand.logoUrl"
          label="شعار الشبكة"
          hint="اتركه فارغاً لعرض أيقونة الشبكة العامة. الشعار المرفوع يُضمَّن في config.js ويحل مكان الأيقونة."
        />
      </SectionCard>

      <SectionCard
        title="عناوين الصفحات (Title)"
        description="عناوين تبويب المتصفح لكل صفحة."
        icon={<Tags className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.pageTitle" label="صفحة الدخول" />
          <TextField path="status.title" label="صفحة الحالة" />
          <TextField path="logout.title" label="صفحة الخروج" />
          <TextField path="error.title" label="صفحة الخطأ" />
          <TextField path="advert.title" label="صفحة الإعلان" />
          <TextField path="alogin.title" label="صفحة نجاح الدخول" />
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          هذه القيم تُطبَّق عبر وسم <code dir="ltr">&lt;title&gt;</code> في كل
          صفحة، ولا تؤثر على متغيرات الجلسة.
        </p>
      </SectionCard>

      <SectionCard
        title={`ملفات الحزمة (${files.length})`}
        description="تُصدَّر كما هي من مجلد hotspot مع config.js المولّد."
        icon={<Share2 className="h-4 w-4" />}
      >
        <div className="flex flex-wrap gap-1.5">
          {files.map((file) => (
            <span
              key={file}
              dir="ltr"
              className="rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-500"
            >
              {file}
            </span>
          ))}
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          لا تُضمَّن ملفات لوحة التحكم (React) في الحزمة. الملف
          <code dir="ltr" className="mx-1">config.js</code>
          يُستبدل دائماً بالنسخة المولّدة من إعداداتك الحالية.
        </p>
      </SectionCard>

      <SectionCard
        title="معلومات الإصدار"
        description="بيانات تقنية عن عقد الإعدادات"
        icon={<Info className="h-4 w-4" />}
      >
        <div className="grid gap-2 text-[12px] text-slate-600 sm:grid-cols-2">
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            إصدار الإعدادات: <strong>{config.version}</strong>
          </p>
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            التخزين: ملف محلي{" "}
            <code dir="ltr" className="font-mono">
              data/templates.json
            </code>
          </p>
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            المشروع: لوحة تحكم محلية مع خادم حفظ خفيف
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
