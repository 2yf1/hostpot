import { Eye, Info, LayoutPanelTop } from "lucide-react";
import { PageHeader, SectionCard, ToggleField } from "../components/ui";

const groups = [
  {
    title: "صفحة تسجيل الدخول",
    description:
      "ملاحظة: مفتاح «الترحيب» هنا مستقل عن login.welcome.enabled، وأي عنصر معطّل هنا يبقى مخفياً حتى لو كان مفعّلاً في صفحته.",
    fields: [
      { key: "login.brand", label: "شعار واسم الشبكة العلوي" },
      { key: "login.ads", label: "شريط الإعلانات" },
      { key: "login.welcome", label: "بانر الترحيب" },
      { key: "login.ticker", label: "الشريط المتحرك للرسائل" },
      { key: "login.wallet", label: "بطاقة المحفظة" },
      { key: "login.speed", label: "محدد السرعة" },
      { key: "login.voucher", label: "حقل رقم الكرت" },
      { key: "login.submit", label: "زر الدخول" },
      { key: "login.prices", label: "زر أسعار الكروت" },
      { key: "login.stores", label: "زر أماكن بيع الكروت" },
      { key: "login.contact", label: "صندوق معلومات التواصل" },
      { key: "login.copyright", label: "نص حقوق النشر السفلي" },
    ],
  },
  {
    title: "صفحة الحالة",
    description:
      "مفتاحا الإعلانات والتحديث هنا يعملان فوق إعدادات أقسامهما؛ التعطيل هنا يخفي العنصر نهائياً.",
    fields: [
      { key: "status.brand", label: "شعار واسم الشبكة العلوي" },
      { key: "status.ads", label: "شريط الإعلانات" },
      { key: "status.success", label: "بطاقة نجاح الاتصال" },
      { key: "status.greeting", label: "سطر التحية" },
      { key: "status.details", label: "قائمة تفاصيل الجلسة" },
      { key: "status.refresh", label: "مفتاح التحديث التلقائي" },
      { key: "status.rest", label: "عداد و زر الدخول للاستراحة" },
      { key: "status.speed", label: "زر تغيير السرعة" },
      { key: "status.logout", label: "زر تسجيل الخروج" },
      { key: "status.footer", label: "التذييل" },
    ],
  },
  {
    title: "صفحة الخروج",
    description: "ملخص الجلسة وخيارات إعادة الدخول والتذييل.",
    fields: [
      { key: "logout.brand", label: "شعار واسم الشبكة العلوي" },
      { key: "logout.ads", label: "شريط الإعلانات" },
      { key: "logout.details", label: "ملخص الجلسة" },
      { key: "logout.actions", label: "أزرار إعادة الدخول" },
      { key: "logout.footer", label: "التذييل" },
    ],
  },
  {
    title: "الصفحات البسيطة",
    description: "صفحات الخطأ والإعلان ونجاح الدخول.",
    fields: [
      { key: "error.brand", label: "صفحة الخطأ — الشعار" },
      { key: "error.footer", label: "صفحة الخطأ — التذييل" },
      { key: "advert.brand", label: "صفحة الإعلان — الشعار" },
      { key: "advert.ads", label: "صفحة الإعلان — الإعلانات" },
      { key: "advert.footer", label: "صفحة الإعلان — التذييل" },
      { key: "alogin.brand", label: "صفحة نجاح الدخول — الشعار" },
      { key: "alogin.footer", label: "صفحة نجاح الدخول — التذييل" },
    ],
  },
];

export function VisibilityPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="إظهار وإخفاء العناصر"
        description="تحكم كامل في العناصر الظاهرة لكل صفحة، دون حذف أي وظيفة من القالب."
      />

      <SectionCard
        title="كيف تعمل هذه الصفحة؟"
        description="الإخفاء هنا بصري فقط — الوظائف والمتغيرات تبقى موجودة في HTML."
        icon={<Info className="h-4 w-4" />}
      >
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-700">
          مفتاح القسم في صفحته الأصلية (مثل «تفعيل المحفظة» أو «إظهار زر
          الأسعار») يبقى المرجع الأول. إذا عطّلت القسم هناك فلن يظهر حتى لو كان
          مفعّلاً هنا. والعكس: تعطيله هنا يخفيه دائماً.
        </p>
      </SectionCard>

      {groups.map((group) => (
        <SectionCard
          key={group.title}
          title={group.title}
          description={group.description}
          icon={<LayoutPanelTop className="h-4 w-4" />}
        >
          <div className="grid gap-2">
            {group.fields.map((field) => (
              <ToggleField
                key={field.key}
                path={`visibility.${field.key}`}
                label={field.label}
              />
            ))}
          </div>
        </SectionCard>
      ))}

      <SectionCard
        title="ملاحظة"
        description="لا يؤثر هذا القسم على روابط RouterOS أو آلية الدخول."
        icon={<Eye className="h-4 w-4" />}
      >
        <p className="text-[12px] leading-6 text-slate-600">
          العناصر المخفية تُستبعد من العرض فقط، لذلك تبقى صفحات RouterOS الأصلية
          (login / status / logout) قادرة على العمل حتى لو أخفيت كل عناصر
          الواجهة. لا تخفِ حقل الكرت وزر الدخول معاً إلا إذا كنت تستخدم الدخول
          التلقائي عبر MAC.
        </p>
      </SectionCard>
    </div>
  );
}
