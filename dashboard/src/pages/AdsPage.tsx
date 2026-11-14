import { ImagePlus, Megaphone, Plus, ShieldCheck } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import type { AdItem } from "../types/config";
import {
  EmptyState,
  ImageField,
  NumberField,
  PageHeader,
  RowActions,
  SectionCard,
  SelectField,
  TextField,
  ToggleField,
} from "../components/ui";

const sequence = (index: number) => String(index + 1).padStart(2, "0");

export function AdsPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const ads = config.ads;

  const setItems = (items: AdItem[]) => update("ads.items", items);
  const addItem = () =>
    setItems([
      ...ads.items,
      {
        image: "",
        caption: "إعلان جديد",
        alt: "",
        link: "",
        visible: true,
      },
    ]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="الإعلانات"
        description="إعلانات مدمجة داخل بطاقة كل صفحة، بصور غير محدودة وإطار عريض 16:9."
      />

      <SectionCard
        title="إعدادات الشريط"
        description="الحركة سلسة ولا تعيد تحميل الصور. تتوقف عند مرور المؤشر أو إخفاء التبويب."
        icon={<Megaphone className="h-4 w-4" />}
      >
        <ToggleField
          path="ads.enabled"
          label="تفعيل الإعلانات"
          description="عند التعطيل يختفي الشريط من كل الصفحات دفعة واحدة."
        />
        <ToggleField
          path="ads.autoplay"
          label="الانتقال التلقائي"
          description="عند التعطيل يبقى الشريط ثابتاً مع إمكانية التنقل بالنقاط."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField
            path="ads.interval"
            label="مدة العرض"
            min={3}
            max={120}
            step={1}
            suffix="ثانية"
            hint="أقل قيمة مسموحة 3 ثوانٍ. الافتراضي 8."
          />
          <SelectField
            path="ads.items.length"
            label="عدد الإعلانات الحالي"
            hint="يُدار من قائمة الإعلانات أسفل الصفحة."
            options={[{ value: "0", label: `${ads.items.length} إعلان` }]}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="صفحات ظهور الإعلانات"
        description="يمكن إظهار الشريط في صفحة وإخفاؤه في أخرى."
        icon={<ShieldCheck className="h-4 w-4" />}
      >
        <div className="grid gap-2">
          <ToggleField
            path="ads.pages.login"
            label="صفحة تسجيل الدخول"
            description="داخل البطاقة، بعد الترويسة والرسائل."
          />
          <ToggleField
            path="ads.pages.status"
            label="صفحة الحالة"
            description="داخل البطاقة، بعد سطر التحية."
          />
          <ToggleField
            path="ads.pages.advert"
            label="صفحة الإعلان (radvert)"
            description="داخل بطاقة الإعلان الإجباري."
          />
          <ToggleField
            path="ads.pages.logout"
            label="صفحة الخروج"
            description="معطّلة افتراضياً — لا إعلانات في صفحة الخروج."
          />
        </div>
      </SectionCard>

      <SectionCard
        title={`قائمة الإعلانات (${ads.items.length})`}
        description="الترتيب هنا هو ترتيب العرض. الأرقام 01 و02 و03 هي تسلسل الصور."
        icon={<ImagePlus className="h-4 w-4" />}
        action={
          <button type="button" className="btn-soft" onClick={addItem}>
            <Plus className="h-4 w-4" />
            إضافة إعلان
          </button>
        }
      >
        {ads.items.length === 0 ? (
          <EmptyState text="لا توجد إعلانات. أضف صورة واحدة على الأقل ليظهر الشريط." />
        ) : null}

        <div className="space-y-3">
          {ads.items.map((item, index) => (
            <div
              key={index}
              className={`rounded-2xl border p-3 ${
                item.visible
                  ? "border-slate-100 bg-slate-50/50"
                  : "border-dashed border-slate-200 bg-slate-50 opacity-70"
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-brand-600 px-2 text-[11px] font-extrabold text-white">
                    {sequence(index)}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    {item.visible ? "ظاهر" : "مخفي"}
                  </span>
                </div>
                <RowActions
                  index={index}
                  total={ads.items.length}
                  visible={item.visible}
                  onMove={(from, to) => setItems(moveItem(ads.items, from, to))}
                  onToggle={() =>
                    setItems(
                      ads.items.map((entry, i) =>
                        i === index
                          ? { ...entry, visible: !entry.visible }
                          : entry,
                      ),
                    )
                  }
                  onDelete={() =>
                    setItems(ads.items.filter((_, i) => i !== index))
                  }
                />
              </div>

              <div className="grid gap-3 md:grid-cols-[190px_1fr]">
                <div>
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                    {item.image ? (
                      <>
                        <img
                          src={item.image}
                          alt=""
                          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-lg"
                          aria-hidden="true"
                        />
                        <img
                          src={item.image}
                          alt={item.alt || item.caption || "إعلان"}
                          className="relative h-full w-full object-contain"
                        />
                      </>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1 text-[11px] text-slate-400">
                        <ImagePlus className="h-6 w-6" />
                        لم تُضف صورة
                      </div>
                    )}
                  </div>
                  <p className="mt-1.5 text-center text-[10px] font-bold text-slate-400">
                    معاينة الإطار 16:9 — {sequence(index)}
                  </p>
                </div>

                <div className="grid content-start gap-3">
                  <ImageField
                    path={`ads.items.${index}.image`}
                    label={`صورة الإعلان ${sequence(index)}`}
                    maxSize={1600}
                    hint="يُفضَّل عريض 1600×900 بصيغة WebP. تُضغط الصورة تلقائياً عند الرفع."
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField
                      path={`ads.items.${index}.caption`}
                      label="نص الشريط أسفل الصورة"
                      placeholder="اختياري"
                    />
                    <TextField
                      path={`ads.items.${index}.alt`}
                      label="الوصف البديل (Alt)"
                      hint="مهم لقارئ الشاشة وللبحث."
                    />
                  </div>
                  <TextField
                    path={`ads.items.${index}.link`}
                    label="رابط عند الضغط"
                    dir="ltr"
                    placeholder="https://example.com"
                    hint="اتركه فارغاً لجعل الصورة غير قابلة للضغط."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="btn-soft w-full" onClick={addItem}>
          <Plus className="h-4 w-4" />
          إضافة إعلان جديد
        </button>
      </SectionCard>

      <SectionCard
        title="دليل الصور"
        description="التزم بهذه القواعد لأفضل نتيجة على الهواتف والأجهزة الضعيفة."
      >
        <ul className="space-y-2 text-[12px] leading-6 text-slate-600">
          <li>
            • الأبعاد المثالية: <strong>عريض 16:9</strong> مثل
            <span dir="ltr" className="mx-1 font-mono">
              1600×900
            </span>
            — أقل من ذلك قد يظهر غير حاد.
          </li>
          <li>
            • الصيغة المفضلة: <strong>WebP</strong>، ثم PNG أو JPG. الصور
            الشفافة (PNG/SVG) مدعومة.
          </li>
          <li>
            • الحد الأقصى للملف قبل الضغط: <strong>6 ميجابايت</strong>. تُحوَّل
            الصورة تلقائياً إلى WebP بحد أقصى 1600 بكسل.
          </li>
          <li>
            • الصورة تُعرض كاملة دون قص
            (<code dir="ltr">object-fit: contain</code>) فوق خلفية مموّهة
            مكبّرة، لذا لا تضع نصوصاً ملتصقة بالحواف تماماً.
          </li>
          <li>
            • يمكنك رفع عدد غير محدود من الإعلانات؛ يُفضَّل 3–6 إعلانات لتجربة
            أسرع.
          </li>
        </ul>
      </SectionCard>
    </div>
  );
}
