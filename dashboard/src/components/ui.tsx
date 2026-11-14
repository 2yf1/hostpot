import { useRef, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Trash2,
  X,
} from "lucide-react";
import { useConfigStore } from "../lib/store";

function useField<T>(path: string, fallback: T) {
  const value = useConfigStore((state) => {
    const result = path
      .split(".")
      .reduce<unknown>(
        (current, key) =>
          current && typeof current === "object"
            ? (current as Record<string, unknown>)[key]
            : undefined,
        state.config,
      );
    return result === undefined ? fallback : (result as T);
  });
  const update = useConfigStore((state) => state.update);
  return [value, (next: T) => update(path, next)] as const;
}

export function Field({
  label,
  hint,
  children,
}: {
  label?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      {label ? <span className="field-label">{label}</span> : null}
      {children}
      {hint ? <span className="field-hint block">{hint}</span> : null}
    </label>
  );
}

export function TextField({
  path,
  label,
  hint,
  placeholder,
  dir,
}: {
  path: string;
  label: string;
  hint?: string;
  placeholder?: string;
  dir?: "ltr" | "rtl";
}) {
  const [value, setValue] = useField(path, "");
  return (
    <Field label={label} hint={hint}>
      <input
        className="input"
        value={value}
        dir={dir}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
      />
    </Field>
  );
}

export function TextAreaField({
  path,
  label,
  hint,
  rows = 3,
}: {
  path: string;
  label: string;
  hint?: string;
  rows?: number;
}) {
  const [value, setValue] = useField(path, "");
  return (
    <Field label={label} hint={hint}>
      <textarea
        className="textarea"
        rows={rows}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </Field>
  );
}

export function ToggleField({
  path,
  label,
  description,
}: {
  path: string;
  label: string;
  description?: string;
}) {
  const [value, setValue] = useField(path, false);
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
      <div className="min-w-0">
        <p className="text-[13px] font-bold text-slate-700">{label}</p>
        {description ? (
          <p className="mt-0.5 text-[11px] leading-5 text-slate-400">
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        className={`switch ${value ? "switch-on" : ""}`}
        onClick={() => setValue(!value)}
      >
        <span className={`switch-knob ${value ? "switch-knob-on" : ""}`} />
      </button>
    </div>
  );
}

export function ColorField({
  path,
  label,
}: {
  path: string;
  label: string;
}) {
  const [value, setValue] = useField(path, "#000000");
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          className="swatch"
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(event) => setValue(event.target.value)}
        />
        <input
          className="input font-mono text-[12px] uppercase"
          dir="ltr"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
    </Field>
  );
}

export function SectionCard({
  title,
  description,
  icon,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      <header className="card-heading">
        <div className="flex min-w-0 items-start gap-3">
          {icon ? (
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="text-[15px] font-extrabold text-slate-800">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-[11px] leading-5 text-slate-400">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {action}
      </header>
      <div className="card-body">{children}</div>
    </section>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
        {description ? (
          <p className="mt-1 text-[12px] text-slate-500">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function SelectField({
  path,
  label,
  hint,
  options,
}: {
  path: string;
  label: string;
  hint?: string;
  options: Array<{ value: string; label: string }>;
}) {
  const [value, setValue] = useField(path, "");
  return (
    <Field label={label} hint={hint}>
      <select
        className="input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function NumberField({
  path,
  label,
  hint,
  min,
  max,
  step,
  suffix,
}: {
  path: string;
  label: string;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  const [value, setValue] = useField<number>(path, 0);
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-2">
        <input
          type="number"
          className="input"
          dir="ltr"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(event) => setValue(Number(event.target.value))}
        />
        {suffix ? (
          <span className="shrink-0 text-[11px] font-bold text-slate-400">
            {suffix}
          </span>
        ) : null}
      </div>
    </Field>
  );
}

function compressImage(file: File, maxSize: number): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve("");
    reader.onload = () => {
      const original = String(reader.result || "");
      const image = new Image();
      image.onerror = () => resolve(original);
      image.onload = () => {
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width || 1, image.height || 1),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round((image.width || 1) * scale));
        canvas.height = Math.max(1, Math.round((image.height || 1) * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          resolve(original);
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const webp = canvas.toDataURL("image/webp", 0.86);
        resolve(webp.startsWith("data:image/webp") ? webp : original);
      };
      image.src = original;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageField({
  path,
  label,
  hint,
  maxSize = 1200,
}: {
  path: string;
  label: string;
  hint?: string;
  maxSize?: number;
}) {
  const [value, setValue] = useField(path, "");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      window.alert("الملف المختار ليس صورة. استخدم PNG أو WebP أو JPG.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      window.alert("حجم الصورة كبير. استخدم صورة أقل من 6 ميجابايت.");
      return;
    }
    const compressed = await compressImage(file, maxSize);
    if (compressed) setValue(compressed);
  };

  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {value ? (
            <img
              src={value}
              alt=""
              className="h-full w-full object-contain"
            />
          ) : (
            <ImagePlus className="h-5 w-5 text-slate-300" />
          )}
        </div>
        <input
          className="input"
          dir="ltr"
          value={value}
          placeholder="img/logo.svg أو Data URL"
          onChange={(event) => setValue(event.target.value)}
        />
        <button
          type="button"
          className="btn-ghost shrink-0"
          onClick={() => fileRef.current?.click()}
        >
          رفع
        </button>
        {value ? (
          <button
            type="button"
            className="icon-button shrink-0"
            aria-label="مسح الصورة"
            onClick={() => setValue("")}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
    </Field>
  );
}

export function RowActions({
  index,
  total,
  visible,
  onMove,
  onToggle,
  onDelete,
}: {
  index: number;
  total: number;
  visible?: boolean;
  onMove: (from: number, to: number) => void;
  onToggle?: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {onToggle ? (
        <button
          type="button"
          className="icon-button"
          title={visible ? "إخفاء" : "إظهار"}
          aria-label={visible ? "إخفاء" : "إظهار"}
          onClick={onToggle}
        >
          {visible ? (
            <Eye className="h-4 w-4" />
          ) : (
            <EyeOff className="h-4 w-4 text-slate-300" />
          )}
        </button>
      ) : null}
      <button
        type="button"
        className="icon-button"
        title="تحريك للأعلى"
        aria-label="تحريك للأعلى"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        className="icon-button"
        title="تحريك للأسفل"
        aria-label="تحريك للأسفل"
        disabled={index === total - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDown className="h-4 w-4" />
      </button>
      <button
        type="button"
        className="icon-button hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        title="حذف"
        aria-label="حذف"
        onClick={onDelete}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-[12px] text-slate-400">
      {text}
    </div>
  );
}

export function LimitHint({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-700">
      <span className="mt-0.5">•</span>
      <span>{text}</span>
    </p>
  );
}
