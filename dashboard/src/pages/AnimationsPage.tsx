import { Play, Sparkles, Timer } from "lucide-react";
import { useState } from "react";
import {
  NumberField,
  PageHeader,
  SectionCard,
  SelectField,
  ToggleField,
} from "../components/ui";
import { useConfig } from "../lib/store";
import type { AnimationType } from "../types/config";

const animationOptions: Array<{ value: AnimationType; label: string }> = [
  { value: "fade", label: "Fade In — ظهور تدريجي" },
  { value: "slide", label: "Slide Up — انزلاق من الأسفل" },
  { value: "float", label: "Floating — طفو خفيف مستمر" },
  { value: "glow", label: "Glow Pulse — نبض ضوئي" },
];

const pageFields = [
  { key: "login", label: "صفحة تسجيل الدخول" },
  { key: "status", label: "صفحة الحالة" },
  { key: "logout", label: "صفحة الخروج" },
  { key: "error", label: "صفحة الخطأ" },
  { key: "advert", label: "صفحة الإعلان" },
  { key: "alogin", label: "صفحة نجاح الدخول" },
] as const;

export function AnimationsPage() {
  const config = useConfig();
  const animations = config.animations;
  const [demoKey, setDemoKey] = useState(0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="الحركات والتأثيرات"
        description="تأثيرات CSS محلية خفيفة، اختيارية بالكامل ولا تؤثر على سرعة التحميل."
      />

      <SectionCard
        title="إعدادات الحركة"
        description="عند التعطيل تُعرض الصفحات فوراً بدون أي حركة."
        icon={<Sparkles className="h-4 w-4" />}
      >
        <ToggleField
          path="animations.enabled"
          label="تفعيل الحركات"
          description="يُطبَّق على الصفحات المحددة فقط."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            path="animations.type"
            label="نوع التأثير"
            options={animationOptions}
            hint="اختر تأثيراً واحداً يُطبَّق على كل الصفحات المحددة."
          />
          <NumberField
            path="animations.duration"
            label="مدة التأثير"
            min={150}
            max={3000}
            step={50}
            suffix="مللي ثانية"
            hint="الافتراضي 650. القيم الأقل تبدو أسرع."
          />
        </div>
      </SectionCard>

      <SectionCard
        title="الصفحات المستهدفة"
        description="يمكن تفعيل التأثير في صفحة وإيقافه في أخرى."
        icon={<Timer className="h-4 w-4" />}
      >
        <div className="grid gap-2">
          {pageFields.map((page) => (
            <ToggleField
              key={page.key}
              path={`animations.pages.${page.key}`}
              label={page.label}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="معاينة التأثير"
        description="معاينة محلية داخل لوحة التحكم فقط — لا تتداخل مع إعدادات القالب."
        icon={<Play className="h-4 w-4" />}
        action={
          <button
            type="button"
            className="btn-soft"
            onClick={() => setDemoKey((value) => value + 1)}
          >
            <Play className="h-4 w-4" />
            إعادة التشغيل
          </button>
        }
      >
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-8">
          <div
            key={demoKey}
            className={`mx-auto flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-cyan-400/30 bg-slate-900/80 p-6 text-center text-white ${
              animations.enabled
                ? `demo-anim demo-${animations.type}`
                : "opacity-70"
            }`}
            style={{
              animationDuration: `${animations.duration}ms`,
            }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
              <Sparkles className="h-6 w-6" />
            </span>
            <p className="text-[15px] font-extrabold">تأثير {animations.type}</p>
            <p className="text-[12px] leading-6 text-slate-300">
              {animations.enabled
                ? "هكذا تظهر بطاقة صفحة الدخول عند تحميلها في القالب."
                : "الحركات معطّلة حالياً — ستظهر العناصر مباشرة."}
            </p>
          </div>
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          الحركات تحترم إعداد
          <code dir="ltr" className="mx-1">
            prefers-reduced-motion
          </code>
          في نظام العميل، لذلك تتوقف تلقائياً لمن يفضّل تقليل الحركة.
        </p>
      </SectionCard>
    </div>
  );
}
