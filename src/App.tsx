import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProvider } from "./context/AppProvider";
import { AuthProvider, useAuth } from "./context/authcontext";
import { AppLayout } from "./components/layout/AppLayout";
import { SplashScreen } from "./components/common/SplashScreen";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AppointmentsPage } from "./pages/AppointmentsPage";
import { QueuePage } from "./pages/QueuePage";
import { DoctorsPage } from "./pages/DoctorsPage";
import { PatientsPage } from "./pages/PatientsPage";
import { SchedulesPage } from "./pages/SchedulesPage";
import { ClinicsPage } from "./pages/ClinicsPage";
import { BillingPage } from "./pages/BillingPage";
import { ReportsPage } from "./pages/ReportsPage";
import { AssistantPage } from "./pages/AssistantPage";
import { SettingsPage } from "./pages/SettingsPage";
import type { Role } from "./types";
import "./App.css";

const PAGE_ROLES: Record<string, Role[]> = {
  "/": ["admin", "receptionist", "doctor", "patient"],
  "/appointments": ["admin", "receptionist", "doctor", "patient"],
  "/queue": ["admin", "receptionist", "doctor"],
  "/doctors": ["admin", "receptionist", "doctor", "patient"],
  "/patients": ["admin", "receptionist", "doctor"],
  "/schedules": ["admin", "doctor"],
  "/clinics": ["admin", "receptionist"],
  "/billing": ["admin", "receptionist", "patient"],
  "/reports": ["admin", "receptionist"],
  "/assistant": ["admin", "receptionist", "doctor", "patient"],
  "/settings": ["admin"],
};

function RoleGuard({ path, children }: { path: string; children: ReactNode }) {
  const { user } = useAuth();
  const allowed = user && PAGE_ROLES[path]?.includes(user.role);
  if (!allowed) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <AppProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="queue" element={<RoleGuard path="/queue"><QueuePage /></RoleGuard>} />
          <Route path="doctors" element={<DoctorsPage />} />
          <Route path="patients" element={<RoleGuard path="/patients"><PatientsPage /></RoleGuard>} />
          <Route path="schedules" element={<RoleGuard path="/schedules"><SchedulesPage /></RoleGuard>} />
          <Route path="clinics" element={<RoleGuard path="/clinics"><ClinicsPage /></RoleGuard>} />
          <Route path="billing" element={<RoleGuard path="/billing"><BillingPage /></RoleGuard>} />
          <Route path="reports" element={<RoleGuard path="/reports"><ReportsPage /></RoleGuard>} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="settings" element={<RoleGuard path="/settings"><SettingsPage /></RoleGuard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}

function App() {
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  if (booting) return <SplashScreen />;

  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;