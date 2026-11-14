import { useEffect, useState } from "react";
import {
  Activity,
  Eye,
  FolderOpen,
  Gauge,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Package,
  Palette,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Store,
  Sun,
  Tag,
  Wallet,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import logoUrl from "../../../hotspot/img/logo.svg?url";
import { saveNow } from "../lib/fileSync";
import { useActiveTemplate, useConfigStore } from "../lib/store";
import { LivePreview } from "./LivePreview";
import { useToast } from "./Toast";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const navigation: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "نظرة عامة",
    items: [
      { to: "/", label: "لوحة المعلومات", icon: LayoutDashboard, end: true },
    ],
  },
  {
    title: "صفحات القالب",
    items: [
      { to: "/login", label: "صفحة الدخول", icon: LogIn },
      { to: "/status", label: "صفحة الحالة", icon: Activity },
      { to: "/logout", label: "صفحة الخروج", icon: LogOut },
      { to: "/messages", label: "الإعلان والرسائل", icon: Megaphone },
    ],
  },
  {
    title: "قوالبي",
    items: [
      { to: "/templates", label: "القوالب المعدّلة", icon: FolderOpen },
    ],
  },
  {
    title: "المحتوى",
    items: [
      { to: "/prices", label: "أسعار الكروت", icon: Tag },
      { to: "/stores", label: "أماكن بيع الكروت", icon: Store },
      { to: "/speeds", label: "السرعات والباقات", icon: Gauge },
      { to: "/wallet", label: "إعدادات المحفظة", icon: Wallet },
    ],
  },
  {
    title: "الظهور والمحتوى",
    items: [
      { to: "/ads", label: "الإعلانات", icon: Megaphone },
      { to: "/animations", label: "الحركات والتأثيرات", icon: Sparkles },
      { to: "/visibility", label: "إظهار وإخفاء العناصر", icon: Eye },
      { to: "/theme", label: "الألوان والتصميم", icon: Palette },
    ],
  },
  {
    title: "الحزمة",
    items: [
      { to: "/general", label: "الإعدادات العامة", icon: Settings },
      { to: "/export", label: "المعاينة والتصدير", icon: Package },
    ],
  },
];

