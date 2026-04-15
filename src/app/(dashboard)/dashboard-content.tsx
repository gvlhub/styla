"use client";

import {
  BarChart3,
  CalendarDays,
  CalendarClock,
  TrendingUp,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { DashboardCard } from "@/components/shared/dashboard-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { dashboardStats, appointments } from "@/lib/mock-data";
import { formatCurrency, formatDateShort } from "@/lib/utils";

export function DashboardContent() {
  const upcomingAppointments = dashboardStats.upcomingAppointments;
  const recentActivity = appointments
    .filter((a) => a.status === "booked" || a.status === "completed")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Column Left (3/5) */}
        <div className="flex flex-col gap-5 lg:col-span-3">
          {/* Card 1: Recent Sales */}
          <DashboardCard
            title="Vendite recenti"
            subtitle="Ultimi 7 giorni"
            showMenu
            showTimeFilter
          >
            <div className="mb-4">
              <p className="text-3xl font-bold text-foreground">
                {formatCurrency(dashboardStats.recentSalesTotal)}
              </p>
              <div className="mt-1 flex gap-4 text-xs text-muted-foreground">
                <span>
                  Appuntamenti{" "}
                  <strong className="text-foreground">
                    {dashboardStats.recentSalesCount}
                  </strong>
                </span>
                <span>
                  Valore appuntamenti{" "}
                  <strong className="text-foreground">
                    {formatCurrency(dashboardStats.appointmentsValue)}
                  </strong>
                </span>
              </div>
            </div>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboardStats.salesChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={{ stroke: "#374151" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `€${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      color: "#0f172a",
                      fontSize: "12px",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "12px", color: "#64748b" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    name="Vendite"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#06B6D4" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="appointments"
                    name="Appuntamenti"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#10B981" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </DashboardCard>

          {/* Card 3: Appointments Activity */}
          <DashboardCard title="Attività appuntamenti">
            <div className="flex flex-col gap-3">
              {recentActivity.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-start gap-4 rounded-lg p-2 transition-colors hover:bg-secondary/50"
                >
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-secondary text-center">
                    <span className="text-lg font-bold leading-tight text-foreground">
                      {new Date(apt.date).getDate()}
                    </span>
                    <span className="text-[10px] uppercase text-muted-foreground">
                      {new Date(apt.date).toLocaleDateString("it", {
                        month: "short",
                      })}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">
                      {formatDateShort(apt.date)}, {apt.startTime}
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {apt.serviceName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {apt.clientName}, {apt.duration}min con{" "}
                      {apt.teamMemberName}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          </DashboardCard>

          {/* Card 5: Top Services */}
          <DashboardCard title="Servizi più richiesti">
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">
                      Servizio
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">
                      Questo mese
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">
                      Mese scorso
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardStats.topServices.map((svc) => (
                    <tr
                      key={svc.name}
                      className="border-b border-border last:border-0"
                    >
                      <td className="px-4 py-2.5 font-medium text-foreground">
                        {svc.name}
                      </td>
                      <td className="px-4 py-2.5 text-right text-muted-foreground">
                        {svc.thisMonth}
                      </td>
                      <td className="px-4 py-2.5 text-right text-muted-foreground">
                        {svc.lastMonth}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DashboardCard>
        </div>

        {/* Column Right (2/5) */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          {/* Card 2: Upcoming Appointments */}
          <DashboardCard
            title="Prossimi appuntamenti"
            subtitle="Prossimi 7 giorni"
            showMenu
            showTimeFilter
          >
            {upcomingAppointments.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="Il tuo programma è vuoto"
                description="Fissa degli appuntamenti per visualizzare i dati"
                actionLabel="Vai al calendario"
                actionHref="/calendar"
              />
            ) : (
              <div className="flex flex-col gap-2">
                {upcomingAppointments.slice(0, 4).map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-center">
                      <span className="text-sm font-bold leading-tight text-primary">
                        {new Date(apt.date).getDate()}
                      </span>
                      <span className="text-[9px] uppercase text-primary/70">
                        {new Date(apt.date).toLocaleDateString("it", {
                          month: "short",
                        })}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {apt.serviceName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {apt.startTime} - {apt.clientName}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                ))}
              </div>
            )}
          </DashboardCard>

          {/* Card 4: Today's Next Appointments */}
          <DashboardCard title="Prossimi appuntamenti di oggi">
            <EmptyState
              icon={CalendarClock}
              title="Nessun appuntamento oggi"
              description="Vai al calendario per aggiungere degli appuntamenti"
              actionLabel="Vai al calendario"
              actionHref="/calendar"
            />
          </DashboardCard>

          {/* Card 6: Top Team Member */}
          <DashboardCard title="Miglior membro del team">
            <EmptyState
              icon={TrendingUp}
              title="Nessuna vendita questo mese"
              description="I dati delle vendite appariranno una volta registrate le transazioni"
            />
          </DashboardCard>
        </div>
      </div>
    </div>
  );
}
