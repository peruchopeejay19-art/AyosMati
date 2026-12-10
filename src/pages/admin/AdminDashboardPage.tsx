import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  Download,
  ArrowRight,
} from 'lucide-react';
import {
  exportRowsToCsv,
  fetchAllTechnicians,
  fetchAllTickets,
} from '../../services/adminService';
import { KpiCard } from '../../components/common/KpiCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { RepairTicket, TechnicianWithProfile } from '../../types/database';

const PIE_COLORS = ['#E68A1E', '#1A1A1A', '#737373', '#D97706', '#A3A3A3', '#F59E0B'];

export const AdminDashboardPage: React.FC = () => {
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchAllTickets(), fetchAllTechnicians()])
      .then(([tData, techData]) => {
        setTickets(tData);
        setTechnicians(techData);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalRequests = tickets.length;
  const pendingRequests = tickets.filter((t) => t.status === 'Pending').length;
  const completedRepairs = tickets.filter((t) => t.status === 'Completed').length;
  const activeTechs = technicians.filter((t) => t.account_status === 'active').length;

  // Monthly overview data (last 6 months)
  const monthlyData = useMemo(() => {
    const months: Array<{ key: string; label: string; requests: number; completed: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const inMonth = tickets.filter((t) => t.created_at.startsWith(key));
      months.push({
        key,
        label,
        requests: inMonth.length,
        completed: inMonth.filter((t) => t.status === 'Completed').length,
      });
    }
    return months;
  }, [tickets]);

  // Device breakdown for donut chart
  const deviceBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    tickets.forEach((t) => {
      const cat = t.device?.device_category || 'Other Electronics';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tickets]);

  const recentLogs = useMemo(
    () =>
      tickets
        .flatMap((t) =>
          (t.repair_status_logs || []).map((l) => ({
            ...l,
            request_number: t.request_number,
          }))
        )
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 6),
    [tickets]
  );

  const handleExport = () => {
    exportRowsToCsv(
      'ayosmati-dashboard-report.csv',
      tickets.map((t) => ({
        request_number: t.request_number,
        customer: t.customer?.full_name || t.contact_name,
        device: `${t.device?.brand || ''} ${t.device?.model || ''}`.trim(),
        category: t.device?.device_category || '',
        problem: t.problem_summary,
        status: t.status,
        priority: t.priority,
        created_at: t.created_at,
      }))
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            WELCOME BACK, ADMINISTRATOR!
          </h1>
        </div>
        <button onClick={handleExport} className="ayos-btn-dark text-xs self-start sm:self-auto">
          <Download className="h-4 w-4" />
          Export Report
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Requests"
          value={totalRequests}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <KpiCard
          label="Pending Requests"
          value={pendingRequests}
          accent="orange"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          label="Active Technicians"
          value={activeTechs}
          subtitle={`${technicians.length} total registered`}
          accent="dark"
          icon={<Wrench className="h-5 w-5" />}
        />
        <KpiCard
          label="Completed Repairs"
          value={completedRepairs}
          accent="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      {/* Charts Row: Area Chart + Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 ayos-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="eyebrow-label">6-MONTH TREND</p>
              <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal">
                Repair Request Overview
              </h2>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="orangeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E68A1E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#E68A1E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="requests"
                  name="Total Requests"
                  stroke="#E68A1E"
                  strokeWidth={2.5}
                  fill="url(#orangeFill)"
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#1A1A1A"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 ayos-card p-6 flex flex-col">
          <p className="eyebrow-label">BREAKDOWN</p>
          <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal mb-4">
            Requests by Device
          </h2>
          {deviceBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-brand-muted">
              No ticket data yet
            </div>
          ) : (
            <>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deviceBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {deviceBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                {deviceBreakdown.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-brand-charcoal">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-bold text-brand-charcoal">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Row: Recent Repair Requests + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 ayos-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
              Recent Repair Requests
            </h2>
            <Link
              to="/admin/requests"
              className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="h-44 animate-pulse rounded-xl bg-brand-canvas" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    <th className="pb-3 pr-3">ID</th>
                    <th className="pb-3 pr-3">Customer</th>
                    <th className="pb-3 pr-3">Device</th>
                    <th className="pb-3 pr-3">Status</th>
                    <th className="pb-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {tickets.slice(0, 6).map((t) => (
                    <tr key={t.id} className="hover:bg-brand-canvas/50">
                      <td className="py-3 pr-3 font-bold text-brand-charcoal whitespace-nowrap">
                        #{t.request_number}
                      </td>
                      <td className="py-3 pr-3">{t.customer?.full_name || t.contact_name}</td>
                      <td className="py-3 pr-3">
                        {t.device?.brand} {t.device?.model}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="py-3 text-right text-xs text-brand-muted whitespace-nowrap">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {tickets.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-brand-muted">
                        No repair requests recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 ayos-card p-6">
          <h2 className="font-display-heading text-lg uppercase text-brand-charcoal mb-5">
            Recent Activities
          </h2>
          {recentLogs.length === 0 ? (
            <p className="text-sm text-brand-muted">No status activity yet.</p>
          ) : (
            <div className="space-y-4">
              {recentLogs.map((log) => (
                <div key={log.id} className="border-l-2 border-brand-orange pl-3.5">
                  <p className="text-xs font-bold text-brand-charcoal">
                    #{log.request_number} → {log.new_status}
                  </p>
                  {log.remarks && (
                    <p className="mt-0.5 text-xs text-brand-muted line-clamp-2">{log.remarks}</p>
                  )}
                  <p className="mt-1 text-[10px] text-neutral-400">
                    {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
