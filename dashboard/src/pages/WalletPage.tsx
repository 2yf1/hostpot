import { Plus, Wallet } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import {
  EmptyState,
  ImageField,
  PageHeader,
  RowActions,
  SectionCard,
  TextField,
  ToggleField,
} from "../components/ui";

export function WalletPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const steps = config.login.wallet.steps;

  const setSteps = (next: string[]) => update("login.wallet.steps", next);

  return (
    <div className="space-y-4">
      <PageHeader
        title="إعدادات المحفظة"
        description="بطاقة محفظة جيب وخطوات الشراء وكود الشبكة القابل للنسخ."
      />

      <SectionCard
        title="بطاقة المحفظة"
        description="أيقونة المحفظة وعنوانها وكود الشبكة"
        icon={<Wallet className="h-4 w-4" />}
      >
        <ToggleField
          path="login.wallet.enabled"
          label="تفعيل بطاقة المحفظة"
          description="عند التعطيل تختفي البطاقة وخطواتها من صفحة الدخول."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.wallet.title" label="عنوان البطاقة" />
          <TextField
            path="login.wallet.code"
            label="كود الشبكة"
            dir="ltr"
            hint="هذا هو الكود الذي يُنسخ عند الضغط على البطاقة."
          />
          <TextField path="login.wallet.codeLabel" label="نص «انقر لنسخ»" />
          <TextField path="login.wallet.copyToast" label="رسالة نجاح النسخ" />
        </div>
        <ImageField
          path="login.wallet.logoUrl"
          label="شعار المحفظة"
          hint="اتركه img/jaib.svg للاحتفاظ بشعار القالب."
        />
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          زر النسخ يستخدم الكود أعلاه ديناميكياً؛ لا حاجة لتعديل JavaScript.
        </p>
      </SectionCard>

      <SectionCard
        title={`خطوات الشراء (${steps.length})`}
        description="استخدم {code} داخل أي خطوة لإدراج كود الشبكة تلقائياً."
        action={
          <button
            type="button"
            className="btn-soft"
            onClick={() => setSteps([...steps, "خطوة جديدة"])}
          >
            <Plus className="h-4 w-4" />
            إضافة خطوة
          </button>
        }
      >
        {steps.length === 0 ? (
          <EmptyState text="لا توجد خطوات. أضف خطوة واحدة على الأقل." />
        ) : null}

        <div className="space-y-2">
          {steps.map((step, index) => (
            <div
              key={index}
              className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5"
            >
              <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
                {index + 1}
              </span>
              <input
                className="input flex-1"
                value={step}
                onChange={(event) =>
                  setSteps(
                    steps.map((entry, i) =>
                      i === index ? event.target.value : entry,
                    ),
                  )
                }
              />
              <RowActions
                index={index}
                total={steps.length}
                onMove={(from, to) => setSteps(moveItem(steps, from, to))}
                onDelete={() => setSteps(steps.filter((_, i) => i !== index))}
              />
            </div>
          ))}
        </div>

        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          مثال: <span dir="ltr">كود الشبكة : {"{code}"}</span> سيتحول إلى كود
          الشبكة الفعلي عند العرض.
        </p>
      </SectionCard>
    </div>
  );
}
