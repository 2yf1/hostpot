import { Moon, Palette, RotateCcw, Ruler, Sun, Type, Wand2 } from "lucide-react";
import {
  ColorField,
  ImageField,
  PageHeader,
  SectionCard,
  SelectField,
  TextField,
} from "../components/ui";
import { useConfig, useConfigStore } from "../lib/store";
import { defaultConfig } from "../lib/config";
import type { ThemePalette } from "../types/config";
import { useToast } from "../components/Toast";

const sharedColors = [
  { path: "theme.primary", label: "اللون الأساسي" },
  { path: "theme.primaryDark", label: "الأساسي الغامق" },
  { path: "theme.primaryLight", label: "الأساسي الفاتح" },
  { path: "theme.secondary", label: "اللون الثانوي" },
  { path: "theme.accent", label: "اللون الذهبي (Accent)" },
];

const darkColors = [
  { path: "theme.dark.bgMain", label: "خلفية الصفحة" },
  { path: "theme.dark.bgSecondary", label: "الخلفية الثانوية" },
  { path: "theme.dark.bgSurface", label: "سطح الحقول" },
  { path: "theme.dark.card", label: "خلفية البطاقات" },
  { path: "theme.dark.textPrimary", label: "النص الأساسي" },
  { path: "theme.dark.textSecondary", label: "النص الثانوي" },
  { path: "theme.dark.textMuted", label: "النص الخافت" },
  { path: "theme.dark.border", label: "لون الحدود" },
];

const lightColors = [
  { path: "theme.light.bgMain", label: "خلفية الصفحة" },
  { path: "theme.light.bgSecondary", label: "الخلفية الثانوية" },
  { path: "theme.light.bgSurface", label: "سطح الحقول" },
  { path: "theme.light.card", label: "خلفية البطاقات" },
  { path: "theme.light.textPrimary", label: "النص الأساسي" },
  { path: "theme.light.textSecondary", label: "النص الثانوي" },
  { path: "theme.light.textMuted", label: "النص الخافت" },
  { path: "theme.light.border", label: "لون الحدود" },
];

/** اللوحتان المضبوطتان تأتيان من نفس افتراضيات config.js — بلا تكرار قيم. */
const calibratedLight: ThemePalette = defaultConfig.theme.light;
const calibratedDark: ThemePalette = defaultConfig.theme.dark;

function applyPalette(
  update: (path: string, value: unknown) => void,
  mode: "light" | "dark",
  palette: ThemePalette,
) {
  for (const [key, value] of Object.entries(palette)) {
    update(`theme.${mode}.${key}`, value);
  }
}

