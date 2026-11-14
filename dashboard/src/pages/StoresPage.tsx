import { Plus, Store } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import type { StoreItem } from "../types/config";
import {
  EmptyState,
  PageHeader,
  RowActions,
  SectionCard,
  TextField,
  ToggleField,
} from "../components/ui";

export function StoresPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const items = config.login.stores.items;

  const setItems = (next: StoreItem[]) => update("login.stores.items", next);

  return (
    <div className="space-y-4">
      <PageHeader
        title="أماكن بيع الكروت"
        description="زر جديد بنفس نمط زر الأسعار، يظهر أسفل نموذج الدخول مباشرة."
      />

      <SectionCard
        title="الزر والنافذة"
        description="يعمل بنفس آلية نافذة الأسعار الأصلية تماماً."
        icon={<Store className="h-4 w-4" />}
      >
        <ToggleField
          path="login.stores.enabled"
          label="إظهار زر أماكن بيع الكروت"
          description="عند التعطيل يختفي الزر والنافذة، ويبقى زر الأسعار كما هو."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.stores.buttonText" label="نص الزر" />
          <TextField path="login.stores.title" label="عنوان النافذة" />
          <TextField path="login.stores.subtitle" label="وصف النافذة" />
          <TextField path="login.stores.closeText" label="نص زر الإغلاق" />
        </div>
      </SectionCard>

      <SectionCard
        title={`أماكن البيع (${items.length})`}
        description="الاسم إلزامي. الهاتف والعنوان اختياريان ويظهران تحت الاسم."
        action={
          <button
            type="button"
            className="btn-soft"
            onClick={() =>
              setItems([
                ...items,
                { name: "مكان جديد", phone: "", address: "", visible: true },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            إضافة مكان
          </button>
        }
      >
        <div className="hidden gap-2 px-1 sm:grid sm:grid-cols-[1fr_1fr_1fr_auto]">
          <span className="table-head">اسم المكان</span>
          <span className="table-head">رقم الهاتف</span>
          <span className="table-head">العنوان / الموقع</span>
          <span className="table-head text-center">إجراءات</span>
        </div>

        {items.length === 0 ? (
          <EmptyState text="لا توجد أماكن بيع. أضف مكاناً ليظهر في النافذة." />
        ) : null}

        {items.map((item, index) => (
          <div
            key={index}
            className={`rounded-xl border p-3 ${
              item.visible
                ? "border-slate-100 bg-slate-50/50"
                : "border-dashed border-slate-200 bg-slate-50 opacity-70"
            }`}
          >
            <div className="mb-2 flex items-center justify-between sm:hidden">
              <span className="text-[11px] font-bold text-slate-400">
                المكان {index + 1}
              </span>
              <RowActions
                index={index}
                total={items.length}
                visible={item.visible}
                onMove={(from, to) => setItems(moveItem(items, from, to))}
                onToggle={() =>
                  setItems(
                    items.map((entry, i) =>
                      i === index ? { ...entry, visible: !entry.visible } : entry,
                    ),
                  )
                }
                onDelete={() =>
                  setItems(items.filter((_, i) => i !== index))
                }
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center">
              <TextField
                path={`login.stores.items.${index}.name`}
                label="اسم المكان"
              />
              <TextField
                path={`login.stores.items.${index}.phone`}
                label="رقم الهاتف"
                dir="ltr"
              />
              <TextField
                path={`login.stores.items.${index}.address`}
                label="العنوان / الموقع"
              />
              <div className="hidden sm:block">
                <RowActions
                  index={index}
                  total={items.length}
                  visible={item.visible}
                  onMove={(from, to) => setItems(moveItem(items, from, to))}
                  onToggle={() =>
                    setItems(
                      items.map((entry, i) =>
                        i === index
                          ? { ...entry, visible: !entry.visible }
                          : entry,
                      ),
                    )
                  }
                  onDelete={() =>
                    setItems(items.filter((_, i) => i !== index))
                  }
                />
              </div>
            </div>
          </div>
        ))}

        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          أماكن البيع بيانات تعريفية فقط تظهر للعميل؛ لا تؤثر على مصادقة
          RouterOS أو بيع الكروت الفعلي.
        </p>
      </SectionCard>
    </div>
  );
}
