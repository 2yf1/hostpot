import { AlertTriangle, Gauge, Plus } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import type { SpeedOption } from "../types/config";
import {
  EmptyState,
  Field,
  PageHeader,
  RowActions,
  SectionCard,
  TextField,
  ToggleField,
} from "../components/ui";

export function SpeedsPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const options = config.login.speed.options;
  const selectedDefault = config.login.speed.default;

  const visibleOptions = options.filter((option) => option.visible);
  const duplicates = options
    .map((option) => option.id)
    .filter((id, index, all) => id && all.indexOf(id) !== index);
  const invalidIds = options.filter(
    (option) => option.id && !/^[a-zA-Z0-9_-]+$/.test(option.id),
  );
  const defaultMissing =
    options.length > 0 &&
    !options.some(
      (option) => option.visible && option.id === selectedDefault,
    );

  const setOptions = (next: SpeedOption[]) =>
    update("login.speed.options", next);

  const addOption = () => {
    let counter = options.length + 1;
    let id = `speed_${counter}`;
    while (options.some((option) => option.id === id)) {
      counter += 1;
      id = `speed_${counter}`;
    }
    setOptions([
      ...options,
      {
        id,
        name: "سرعة جديدة",
        emoji: "⚡",
        rate: "1M/2M",
        visible: true,
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="السرعات والباقات"
        description="محدد السرعة في صفحة الدخول. القيمة تُرسل مع بيانات الدخول فقط."
      />

      <SectionCard
        title="المحدد والنافذة"
        description="يظهر أعلى حقل رقم الكرت في صفحة الدخول."
        icon={<Gauge className="h-4 w-4" />}
      >
        <ToggleField
          path="login.speed.enabled"
          label="إظهار محدد السرعة"
          description="عند التعطيل يختفي المحدد من صفحة الدخول."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.speed.label" label="تسمية الحقل" />
          <TextField path="login.speed.modalTitle" label="عنوان النافذة" />
          <TextField
            path="login.speed.modalSubtitle"
            label="وصف النافذة"
          />
          <Field
            label="السرعة الافتراضية"
            hint="تُستخدم عند أول زيارة قبل اختيار المستخدم."
          >
            <select
              className="input"
              value={selectedDefault}
              onChange={(event) =>
                update("login.speed.default", event.target.value)
              }
            >
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} {option.emoji}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {defaultMissing ? (
          <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-700">
            <AlertTriangle className="h-4 w-4" />
            السرعة الافتراضية غير ظاهرة أو غير موجودة. سيختار القالب أول سرعة
            ظاهرة تلقائياً.
          </p>
        ) : null}

        <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-700">
          مهم: RouterOS لا يطبّق السرعة تلقائياً. الحقل
          <code dir="ltr" className="mx-1">speed_select</code>
          يُرسل مع تسجيل الدخول، ويجب أن تكون هناك إعدادات مطابقة في الراوتر
          (مثل user profile أو queue) لتفعيلها.
        </p>
      </SectionCard>

      <SectionCard
        title={`خيارات السرعة (${options.length})`}
        description="المعرّف يُستخدم في data-speed ويُرسل ضمن الحقل speed_select."
        action={
          <button type="button" className="btn-soft" onClick={addOption}>
            <Plus className="h-4 w-4" />
            إضافة سرعة
          </button>
        }
      >
        {duplicates.length > 0 ? (
          <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-bold text-red-600">
            <AlertTriangle className="h-4 w-4" />
            معرّفات مكررة: {Array.from(new Set(duplicates)).join(", ")}
          </p>
        ) : null}
        {invalidIds.length > 0 ? (
          <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-bold text-red-600">
            <AlertTriangle className="h-4 w-4" />
            المعرّف يجب أن يحتوي حروفاً إنجليزية وأرقاماً و _ أو - فقط.
          </p>
        ) : null}

        {options.length === 0 ? (
          <EmptyState text="لا توجد خيارات سرعة. أضف خياراً واحداً على الأقل." />
        ) : null}

        <div className="space-y-2">
          {options.map((option, index) => (
            <div
              key={index}
              className={`rounded-xl border p-3 ${
                option.visible
                  ? "border-slate-100 bg-slate-50/50"
                  : "border-dashed border-slate-200 bg-slate-50 opacity-70"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">
                  الخيار {index + 1}
                  {visibleOptions.length > 0 &&
                  option.id === selectedDefault &&
                  option.visible
                    ? " — الافتراضي"
                    : ""}
                </span>
                <RowActions
                  index={index}
                  total={options.length}
                  visible={option.visible}
                  onMove={(from, to) => setOptions(moveItem(options, from, to))}
                  onToggle={() =>
                    setOptions(
                      options.map((entry, i) =>
                        i === index
                          ? { ...entry, visible: !entry.visible }
                          : entry,
                      ),
                    )
                  }
                  onDelete={() =>
                    setOptions(options.filter((_, i) => i !== index))
                  }
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-[1fr_0.8fr_1.2fr_1fr]">
                <TextField
                  path={`login.speed.options.${index}.name`}
                  label="اسم الباقة"
                />
                <TextField
                  path={`login.speed.options.${index}.id`}
                  label="المعرّف"
                  dir="ltr"
                />
                <TextField
                  path={`login.speed.options.${index}.rate`}
                  label="المعدل المعروض"
                  dir="ltr"
                  hint="مثال: 256K/1M"
                />
                <TextField
                  path={`login.speed.options.${index}.emoji`}
                  label="الرمز"
                  hint="إيموجي أو حرف واحد"
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