export function ThemePage() {
  const config = useConfig();
  const update = useConfigStore((state) => state.update);
  const toast = useToast();
  const theme = config.theme;
  const palette = theme.mode === "light" ? theme.light : theme.dark;

  const handleCalibrated = (mode: "light" | "dark") => {
    applyPalette(update, mode, mode === "light" ? calibratedLight : calibratedDark);
    toast(
      mode === "light"
        ? "تم ضبط ألوان الوضع النهاري على اللوحة المتوازنة"
        : "تم ضبط ألوان الوضع الليلي على اللوحة المتوازنة",
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="الألوان والتصميم"
        description="متغيرات CSS التي يعتمد عليها القالب كاملاً — لا تغيير في بنية التصميم."
      />

      <SectionCard
        title="وضع الألوان"
        description="الوضع الليلي افتراضي، ويمكن التحويل للنهاري بالكامل."
        icon={theme.mode === "light" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            path="theme.mode"
            label="الوضع"
            options={[
              { value: "dark", label: "ليلي (Dark)" },
              { value: "light", label: "نهاري (Light)" },
            ]}
            hint="يُطبَّق كسمة data-theme على وسم html."
          />
          <TextField
            path="theme.fontFamily"
            label="عائلة الخط"
            dir="ltr"
            hint='خط Cairo مضمّن محلياً. اتركه: "Cairo", Tahoma, Arial, sans-serif'
          />
        </div>
        <div
          className="rounded-2xl border p-4"
          style={{
            background: palette.bgMain,
            borderColor: palette.border,
            fontFamily: theme.fontFamily,
          }}
        >
          <div
            className="mx-auto max-w-sm rounded-xl border p-4"
            style={{
              background: palette.card,
              borderColor: palette.border,
              color: palette.textPrimary,
            }}
          >
            <p style={{ fontSize: theme.titleSize }} className="font-bold">
              معاينة سريعة — {theme.mode === "light" ? "الوضع النهاري" : "الوضع الليلي"}
            </p>
            <p className="mt-1 text-[11px]" style={{ color: palette.textMuted }}>
              هذه القيم تُطبّق على جميع صفحات القالب.
            </p>
            <span
              className="mt-3 inline-flex items-center justify-center rounded-lg px-4 py-2 font-bold"
              style={{
                background: theme.primary,
                color: "#02151c",
                fontSize: theme.buttonFontSize,
                borderRadius: theme.radiusMd,
              }}
            >
              زر تجريبي
            </span>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="الألوان المشتركة"
        description="تُستخدم في الوضعين الليلي والنهاري."
        icon={<Palette className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sharedColors.map((field) => (
            <ColorField key={field.path} path={field.path} label={field.label} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="لوحة الوضع الليلي"
        description="الخلفيات والنصوص والحدود عند اختيار الوضع الليلي."
        icon={<Moon className="h-4 w-4" />}
        action={
          <button
            type="button"
            className="btn-ghost"
            onClick={() => handleCalibrated("dark")}
          >
            <RotateCcw className="h-4 w-4" />
            ضبط مضبوط
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {darkColors.map((field) => (
            <ColorField key={field.path} path={field.path} label={field.label} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="لوحة الوضع النهاري"
        description="خلفية فاتحة مريحة وحدود هادئة ونصوص عالية التباين."
        icon={<Sun className="h-4 w-4" />}
        action={
          <button
            type="button"
            className="btn-soft"
            onClick={() => handleCalibrated("light")}
          >
            <RotateCcw className="h-4 w-4" />
            ضبط الألوان المضبوطة
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {lightColors.map((field) => (
            <ColorField key={field.path} path={field.path} label={field.label} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="الخطوط والأحجام"
        description="القيم تُحقن كمتغيرات CSS ثم تُستخدم في عناوين وأزرار القالب."
        icon={<Type className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            path="theme.titleSize"
            label="حجم العناوين"
            dir="ltr"
            hint="مثال: 19px"
          />
          <TextField
            path="theme.buttonFontSize"
            label="حجم خط زر الدخول"
            dir="ltr"
            hint="مثال: 14px"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="أحجام العناصر"
        description="أبعاد الحاوية والحقول والأزرار وأنصاف الأقطار"
        icon={<Ruler className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <TextField
            path="theme.containerWidth"
            label="عرض الحاوية"
            dir="ltr"
            hint="مثال: 540px"
          />
          <TextField
            path="theme.inputHeight"
            label="ارتفاع الحقل"
            dir="ltr"
            hint="مثال: 52px"
          />
          <TextField
            path="theme.buttonHeight"
            label="ارتفاع الزر"
            dir="ltr"
            hint="مثال: 50px"
          />
          <TextField
            path="theme.radiusMd"
            label="نصف قطر متوسط"
            dir="ltr"
            hint="مثال: 14px"
          />
          <TextField
            path="theme.radiusLg"
            label="نصف قطر كبير"
            dir="ltr"
            hint="مثال: 20px"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="خلفية الصفحات"
        description="صورة اختيارية تُضاف فوق التدرج الأصلي بطبقة تعتيم."
        icon={<Wand2 className="h-4 w-4" />}
      >
        <ImageField
          path="theme.backgroundImage"
          label="صورة الخلفية"
          maxSize={1600}
          hint="اتركها فارغة للاحتفاظ بتدرج القالب. الصورة تُضمَّن في config.js كـ Data URL."
        />
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
          الصورة تُضغط تلقائياً إلى WebP عند الرفع. يُفضَّل ألا تتجاوز
          <strong className="mx-1">1600 بكسل</strong>
          في أكبر بُعد حتى تبقى الحزمة خفيفة على أجهزة العملاء الضعيفة.
        </p>
      </SectionCard>
    </div>
  );
}
