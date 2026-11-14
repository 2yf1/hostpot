import { useEffect, useState } from "react";
import {
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useConfig } from "../lib/store";
import { buildPreview } from "../lib/preview";
import type { DeviceSize, PreviewPage } from "../types/config";

const pages: Array<{ id: PreviewPage; label: string }> = [
  { id: "login", label: "تسجيل الدخول" },
  { id: "status", label: "الحالة" },
  { id: "logout", label: "الخروج" },
  { id: "error", label: "الخطأ" },
  { id: "advert", label: "الإعلان" },
  { id: "alogin", label: "نجاح الدخول" },
];

const devices: Array<{
  id: DeviceSize;
  label: string;
  width: number | null;
  icon: typeof Monitor;
}> = [
  { id: "mobile", label: "هاتف", width: 390, icon: Smartphone },
  { id: "tablet", label: "تابلت", width: 768, icon: Tablet },
  { id: "desktop", label: "سطح المكتب", width: null, icon: Monitor },
];

export function LivePreview({
  page: initialPage = "login",
  compact = false,
}: {
  page?: PreviewPage;
  compact?: boolean;
}) {
  const config = useConfig();
  const [page, setPage] = useState<PreviewPage>(initialPage);
  const [device, setDevice] = useState<DeviceSize>("mobile");
  const [srcDoc, setSrcDoc] = useState(() => buildPreview(initialPage, config));
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSrcDoc(buildPreview(page, config));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [config, page, reloadKey]);

  const activeDevice = devices.find((item) => item.id === device) ?? devices[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {pages.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                page === item.id
                  ? "bg-brand-600 text-white"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {devices.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => setDevice(item.id)}
                  className={`flex h-7 w-8 items-center justify-center rounded-lg transition ${
                    device === item.id
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="icon-button"
            title="إعادة تحميل المعاينة"
            aria-label="إعادة تحميل المعاينة"
            onClick={() => setReloadKey((value) => value + 1)}
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className={`scroll-area preview-canvas flex min-h-0 flex-1 justify-center overflow-auto rounded-2xl border border-slate-200 ${
          compact ? "p-2" : "p-4"
        }`}
      >
        <iframe
          key={`${page}-${reloadKey}`}
          title="معاينة القالب"
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-forms allow-modals"
          className={`preview-frame h-full min-h-[560px] shrink-0 rounded-xl border border-slate-300/60 bg-white shadow-lg ${
            compact ? "" : ""
          }`}
          style={{
            width: activeDevice.width ? `${activeDevice.width}px` : "100%",
          }}
        />
      </div>

      <p className="text-center text-[10px] text-slate-400">
        المعاينة مبنية من ملفات القالب الحقيقية بعد محاكاة متغيرات RouterOS.
        روابط الدخول والخروج معطّلة داخل المعاينة فقط.
      </p>
    </div>
  );
}
