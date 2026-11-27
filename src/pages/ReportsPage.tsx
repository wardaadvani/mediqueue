import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, CheckCircle2, Users } from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Card } from "../components/common/Card";
import { DataTable } from "../components/common/DataTable";
import { PageHeader } from "../components/common/PageHeader";
import { StatCard } from "../components/common/StatCard";
import { useApp } from "../hooks/useApp";
import { api } from "../service/api.ts";
import { formatCurrency } from "../utils/formatters";

const PIE_COLORS = ["#0fb5a6", "#38bdf8", "#3b82f6", "#0284c7", "#10b981", "#f59e0b", "#ef4444"];

interface ReportSummary {
  totalPatients: number;
  appointments: number;
  todayAppointments: number;
  completedToday: number;
  revenueTrend: { label: string; revenue: number }[];
  statusSlices: { name: string; value: number }[];
  departmentStats: { department: string; appointments: number; completed: number; cancelled: number }[];
  dayCounts: { label: string; value: number }[];
}

export function ReportsPage() {
  const { clinicId, showToast } = useApp();
  const [data, setData] = useState<ReportSummary | null>(null);

  useEffect(() => {
    api
      .get<ReportSummary>(`/reports/summary?clinicId=${clinicId}`)
      .then(setData)
      .catch(() => showToast("error", "Reports load nahi hue. Server chal raha hai?"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Clinic performance and activity."
        icon={BarChart3}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total patients" value={String(data?.totalPatients ?? 0)} hint="Registered" icon={Users} />
        <StatCard title="Appointments" value={String(data?.appointments ?? 0)} hint="This clinic" icon={CalendarDays} tone="blue" />
        <StatCard title="Completed today" value={String(data?.completedToday ?? 0)} hint="Today" icon={CheckCircle2} tone="green" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="font-bold text-mq-navy">Appointments by date</h2>
          <p className="mb-4 text-xs text-mq-muted">Number of bookings per day</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.dayCounts ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d6e8f5" />
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#0fb5a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="font-bold text-mq-navy">Appointment status</h2>
          <p className="mb-4 text-xs text-mq-muted">Breakdown of all appointments</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.statusSlices ?? []}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {(data?.statusSlices ?? []).map((slice, index) => (
                    <Cell key={slice.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="font-bold text-mq-navy">Revenue trend</h2>
          <p className="mb-4 text-xs text-mq-muted">Paid invoices by date</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.revenueTrend ?? []}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0fb5a6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0fb5a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d6e8f5" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Area type="monotone" dataKey="revenue" stroke="#0d9488" fill="url(#revenueFill)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-bold text-mq-navy">Department performance</h2>
          <DataTable headers={["Department", "Appointments", "Completed", "Cancelled / No show"]}>
            {(data?.departmentStats ?? []).map((row) => (
              <tr key={row.department} className="hover:bg-mq-card-soft">
                <td className="px-4 py-3 font-semibold">{row.department}</td>
                <td className="px-4 py-3">{row.appointments}</td>
                <td className="px-4 py-3">{row.completed}</td>
                <td className="px-4 py-3">{row.cancelled}</td>
              </tr>
            ))}
          </DataTable>
        </Card>
      </div>
    </>
  );
}