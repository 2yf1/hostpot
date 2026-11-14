import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { templatesApi } from "./server/templateStore.mjs";

/**
 * يضيف واجهة /api/state إلى خادم التطوير وخادم المعاينة،
 * فتكتب القوالب في dashboard/data/templates.json بدل الاعتماد
 * على localStorage وحده.
 */
function templatesFilePlugin(): Plugin {
  return {
    name: "fikrsoft-templates-file",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void templatesApi(req, res, next);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void templatesApi(req, res, next);
      });
    },
  };
}

// قالب Hotspot يعيش خارج جذر لوحة التحكم، ونستورده كنص (?raw)
// لضمان أن المعاينة والتصدير يستخدمان ملفات القالب الحقيقية حرفياً.
export default defineConfig({
  // مسارات نسبية حتى تعمل النسخة المبنية عند تقديمها من أي مجلد.
  base: "./",
  plugins: [react(), tailwindcss(), templatesFilePlugin()],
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
