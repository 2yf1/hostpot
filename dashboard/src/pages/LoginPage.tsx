import { MessageSquare, Phone, Plus, Ticket, UserRound } from "lucide-react";
import { useConfigStore, useConfig } from "../lib/store";
import { moveItem } from "../lib/config";
import type { ContactItem, TickerItem } from "../types/config";
import {
  EmptyState,
  Field,
  ImageField,
  PageHeader,
  RowActions,
  SectionCard,
  SelectField,
  TextField,
  ToggleField,
} from "../components/ui";

export function LoginPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const tickerItems = config.login.ticker.items;
  const contactItems = config.login.contact.items;

  const setTicker = (items: TickerItem[]) =>
    update("login.ticker.items", items);

  const setContactItems = (items: ContactItem[]) =>
    update("login.contact.items", items);

  const addTicker = () =>
    setTicker([...tickerItems, { icon: "✦", text: "رسالة جديدة" }]);

  const addContactItem = () =>
    setContactItems([
      ...contactItems,
      {
        type: "phone",
        label: "الهاتف",
        value: "",
        visible: true,
      },
    ]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="إعدادات صفحة الدخول"
        description="كل نص هنا مرتبط بعنصر ظاهر فعلياً في login.html."
      />

      <SectionCard
        title="الترحيب والشريط المتحرك"
        description="البانر العلوي والرسائل الثابتة أعلى النموذج"
        icon={<UserRound className="h-4 w-4" />}
      >
        <ToggleField
          path="login.welcome.enabled"
          label="إظهار بانر الترحيب"
          description="إذا أُخفي، يبقى النموذج ظاهراً بشكل طبيعي."
        />
        <TextField
          path="login.welcome.text"
          label="نص الترحيب"
          hint="يظهر بجانب النقطة الخضراء أعلى النموذج."
        />
        <ToggleField
          path="login.ticker.enabled"
          label="إظهار الشريط المتحرك"
          description="يعرض حتى رسالتين من القائمة أدناه."
        />
        <div className="space-y-2">
          {tickerItems.length === 0 ? (
            <EmptyState text="لا توجد رسائل. أضف رسالة لعرضها في الشريط." />
          ) : null}
          {tickerItems.map((item, index) => (
            <div
              key={index}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  الرسالة {index + 1}
                </span>
                <RowActions
                  index={index}
                  total={tickerItems.length}
                  onMove={(from, to) =>
                    setTicker(moveItem(tickerItems, from, to))
                  }
                  onDelete={() =>
                    setTicker(tickerItems.filter((_, i) => i !== index))
                  }
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-[90px_1fr]">
                <Field label="الرمز">
                  <input
                    className="input text-center"
                    value={item.icon}
                    onChange={(event) =>
                      setTicker(
                        tickerItems.map((entry, i) =>
                          i === index
                            ? { ...entry, icon: event.target.value }
                            : entry,
                        ),
                      )
                    }
                  />
                </Field>
                <TextField
                  path={`login.ticker.items.${index}.text`}
                  label="النص"
                />
              </div>
            </div>
          ))}
          <button type="button" className="btn-soft w-full" onClick={addTicker}>
            <Plus className="h-4 w-4" />
            إضافة رسالة
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="عنوان النموذج وحقل الكرت"
        description="العنوان والوصف وبيانات حقل إدخال رقم الكرت"
        icon={<Ticket className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.heading.title" label="عنوان النموذج" />
          <TextField path="login.heading.subtitle" label="وصف النموذج" />
          <TextField path="login.voucher.label" label="تسمية حقل الكرت" />
          <TextField
            path="login.voucher.placeholder"
            label="نص العنصر النائب (Placeholder)"
          />
          <TextField path="login.voucher.submitText" label="نص زر الدخول" />
          <ImageField
            path="login.voucher.iconUrl"
            label="أيقونة حقل الكرت"
            hint="اتركها img/password.svg للاحتفاظ بأيقونة القالب الأصلية."
          />
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          الأرقام العربية-الهندية تُحوَّل تلقائياً إلى إنجليزية قبل الإرسال،
          والحقل مخفي الاسم ليظل الإرسال عبر حقل RouterOS الأصلي
          <code dir="ltr" className="mx-1">
            username
          </code>
          .
        </p>
      </SectionCard>

      <SectionCard
        title="معلومات التواصل"
        description="صندوق اختياري يظهر أسفل النموذج في نموذج منبثق قابل للترتيب والإخفاء."
        icon={<Phone className="h-4 w-4" />}
      >
        <ToggleField
          path="login.contact.enabled"
          label="إظهار معلومات التواصل"
          description="يظهر الزر فقط إذا كان هناك عنصر واحد على الأقل مرئي."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.contact.title" label="عنوان الصندوق" />
          <TextField path="login.contact.buttonText" label="نص زر التواصل" />
          <TextField
            path="login.contact.modalTitle"
            label="عنوان النافذة المنبثقة"
          />
          <TextField path="login.contact.modalSubtitle" label="وصف النافذة" />
        </div>
        <div className="mt-3 space-y-2">
          {contactItems.length === 0 ? (
            <EmptyState text="لا توجد عناصر تواصل حتى الآن. أضف عنصرًا جديدًا." />
          ) : null}
          {contactItems.map((item, index) => (
            <div
              key={`${item.type}-${index}`}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  عنصر التواصل {index + 1}
                </span>
                <RowActions
                  index={index}
                  total={contactItems.length}
                  visible={item.visible}
                  onMove={(from, to) =>
                    setContactItems(moveItem(contactItems, from, to))
                  }
                  onToggle={() =>
                    setContactItems(
                      contactItems.map((entry, i) =>
                        i === index
                          ? { ...entry, visible: !entry.visible }
                          : entry,
                      ),
                    )
                  }
                  onDelete={() =>
                    setContactItems(contactItems.filter((_, i) => i !== index))
                  }
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <SelectField
                  path={`login.contact.items.${index}.type`}
                  label="نوع العنصر"
                  options={[
                    { value: "phone", label: "هاتف" },
                    { value: "whatsapp", label: "واتساب" },
                    { value: "address", label: "العنوان" },
                  ]}
                />
                <TextField
                  path={`login.contact.items.${index}.label`}
                  label="التسمية"
                />
                <div className="sm:col-span-2">
                  <TextField
                    path={`login.contact.items.${index}.value`}
                    label="القيمة"
                    dir="ltr"
                    placeholder="966500000000 أو عنوان المكتب"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn-soft w-full"
            onClick={addContactItem}
          >
            <Plus className="h-4 w-4" />
            إضافة عنصر تواصل
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="أقسام مرتبطة بصفحة الدخول"
        description="المحفظة والأسعار وأماكن البيع والسرعات لها صفحات مستقلة."
        icon={<MessageSquare className="h-4 w-4" />}
      >
        <div className="grid gap-2 text-[12px] text-slate-500 sm:grid-cols-2">
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            المحفظة ← قسم «إعدادات المحفظة»
          </p>
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            الأسعار ← قسم «أسعار الكروت»
          </p>
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            أماكن البيع ← قسم «أماكن بيع الكروت»
          </p>
          <p className="rounded-xl bg-slate-50 px-3 py-2">
            السرعات ← قسم «السرعات والباقات»
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
