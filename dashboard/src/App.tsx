import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ToastProvider } from "./components/Toast";
import { AdsPage } from "./pages/AdsPage";
import { AnimationsPage } from "./pages/AnimationsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ExportPage } from "./pages/ExportPage";
import { GeneralPage } from "./pages/GeneralPage";
import { LoginPage } from "./pages/LoginPage";
import { LogoutPage } from "./pages/LogoutPage";
import { MessagesPage } from "./pages/MessagesPage";
import { PricesPage } from "./pages/PricesPage";
import { SpeedsPage } from "./pages/SpeedsPage";
import { StatusPage } from "./pages/StatusPage";
import { StoresPage } from "./pages/StoresPage";
import { TemplatesPage } from "./pages/TemplatesPage";
import { ThemePage } from "./pages/ThemePage";
import { VisibilityPage } from "./pages/VisibilityPage";
import { WalletPage } from "./pages/WalletPage";

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="status" element={<StatusPage />} />
            <Route path="logout" element={<LogoutPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="prices" element={<PricesPage />} />
            <Route path="stores" element={<StoresPage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="speeds" element={<SpeedsPage />} />
            <Route path="wallet" element={<WalletPage />} />
            <Route path="ads" element={<AdsPage />} />
            <Route path="animations" element={<AnimationsPage />} />
            <Route path="visibility" element={<VisibilityPage />} />
            <Route path="theme" element={<ThemePage />} />
            <Route path="general" element={<GeneralPage />} />
            <Route path="export" element={<ExportPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
