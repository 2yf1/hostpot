import { Activity, Gauge, Info, ListChecks } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import {
  EmptyState,
  PageHeader,
  RowActions,
  SectionCard,
  TextField,
  ToggleField,
} from "../components/ui";

export function StatusPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const details = config.status.details;
  const setDetails = (next: typeof details) => update("status.details", next);

  return (
    <div className="space-y-4">
      <PageHeader
        title="إعدادات صفحة الحالة"
        description="نصوص status.html — كل القيم الرقمية تبقى من RouterOS ولا تُقدَّر هنا."
      />

      <SectionCard
        title="العنوان ورسالة النجاح"
        description="ترويسة الصفحة وبطاقة نجاح الاتصال"
        icon={<Activity className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="status.title" label="عنوان الصفحة (Title)" />
          <TextField path="status.subtitle" label="الوصف بجانب اسم الشبكة" />
          <TextField path="status.successTitle" label="عنوان رسالة النجاح" />
          <TextField path="status.successText" label="نص رسالة النجاح" />
        </div>
      </SectionCard>

      <SectionCard
        title="التحية"
        description="اسم المستخدم وقيم الجلسة تبقى متغيرات RouterOS."
        icon={<Info className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            path="status.greetingTrial"
            label="تحية المستخدم التجريبي"
          />
          <TextField
            path="status.greetingUserPrefix"
            label="بادئة تحية المستخدم العادي"
            hint="يظهر بعدها $(username) مباشرة."
          />
        </div>
      </SectionCard>

      <SectionCard
        title="تفاصيل الجلسة"
        description="يمكنك ترتيب وإخفاء أي عنصر من تفاصيل الجلسة الظاهرة في صفحة الحالة."
        icon={<ListChecks className="h-4 w-4" />}
      >
        <TextField path="status.detailsTitle" label="عنوان قسم التفاصيل" />
        <div className="space-y-2">
          {details.length === 0 ? (
            <EmptyState text="لا توجد عناصر تفاصيل. أضف عنصرًا جديدًا لعرضه." />
          ) : null}
          {details.map((item, index) => (
            <div
              key={item.key || index}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  المسار {index + 1}
                </span>
                <RowActions
                  index={index}
                  total={details.length}
                  visible={item.visible}
                  onMove={(from, to) => setDetails(moveItem(details, from, to))}
                  onToggle={() =>
                    setDetails(
                      details.map((entry, i) =>
                        i === index
                          ? { ...entry, visible: !entry.visible }
                          : entry,
                      ),
                    )
                  }
                  onDelete={() =>
                    setDetails(details.filter((_, i) => i !== index))
                  }
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <TextField
                  path={`status.details.${index}.key`}
                  label="المفتاح"
                />
                <TextField
                  path={`status.details.${index}.label`}
                  label="اسم العنصر"
                />
              </div>
            </div>
          ))}
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          بطاقة «السرعة الحالية» تقرأ تقدير المتصفح فقط (
          <code dir="ltr">navigator.connection</code>) وتظهر «—» إذا لم يدعمه
          المتصفح. لا يوجد أي رقم مُقدَّر من لوحة التحكم.
        </p>
      </SectionCard>

      <SectionCard
        title="الدخول للاستراحة"
        description="زر وعداد لتوجيه العميل إلى صفحة الاستراحة، مع إعدادات نصية وتحويل تلقائي."
      >
        <ToggleField
          path="status.rest.enabled"
          label="تفعيل زر الاستراحة"
          description="إذا كان غير مفعّل، يختفي الزر والعداد من صفحة الحالة."
        />
        <ToggleField
          path="status.rest.showButton"
          label="إظهار زر الدخول للاستراحة"
          description="إذا كان متوقفاً، يبقى العدّاد فقط إن كان التلقائي فعالاً."
        />
        <ToggleField
          path="status.rest.autoRedirect"
          label="التوجيه التلقائي عند انتهاء الوقت"
          description="عند إيقافه، يظل الزر يعمل فقط عند النقر."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="status.rest.buttonText" label="نص الزر" />
          <TextField path="status.rest.label" label="نص العداد العلوي" />
          <TextField path="status.rest.link" label="رابط الاستراحة" />
          <TextField path="status.rest.seconds" label="الوقت بالثواني" />
          <TextField path="status.rest.countdownText" label="نص العدّاد" />
          <TextField path="status.rest.unitText" label="وحدة العدّاد" />
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          يظهر العداد فوق الحاوية مباشرة كـ نص عادي بدون صندوق، ويمكن ضبط عدد
          الثواني قبل التوجيه. الرابط الحقيقي يفتح في نفس الصفحة أو يغير الموقع
          تلقائياً حسب الإعدادات.
        </p>
      </SectionCard>

      <SectionCard
        title="تغيير السرعة"
        description="إنهاء الجلسة ثم إعادة الدخول بالكرت نفسه مع السرعة الجديدة."
        icon={<Gauge className="h-4 w-4" />}
      >
        <ToggleField
          path="status.speedChange.enabled"
          label="إظهار زر تغيير السرعة"
          description="لا يظهر في جلسات الدخول بالـ MAC."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="status.speedChange.buttonText" label="نص الزر" />
          <TextField path="status.speedChange.title" label="عنوان النافذة" />
          <TextField
            path="status.speedChange.subtitle"
            label="وصف النافذة"
            hint="اشرح للعميل أن الجلسة ستُعاد."
          />
          <TextField
            path="status.speedChange.currentLabel"
            label="تسمية السرعة المختارة"
          />
          <TextField
            path="status.speedChange.confirmText"
            label="نص زر التأكيد"
          />
          <TextField
            path="status.speedChange.cancelText"
            label="نص زر الإلغاء"
          />
        </div>
        <TextField
          path="status.speedChange.note"
          label="ملاحظة أسفل الخيارات"
          hint="مثال: يتطلب وجود ملف تعريف مطابق في الراوتر."
        />
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          الآلية الحقيقية: حفظ السرعة في الكوكي ثم تسجيل الخروج والعودة إلى صفحة
          الدخول بمعامل
          <code dir="ltr" className="mx-1">
            action=current&amp;username=…
          </code>
          لتسجيل الدخول من جديد. RouterOS لا يوفّر متغير حالة للسرعة.
        </p>
      </SectionCard>

      <SectionCard title="تسجيل الخروج">
        <TextField path="status.logoutText" label="نص زر تسجيل الخروج" />
      </SectionCard>

      <SectionCard title="التذييل">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="status.footer.name" label="اسم التذييل" />
          <TextField path="status.footer.text" label="نص التذييل" />
        </div>
      </SectionCard>
    </div>
  );
}
