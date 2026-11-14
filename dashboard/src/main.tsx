import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { startFileSync } from "./lib/fileSync";
import "./index.css";

const container = document.getElementById("root");
if (!container) throw new Error("عنصر #root غير موجود");

// يقرأ dashboard/data/templates.json عند الإقلاع ثم يحفظ كل تعديل تلقائياً.
void startFileSync();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
