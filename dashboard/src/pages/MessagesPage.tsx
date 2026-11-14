import { AlertTriangle, CheckCircle2, Megaphone } from "lucide-react";
import { PageHeader, SectionCard, TextField } from "../components/ui";

export function MessagesPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="الإعلان ورسائل الصفحات"
        description="نصوص صفحات الإعلان والأخطاء ونجاح الدخول."
      />

      <SectionCard
        title="صفحة الإعلان (radvert.html)"
        description="تظهر أثناء الإعلان الإجباري قبل إعادة التوجيه."
        icon={<Megaphone className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="advert.title" label="عنوان الصفحة" />
          <TextField path="advert.heading" label="العنوان الرئيسي" />
          <TextField path="advert.manualText" label="نص زر الفتح اليدوي" />
          <TextField path="advert.footer" label="نص التذييل" />
        </div>
        <TextField path="advert.message" label="رسالة الانتظار" />
      </SectionCard>

      <SectionCard
        title="صفحة الخطأ (error.html)"
        description="رسالة RouterOS الفعلية $(error) تظهر كما هي أسفل الوصف."
        icon={<AlertTriangle className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="error.title" label="عنوان الصفحة" />
          <TextField path="error.heading" label="العنوان الرئيسي" />
          <TextField path="error.descriptionLine1" label="الوصف — السطر الأول" />
          <TextField path="error.descriptionLine2" label="الوصف — السطر الثاني" />
          <TextField path="error.backText" label="نص زر العودة" />
          <TextField path="error.footer" label="نص التذييل" />
        </div>
      </SectionCard>

      <SectionCard
        title="صفحة نجاح الدخول (alogin.html)"
        description="تظهر لحظة نجاح المصادقة قبل التحويل للصفحة المطلوبة."
        icon={<CheckCircle2 className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="alogin.title" label="عنوان الصفحة" />
          <TextField path="alogin.heading" label="العنوان الرئيسي" />
          <TextField path="alogin.messageLine1" label="الرسالة — السطر الأول" />
          <TextField path="alogin.messageLine2" label="الرسالة — السطر الثاني" />
          <TextField path="alogin.linkText" label="نص رابط التحويل اليدوي" />
          <TextField path="alogin.footer" label="نص التذييل" />
        </div>
      </SectionCard>
    </div>
  );
}
