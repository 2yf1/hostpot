import {
  ArrowLeft,
  BadgeCheck,
  FolderOpen,
  Gauge,
  Image,
  Layers,
  Megaphone,
  Moon,
  Package,
  Palette,
  Sparkles,
  Store,
  Sun,
  Tag,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import logoUrl from "../../../hotspot/img/logo.svg?url";
import { useConfig } from "../lib/store";
import { listTemplatePaths } from "../lib/exporters";
import { SectionCard } from "../components/ui";

function Stat({
  label,
  value,
  hint,
  icon,
  color,
  to,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  color: string;
  to?: string;
}) {
  const content = (
    <div className="card flex items-center gap-4 p-4 transition hover:border-brand-200 hover:shadow-[0_12px_24px_rgba(34,211,238,0.08)]">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-slate-400">{label}</p>
        <p className="mt-0.5 text-lg font-extrabold text-slate-800">{value}</p>
        <p className="text-[10px] text-slate-400">{hint}</p>
      </div>
    </div>
  );

  if (!to) return content;

  return (
    <Link
      to={to}
      className="block focus:outline-none focus:ring-4 focus:ring-brand-100"
    >
      {content}
    </Link>
  );
}

const quickLinks = [
  { to: "/templates", label: "القوالب المعدّلة", icon: FolderOpen },
  { to: "/login", label: "نصوص صفحة الدخول", icon: Layers },
  { to: "/ads", label: "إدارة الإعلانات", icon: Megaphone },
  { to: "/animations", label: "الحركات والتأثيرات", icon: Sparkles },
  { to: "/visibility", label: "إظهار وإخفاء العناصر", icon: Image },
  { to: "/prices", label: "تعديل أسعار الكروت", icon: Tag },
  { to: "/stores", label: "أماكن بيع الكروت", icon: Store },
  { to: "/wallet", label: "المحفظة والكود", icon: Wallet },
  { to: "/speeds", label: "السرعات والباقات", icon: Gauge },
  { to: "/theme", label: "الألوان والخطوط", icon: Palette },
  { to: "/export", label: "تصدير الحزمة", icon: Package },
];

export function DashboardPage() {
  const config = useConfig();
  const prices = config.login.prices.items;
  const stores = config.login.stores.items;
  const speeds = config.login.speed.options;
  const ads = config.ads.items;
  const files = listTemplatePaths();

  return (
    <div className="space-y-5">
      <div className="card relative overflow-hidden bg-ink-900 p-6 text-white">
        <div className="absolute -start-10 -top-16 h-48 w-48 rounded-full bg-brand-500/25 blur-2xl" />
        <div className="absolute -bottom-20 end-10 h-52 w-52 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="badge bg-white/10 text-brand-200">
              <BadgeCheck className="h-3.5 w-3.5" />
              نسخة محلية — قوالبك في ملف على جهازك
            </span>
            <h1 className="mt-3 text-xl font-extrabold sm:text-2xl">
              أهلاً بك في لوحة تحكم فكر سوفت
            </h1>
            <p className="mt-2 max-w-2xl text-[12px] leading-6 text-slate-300">
              عدّل نصوص وألوان وإعلانات وحركات وظهور عناصر القالب، شاهد النتيجة
              مباشرة، واحفظ كل عميل كقالب في ملف على جهازك. ثم صدّر ملف{" "}
              <code dir="ltr">config.js</code> أو حزمة ZIP كاملة جاهزة للرفع إلى
              MikroTik.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/export"
                className="btn bg-white text-ink-900 hover:bg-brand-50"
              >
                تصدير الحزمة
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/general"
                className="btn border border-white/15 bg-white/5 text-white hover:bg-white/10"
              >
                الإعدادات العامة
              </Link>
            </div>
          </div>
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-2">
            <img
              src={logoUrl}
              alt="فكر سوفت"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="ملفات القالب"
          value={String(files.length)}
          hint="جاهزة داخل حزمة ZIP"
          icon={<Layers className="h-5 w-5 text-brand-600" />}
          color="bg-brand-50"
          to="/export"
        />
        <Stat
          label="الإعلانات"
          value={`${ads.filter((item) => item.visible).length} / ${ads.length}`}
          hint={
            config.ads.enabled
              ? `تتغير كل ${config.ads.interval} ثانية`
              : "الإعلانات معطّلة"
          }
          icon={<Megaphone className="h-5 w-5 text-amber-600" />}
          color="bg-amber-50"
          to="/ads"
        />
        <Stat
          label="الحركات"
          value={config.animations.enabled ? config.animations.type : "معطّلة"}
          hint={`${config.animations.duration} مللي ثانية`}
          icon={<Sparkles className="h-5 w-5 text-emerald-600" />}
          color="bg-emerald-50"
          to="/animations"
        />
        <Stat
          label="وضع الألوان"
          value={config.theme.mode === "light" ? "نهاري" : "ليلي"}
          hint={config.brand.name}
          icon={
            config.theme.mode === "light" ? (
              <Sun className="h-5 w-5 text-sky-600" />
            ) : (
              <Moon className="h-5 w-5 text-sky-600" />
            )
          }
          color="bg-sky-50"
          to="/theme"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="فئات الكروت"
          value={`${prices.filter((item) => item.visible).length} / ${prices.length}`}
          hint="ظاهرة من إجمالي الفئات"
          icon={<Tag className="h-5 w-5 text-amber-600" />}
          color="bg-amber-50"
          to="/prices"
        />
        <Stat
          label="أماكن البيع"
          value={`${stores.filter((item) => item.visible).length} / ${stores.length}`}
          hint="ظاهرة من إجمالي الأماكن"
          icon={<Store className="h-5 w-5 text-teal-600" />}
          color="bg-teal-50"
          to="/stores"
        />
        <Stat
          label="خيارات السرعة"
          value={`${speeds.filter((item) => item.visible).length} / ${speeds.length}`}
          hint="ظاهرة من إجمالي الخيارات"
          icon={<Gauge className="h-5 w-5 text-sky-600" />}
          color="bg-sky-50"
          to="/speeds"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title="اختصارات سريعة"
          description="الوصول المباشر لأكثر الأقسام استخداماً"
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 text-[12px] font-bold text-slate-600 transition hover:border-brand-100 hover:bg-brand-50 hover:text-brand-700"
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="قبل الرفع إلى الراوتر"
          description="خطوات مختصرة لضمان وصول التعديلات"
        >
          <ol className="space-y-2.5">
            {[
              "عدّل ما تحتاجه ثم اضغط «حفظ».",
              "افتح قسم التصدير وأنشئ حزمة ZIP.",
              "فك الحزمة داخل مجلد Hotspot في الراوتر (Files).",
              "تأكد من بقاء أسماء الملفات كما هي: login.html، status.html، ...",
              "اختبر تسجيل الدخول والخروج من جهاز عميل حقيقي.",
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                  {index + 1}
                </span>
                <span className="text-[12px] leading-6 text-slate-600">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </SectionCard>
      </div>

      <SectionCard
        title="ملاحظات مهمة"
        description="قيود تقنية يجب معرفتها قبل التعديل"
        action={
          <span className="badge bg-amber-50 text-amber-700">
            اقرأ قبل النشر
          </span>
        }
      >
        <ul className="space-y-2 text-[12px] leading-6 text-slate-600">
          <li>
            • متغيرات RouterOS مثل <code dir="ltr">$(username)</code> لا تظهر
            داخل الإعدادات، لأنها تُستبدل من الراوتر ولا يجوز حذفها.
          </li>
          <li>
            • خيار السرعة يُرسل مع بيانات الدخول فقط؛ RouterOS لا يطبّق السرعة
            تلقائياً ما لم تكن هناك إعدادات مطابقة في الراوتر.
          </li>
          <li>
            • بيانات صفحة الحالة (الوقت، البيانات، الرصيد) كلها من RouterOS؛ لا
            تعرض اللوحة أي قيمة مُقدَّرة.
          </li>
          <li>
            • إذا فشل تحميل <code dir="ltr">config.js</code> يبقى القالب يعمل
            بالنصوص الافتراضية داخل صفحات HTML، ولن يتوقف تسجيل الدخول.
          </li>
          <li>
            • لا تستخدم خطوطاً أو صوراً من الإنترنت؛ عملاء ما قبل المصادقة قد لا
            يصلون إلا إلى الراوتر.
          </li>
        </ul>
      </SectionCard>
    </div>
  );
}
