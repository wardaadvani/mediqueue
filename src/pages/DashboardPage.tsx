import {
  ArrowUpRight, BedDouble, CalendarDays, CheckCircle2, LayoutDashboard, Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Card } from "../components/common/Card.tsx";
import { DataTable } from "../components/common/DataTable";
import { PageHeader } from "../components/common/PageHeader";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { demoDate } from "../data/appointments";
import { doctors } from "../data/doctors";
import { dashboardStats, weeklyVisits } from "../data/reports";
import { formatTime12 } from "../utils/dates";
import { formatWait } from "../utils/formatters.ts";

const today = demoDate(0);

export function DashboardPage() {
  const { appointments, queue } = useApp();

  const todayAppointments = appointments
    .filter((a) => a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  const activeQueue = queue.filter(
    (q) => q.status === "In Queue" || q.status === "Next" || q.status === "In Consultation",
  );
  const waitingCount = queue.filter((q) => q.status === "In Queue" || q.status === "Next").length;

  return (
    <>
      <PageHeader
        title="Welcome to MediQueue"
        subtitle="AI-powered appointment and queue management for modern clinics."
        icon={LayoutDashboard}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Today's appointments" value={String(todayAppointments.length)} hint="Today" icon={CalendarDays} />
        <StatCard title="In queue (live)" value={String(waitingCount)} hint="Live" icon={Users} tone="rose" />
        <StatCard
          title="Completed"
          value={String(dashboardStats.completed)}
          hint={`+${dashboardStats.completedGrowth}%`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Clinic capacity"
          value={`${dashboardStats.capacityPercent}%`}
          hint={`${dashboardStats.totalSlots} total slots`}
          icon={BedDouble}
          tone="blue"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-mq-navy">Live patient queue</h2>
              <p className="text-xs text-mq-muted">Real-time check-in status</p>
            </div>
            <Link to="/queue" className="flex items-center gap-1 text-xs font-bold text-mq-teal-dark">
              View queue <ArrowUpRight size={14} />
            </Link>
          </div>
          <DataTable headers={["Token", "Patient", "Service", "Status", "Wait"]}>
            {activeQueue.slice(0, 5).map((entry) => (
              <tr key={entry.id} className="hover:bg-mq-card-soft">
                <td className="px-4 py-3 font-bold text-mq-teal-dark">{entry.token}</td>
                <td className="px-4 py-3 font-semibold">{entry.patientName}</td>
                <td className="px-4 py-3 text-mq-muted">{entry.service}</td>
                <td className="px-4 py-3">
                  <StatusBadge value={entry.status} />
                </td>
                <td className="px-4 py-3 text-mq-muted">{formatWait(entry.waitMinutes)}</td>
              </tr>
            ))}
          </DataTable>
        </Card>

        <Card>
          <h2 className="font-bold text-mq-navy">Weekly visits</h2>
          <p className="mb-4 text-xs text-mq-muted">Patient visits this week</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyVisits}>
                <defs>
                  <linearGradient id="visitFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0fb5a6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0fb5a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d6e8f5" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#0d9488" fill="url(#visitFill)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-mq-navy">Doctor availability</h2>
              <p className="text-xs text-mq-muted">Current status and today's bookings</p>
            </div>
            <Link to="/doctors" className="text-xs font-semibold text-mq-teal-dark">View all</Link>
          </div>
          <div className="space-y-4">
            {doctors.slice(0, 5).map((doctor) => {
              const bookedToday = appointments.filter(
                (a) => a.doctorId === doctor.id && a.date === today && a.status !== "Cancelled",
              ).length;
              return (
                <div key={doctor.id} className="flex items-center justify-between gap-3 border-b border-mq-border pb-3 last:border-0">
                  <div>
                    <p className="text-sm font-semibold">{doctor.name}</p>
                    <p className="text-xs text-mq-muted">{doctor.specialty}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-mq-muted">{bookedToday} today</span>
                    <StatusBadge value={doctor.status} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-mq-navy">Upcoming appointments</h2>
              <p className="text-xs text-mq-muted">Today's schedule</p>
            </div>
            <Link to="/appointments" className="text-xs font-semibold text-mq-teal-dark">View all</Link>
          </div>
          <div className="space-y-4">
            {todayAppointments.slice(0, 4).map((a) => (
              <div key={a.id} className="flex items-center gap-3 border-b border-mq-border pb-3 last:border-0">
                <span className="rounded-xl bg-mq-teal-soft px-3 py-2 text-xs font-bold text-mq-teal-dark">
                  {formatTime12(a.time)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{a.patientName}</p>
                  <p className="truncate text-xs text-mq-muted">{a.service}</p>
                </div>
                <StatusBadge value={a.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}