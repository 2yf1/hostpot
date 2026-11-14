import { LogOut } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import {
  EmptyState,
  PageHeader,
  RowActions,
  SectionCard,
  TextField,
} from "../components/ui";

export function LogoutPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const details = config.logout.details;
  const setDetails = (next: typeof details) => update("logout.details", next);

  return (
    <div className="space-y-4">
      <PageHeader
        title="إعدادات صفحة الخروج"
        description="نصوص صفحة ملخص الجلسة وخيارات إعادة الدخول."
      />

      <SectionCard
        title="الرسالة الرئيسية"
        icon={<LogOut className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="logout.title" label="عنوان الصفحة (Title)" />
          <TextField path="logout.heading" label="عنوان رسالة الخروج" />
          <TextField path="logout.message" label="نص رسالة الخروج" />
          <TextField path="logout.detailsTitle" label="عنوان ملخص الجلسة" />
        </div>
      </SectionCard>

      <SectionCard
        title="تسميات ملخص الجلسة"
        description="يمكنك ترتيب وإخفاء أي عنصر من ملخص خروج الجلسة."
      >
        <div className="space-y-2">
          {details.length === 0 ? (
            <EmptyState text="لا توجد عناصر ملخص. أضف عنصرًا جديدًا لعرضه." />
          ) : null}
          {details.map((item, index) => (
            <div
              key={item.key || index}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  العنصر {index + 1}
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
                  path={`logout.details.${index}.key`}
                  label="المفتاح"
                />
                <TextField
                  path={`logout.details.${index}.label`}
                  label="اسم العنصر"
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="أزرار إعادة الدخول">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            path="logout.currentLoginText"
            label="زر الدخول بالكرت الحالي"
          />
          <TextField path="logout.newLoginText" label="زر الدخول بكرت آخر" />
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          سلوك الزرّين ثابت في القالب: الأول يمرّر
          <code dir="ltr" className="mx-1">
            action=current
          </code>
          والثاني يمرّر
          <code dir="ltr" className="mx-1">
            action=new&amp;clear=1
          </code>
          — لا تغيّر هذه الصفحة المنطق، فقط النصوص.
        </p>
      </SectionCard>

      <SectionCard title="التذييل">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="logout.footer.name" label="اسم التذييل" />
          <TextField path="logout.footer.text" label="نص التذييل" />
        </div>
      </SectionCard>
    </div>
  );
}
