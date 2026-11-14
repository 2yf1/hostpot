import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// قالب Hotspot يعيش خارج جذر لوحة التحكم، ونستورده كنص (?raw)
// لضمان أن المعاينة والتصدير يستخدمان ملفات القالب الحقيقية حرفياً.
export default defineConfig({
  // مسارات نسبية حتى تعمل النسخة المبنية عند تقديمها من أي مجلد.
  base: "./",
  plugins: [react(), tailwindcss()],
  server: {
    fs: {
      // يسمح لـ Vite بقراءة ../hotspot أثناء التطوير
      allow: [".."],
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
