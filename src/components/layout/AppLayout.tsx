import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Bell, Building2, CalendarCheck, CalendarDays, HeartPulse, LayoutDashboard, LogOut,
  MapPin, Menu, BarChart3, CreditCard, Settings, Sparkles, Stethoscope, UserRound, Users, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useApp } from "../../hooks/useApp";
import { useAuth } from "../../context/authcontext";
import { clinics } from "../../data/clinics";
import { demoDate } from "../../data/appointments";
import { formatDate } from "../../utils/dates";
import { ToastContainer } from "../common/ToastContainer";
import type { Role } from "../../types";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

const ALL: Role[] = ["admin", "receptionist", "doctor", "patient"];

// Har page ke liye jin roles ko access hai.
const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, roles: ALL },
  { to: "/appointments", label: "Appointments", icon: CalendarDays, roles: ["admin", "receptionist", "doctor", "patient"] },
  { to: "/queue", label: "Queue & Check-In", icon: Users, roles: ["admin", "receptionist", "doctor"] },
  { to: "/doctors", label: "Doctors", icon: Stethoscope, roles: ["admin", "receptionist", "doctor", "patient"] },
  { to: "/patients", label: "Patients", icon: UserRound, roles: ["admin", "receptionist", "doctor"] },
    { to: "/schedules", label: "Schedules", icon: CalendarCheck, roles: ["admin", "doctor"] },
  { to: "/clinics", label: "Clinics & Rooms", icon: Building2, roles: ["admin", "receptionist"] },
  { to: "/billing", label: "Billing & Insurance", icon: CreditCard, roles: ["admin", "receptionist", "patient"] },
  { to: "/reports", label: "Reports & Analytics", icon: BarChart3, roles: ["admin", "receptionist"] },
  { to: "/assistant", label: "AI Triage Assistant", icon: Sparkles, roles: ALL },
  { to: "/settings", label: "Settings", icon: Settings, roles: ["admin"] },
];

const roleLabel: Record<string, string> = {
  admin: "Admin",
  receptionist: "Reception",
  doctor: "Doctor",
  patient: "Patient",
};

export function AppLayout() {
  const { clinicId, setClinicId, unreadCount, markAllNotificationsRead } = useApp();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const role = user?.role;
  const visibleItems = navItems.filter((item) => role && item.roles.includes(role));

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-white text-mq-navy">
      <header className="sticky top-0 z-40 flex h-[76px] items-center gap-3 border-b border-mq-border bg-white px-4 shadow-mq-soft lg:px-7">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
          className="rounded-lg p-2 hover:bg-mq-hover lg:hidden"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <NavLink to="/" className="flex min-w-fit items-center gap-2">
          <div className="rounded-2xl bg-gradient-to-br from-mq-teal to-mq-teal-dark p-2.5 text-white shadow-mq-soft">
            <HeartPulse size={24} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-mq-navy">MediQueue</p>
            <p className="text-[10px] text-mq-muted">Smart Healthcare Operations</p>
          </div>
        </NavLink>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-xl border border-mq-border px-3 py-2 text-sm text-mq-charcoal sm:flex">
            <CalendarDays size={16} className="text-mq-teal" />
            {formatDate(demoDate(0))}
          </span>

          <label className="hidden items-center gap-2 rounded-xl border border-mq-border px-3 py-2 text-sm text-mq-charcoal lg:flex">
            <MapPin size={16} className="text-mq-teal" />
            <select
              value={clinicId}
              onChange={(event) => setClinicId(event.target.value)}
              className="bg-transparent outline-none"
              aria-label="Select clinic"
            >
              {clinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            aria-label="Notifications"
            className="relative rounded-xl p-2 text-mq-charcoal hover:bg-mq-hover"
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-mq-danger" />}
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-mq-border px-3 py-2 text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mq-teal-soft text-xs font-bold text-mq-teal-dark">
              {initials}
            </span>
            <div className="hidden md:block">
              <p className="max-w-[120px] truncate text-sm font-semibold leading-tight">{user?.name}</p>
              <p className="text-[10px] text-mq-muted">{roleLabel[role ?? ""] ?? ""}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-xl border border-mq-border px-3 py-2 text-sm text-mq-charcoal hover:bg-mq-hover"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex">
        {menuOpen && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-20 bg-mq-navy/30 lg:hidden"
          />
        )}

        <aside
          className={`${menuOpen ? "fixed inset-y-[76px] left-0 z-30 block w-64 shadow-mq-pop" : "hidden"} h-[calc(100vh-76px)] shrink-0 overflow-y-auto border-r border-mq-border bg-white p-3 lg:sticky lg:top-[76px] lg:block lg:w-60`}
        >
          <p className="mb-3 px-3 pt-2 text-[10px] font-bold uppercase tracking-widest text-mq-muted">Workspace</p>
          <nav className="space-y-1">
            {visibleItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-gradient-to-r from-mq-teal to-mq-teal-dark font-semibold text-white shadow-mq-soft"
                      : "text-mq-charcoal hover:bg-mq-hover hover:text-mq-teal-dark"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 bg-white p-4 lg:p-7">
          <div className="mx-auto max-w-[1600px] mq-fade-up">
            <Outlet />
            <footer className="mt-10 border-t border-mq-border py-5 text-center text-xs text-mq-muted">
              © 2026 MediQueue. Smart Healthcare Operations.
            </footer>
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}