const titles: Record<string, string> = {
  "/": "لوحة المعلومات",
  "/templates": "القوالب المعدّلة",
  "/login": "إعدادات صفحة الدخول",
  "/status": "إعدادات صفحة الحالة",
  "/logout": "إعدادات صفحة الخروج",
  "/messages": "الإعلان ورسائل الصفحات",
  "/prices": "أسعار الكروت والباقات",
  "/stores": "أماكن بيع الكروت",
  "/speeds": "السرعات والباقات",
  "/wallet": "إعدادات المحفظة",
  "/ads": "الإعلانات",
  "/animations": "الحركات والتأثيرات",
  "/visibility": "إظهار وإخفاء العناصر",
  "/theme": "الألوان والتصميم",
  "/general": "الإعدادات العامة",
  "/export": "المعاينة والتصدير",
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const templateCount = useConfigStore((state) => state.templates.length);
  const storageMode = useConfigStore((state) => state.storageMode);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-600 p-1.5 shadow-[0_8px_20px_rgba(34,211,238,0.35)]">
          <img
            src={logoUrl}
            alt="فكر سوفت"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-extrabold text-white">
            فكر سوفت
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">
            لوحة تحكم قالب Hotspot
          </p>
        </div>
      </div>

      <nav className="scroll-area flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-3 text-[10px] font-bold tracking-wide text-slate-500">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "nav-link-active" : ""}`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.to === "/templates" && templateCount > 0 ? (
                      <span className="ms-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-brand-200">
                        {templateCount}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/5 px-4 py-3">
        <p className="text-[10px] leading-5 text-slate-500">
          {storageMode === "file"
            ? "القوالب تُحفظ تلقائياً في ملف على جهازك: dashboard/data/templates.json"
            : "حفظ الملف غير متاح — شغّل اللوحة عبر npm run dev أو npm start."}
        </p>
      </div>
    </div>
  );
}

const DASHBOARD_THEME_KEY = "fikrsoft-dashboard-theme-mode";

function readThemeMode(): "dark" | "light" {
  try {
    const saved = window.localStorage.getItem(DASHBOARD_THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // الوضع الافتراضي كافٍ عندما يمنع المتصفح التخزين المحلي.
  }
  return "dark";
}

export function Layout() {
  const location = useLocation();
  const toast = useToast();
  const markSaved = useConfigStore((state) => state.markSaved);
  const reset = useConfigStore((state) => state.reset);
  const lastSaved = useConfigStore((state) => state.lastSaved);
  const lastFileSave = useConfigStore((state) => state.lastFileSave);
  const storageMode = useConfigStore((state) => state.storageMode);
  const activeTemplate = useActiveTemplate();
  const [dashboardThemeMode, setDashboardThemeMode] = useState<
    "dark" | "light"
  >(readThemeMode);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const title = titles[location.pathname] ?? "لوحة التحكم";

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.dashboardTheme = dashboardThemeMode;
    root.style.colorScheme = dashboardThemeMode;
    try {
      window.localStorage.setItem(DASHBOARD_THEME_KEY, dashboardThemeMode);
    } catch {
      // تجاهل: الحفظ المحلي اختياري.
    }
  }, [dashboardThemeMode]);

  useEffect(() => {
    const handler = () => {
      toast(
        "تعذر حفظ كل البيانات: مساحة المتصفح ممتلئة. احذف قالباً قديماً أو صوراً كبيرة ثم أعد المحاولة.",
        "error",
      );
    };
    window.addEventListener("fikrsoft-storage-full", handler);
    return () => window.removeEventListener("fikrsoft-storage-full", handler);
  }, [toast]);

  const handleSave = async () => {
    markSaved();
    const saved = await saveNow();
    toast(
      saved
        ? activeTemplate
          ? `تم حفظ «${activeTemplate.name}» في ملف القوالب`
          : "تم حفظ المسودة في ملف القوالب"
        : "تعذر حفظ ملف القوالب — شغّل اللوحة عبر npm run dev",
      saved ? "success" : "error",
    );
  };

  const handleReset = () => {
    if (
      !window.confirm(
        "سيتم استعادة الإعدادات الافتراضية للمسودة الحالية وفصلها عن القالب النشط. القوالب المحفوظة لن تُحذف. هل أنت متأكد؟",
      )
    ) {
      return;
    }
    reset();
    toast("تمت استعادة الافتراضي — القوالب المحفوظة كما هي");
  };

  const toggleThemeMode = () => {
    setDashboardThemeMode((current) => (current === "dark" ? "light" : "dark"));
  };

  const isDark = dashboardThemeMode === "dark";

  return (
    <div
      dir="rtl"
      className={`dashboard-shell ${
        isDark ? "dashboard-shell-dark" : "dashboard-shell-light"
      } flex min-h-screen`}
    >
      <aside className="sidebar-panel fixed inset-y-0 right-0 z-40 hidden w-[264px] lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="sidebar-panel absolute inset-y-0 right-0 w-[264px] shadow-2xl">
            <button
              type="button"
              className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white"
              aria-label="إغلاق"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen w-full flex-col lg:mr-[264px]">
        <header className="topbar sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                className="icon-button lg:hidden"
                aria-label="فتح القائمة"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-extrabold text-slate-800">
                  {title}
                </h2>
                <p className="truncate text-[10px] text-slate-400">
                  {storageMode === "loading" ? (
                    "جارٍ الاتصال بملف القوالب..."
                  ) : storageMode === "local" ? (
                    "تعذر حفظ ملف القوالب — التخزين المحلي مؤقت"
                  ) : activeTemplate ? (
                    <>
                      القالب النشط:{" "}
                      <span className="font-bold text-brand-600">
                        {activeTemplate.name}
                      </span>
                      {" — "}
                      {lastFileSave
                        ? `حُفظ في الملف: ${new Date(lastFileSave).toLocaleString("ar-EG")}`
                        : "سيُحفظ تلقائياً في الملف"}
                    </>
                  ) : lastFileSave || lastSaved ? (
                    `المسودة محفوظة في الملف: ${new Date(
                      lastFileSave ?? (lastSaved as number),
                    ).toLocaleString("ar-EG")}`
                  ) : (
                    "المسودة تُحفظ تلقائياً في ملف القوالب"
                  )}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="btn-soft"
                onClick={toggleThemeMode}
                title={
                  dashboardThemeMode === "dark"
                    ? "التبديل إلى الوضع النهاري"
                    : "التبديل إلى الوضع الليلي"
                }
              >
                {dashboardThemeMode === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {dashboardThemeMode === "dark" ? "نهاري" : "ليلي"}
                </span>
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">معاينة مباشرة</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                title="استعادة الافتراضي"
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4" />
                <span className="hidden sm:inline">استعادة</span>
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleSave}
              >
                <Save className="h-4 w-4" />
                حفظ
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-6">
          <Outlet />
        </main>

        <footer className="app-footer border-t border-slate-200/70 px-4 py-4 text-center text-[10px] text-slate-400">
          فكر سوفت © 2026 — لوحة تحكم محلية، لا تُرسل أي بيانات إلى الإنترنت.
        </footer>
      </div>

      {previewOpen ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="إغلاق المعاينة"
            className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm"
            onClick={() => setPreviewOpen(false)}
          />
          <aside className="absolute inset-y-0 start-0 flex w-[min(94vw,620px)] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-[14px] font-extrabold text-slate-800">
                المعاينة المباشرة
              </h3>
              <button
                type="button"
                className="icon-button"
                aria-label="إغلاق المعاينة"
                onClick={() => setPreviewOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col p-3">
              <LivePreview compact />
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
