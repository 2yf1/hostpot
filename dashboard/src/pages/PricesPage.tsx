import { Plus, Tag } from "lucide-react";
import { useConfig, useConfigStore } from "../lib/store";
import { moveItem } from "../lib/config";
import type { PriceItem } from "../types/config";
import {
  EmptyState,
  PageHeader,
  RowActions,
  SectionCard,
  TextField,
  ToggleField,
} from "../components/ui";

export function PricesPage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const items = config.login.prices.items;

  const setItems = (next: PriceItem[]) => update("login.prices.items", next);

  return (
    <div className="space-y-4">
      <PageHeader
        title="أسعار الكروت والباقات"
        description="نفس زر «أسعار الكروت» ونافذته في القالب — النصوص والفئات فقط."
      />

      <SectionCard
        title="الزر والنافذة"
        description="تظهر النافذة عند الضغط على زر الأسعار أسفل نموذج الدخول."
        icon={<Tag className="h-4 w-4" />}
      >
        <ToggleField
          path="login.prices.enabled"
          label="إظهار زر أسعار الكروت"
          description="عند التعطيل يختفي الزر والنافذة معاً."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField path="login.prices.buttonText" label="نص الزر" />
          <TextField path="login.prices.title" label="عنوان النافذة" />
          <TextField path="login.prices.subtitle" label="وصف النافذة" />
          <TextField path="login.prices.closeText" label="نص زر الإغلاق" />
        </div>
      </SectionCard>

      <SectionCard
        title={`فئات الكروت (${items.length})`}
        description="السعر والمدة والحجم والصلاحية كما تظهر في النافذة."
        action={
          <button
            type="button"
            className="btn-soft"
            onClick={() =>
              setItems([
                ...items,
                {
                  value: "0",
                  duration: "",
                  quota: "",
                  validity: "",
                  visible: true,
                },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            إضافة فئة
          </button>
        }
      >
        <div className="hidden gap-2 px-1 sm:grid sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <span className="table-head">السعر</span>
          <span className="table-head">المدة</span>
          <span className="table-head">الحجم</span>
          <span className="table-head">الصلاحية</span>
          <span className="table-head text-center">إجراءات</span>
        </div>

        {items.length === 0 ? (
          <EmptyState text="لا توجد فئات. أضف فئة لعرضها في نافذة الأسعار." />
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
                الفئة {index + 1}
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
            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-center">
              <TextField
                path={`login.prices.items.${index}.value`}
                label="السعر"
              />
              <TextField
                path={`login.prices.items.${index}.duration`}
                label="المدة"
              />
              <TextField
                path={`login.prices.items.${index}.quota`}
                label="الحجم"
              />
              <TextField
                path={`login.prices.items.${index}.validity`}
                label="الصلاحية"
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
          هذه الفئات للعرض فقط؛ شراء الكروت وإدارتها يتم من RouterOS. إخفاء فئة
          هنا لا يوقف بيعها في الراوتر.
        </p>
      </SectionCard>
    </div>
  );
}
