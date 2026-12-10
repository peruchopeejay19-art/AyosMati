import React, { useEffect, useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import {
  exportRowsToCsv,
  fetchAllCustomers,
  fetchAllTechnicians,
  fetchAllTickets,
} from '../../services/adminService';
import { KpiCard } from '../../components/common/KpiCard';
import type { Profile, RepairTicket, TechnicianWithProfile } from '../../types/database';

export const BusinessInsightsPage: React.FC = () => {
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianWithProfile[]>([]);

  useEffect(() => {
    Promise.all([fetchAllTickets(), fetchAllCustomers(), fetchAllTechnicians()])
      .then(([t, c, tech]) => {
        setTickets(t);
        setCustomers(c);
        setTechnicians(tech);
      })
      .catch(() => {});
  }, []);

  const completionRate =
    tickets.length > 0
      ? Math.round((tickets.filter((t) => t.status === 'Completed').length / tickets.length) * 100)
      : 0;

  const estimatedRevenue = tickets
    .filter((t) => t.status === 'Completed')
    .reduce((sum, t) => sum + Number(t.final_cost ?? t.estimated_cost ?? 0), 0);

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const arr = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const monthTickets = tickets.filter((t) => t.created_at.startsWith(key));
      arr.push({
        month: label,
        Requests: monthTickets.length,
        Completed: monthTickets.filter((t) => t.status === 'Completed').length,
      });
    }
    return arr;
  }, [tickets]);

  const topDevices = useMemo(() => {
    const map: Record<string, number> = {};
    tickets.forEach((t) => {
      const cat = t.device?.device_category || 'Other Electronics';
      map[cat] = (map[cat] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [tickets]);

  const topProblems = useMemo(() => {
    const map: Record<string, number> = {};
    tickets.forEach((t) => {
      const p = t.problem_summary || 'General Repair';
      map[p] = (map[p] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [tickets]);

  const techPerf = useMemo(() => {
    return technicians.map((tech) => {
      const assigned = tickets.filter((t) =>
        t.technician_assignments?.some(
          (a) => a.technician_id === tech.id && a.assignment_status !== 'Declined'
        )
      );
      const completed = assigned.filter((t) => t.status === 'Completed').length;
      return {
        id: tech.id,
        name: tech.full_name,
        spec: tech.technician_profiles?.specialization || 'General',
        assigned: assigned.length,
        completed,
        rate: assigned.length > 0 ? Math.round((completed / assigned.length) * 100) : 0,
      };
    });
  }, [technicians, tickets]);

  const handleExportCsv = () => {
    exportRowsToCsv(
      'ayosmati-business-insights.csv',
      monthlyStats.map((m) => ({
        month: m.month,
        total_requests: m.Requests,
        completed_repairs: m.Completed,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">ANALYTICS &amp; REPORTS</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            BUSINESS INSIGHTS
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => window.print()} className="ayos-btn-outline text-xs py-2">
            <Printer className="h-4 w-4" />
            Export PDF / Print
          </button>
          <button onClick={handleExportCsv} className="ayos-btn-dark text-xs py-2">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Tickets" value={tickets.length} />
        <KpiCard label="Completion Rate" value={`${completionRate}%`} accent="green" />
        <KpiCard
          label="Completed Value"
          value={`₱${estimatedRevenue.toLocaleString()}`}
          accent="orange"
        />
        <KpiCard label="Total Customers" value={customers.length} accent="dark" />
      </div>

      {/* Monthly Repair Statistics Grouped Bar Chart */}
      <div className="ayos-card p-6">
        <p className="eyebrow-label">MONTHLY VOLUME</p>
        <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal mb-6">
          Monthly Repair Statistics (Requests vs Completed)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyStats}>
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Requests" fill="#1A1A1A" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Completed" fill="#E68A1E" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2-Col Horizontal Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ayos-card p-6">
          <h2 className="font-display-heading text-base uppercase text-brand-charcoal mb-5">
            Most Requested Device Categories
          </h2>
          {topDevices.length === 0 ? (
            <p className="text-sm text-brand-muted">No repair data available yet.</p>
          ) : (
            <div className="space-y-3.5">
              {topDevices.map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{cat}</span>
                    <span className="text-brand-muted">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-brand-canvas overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-orange"
                      style={{ width: `${Math.round((count / Math.max(tickets.length, 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ayos-card p-6">
          <h2 className="font-display-heading text-base uppercase text-brand-charcoal mb-5">
            Most Common Repair Problems
          </h2>
          {topProblems.length === 0 ? (
            <p className="text-sm text-brand-muted">No repair data available yet.</p>
          ) : (
            <div className="space-y-3.5">
              {topProblems.map(([prob, count]) => (
                <div key={prob}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="truncate pr-4">{prob}</span>
                    <span className="text-brand-muted">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-brand-canvas overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-charcoal"
                      style={{ width: `${Math.round((count / Math.max(tickets.length, 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Technician Performance Table */}
      <div className="ayos-card p-6">
        <h2 className="font-display-heading text-base uppercase text-brand-charcoal mb-4">
          Technician Performance
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <th className="pb-3 pr-4">Technician</th>
                <th className="pb-3 pr-4">Specialization</th>
                <th className="pb-3 pr-4">Assigned</th>
                <th className="pb-3 pr-4">Completed</th>
                <th className="pb-3 text-right">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/70">
              {techPerf.map((row) => (
                <tr key={row.id}>
                  <td className="py-3 pr-4 font-semibold text-brand-charcoal">{row.name}</td>
                  <td className="py-3 pr-4 text-xs text-brand-muted">{row.spec}</td>
                  <td className="py-3 pr-4">{row.assigned}</td>
                  <td className="py-3 pr-4 font-bold text-emerald-700">{row.completed}</td>
                  <td className="py-3 text-right font-bold text-brand-orange">{row.rate}%</td>
                </tr>
              ))}
              {techPerf.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-brand-muted">
                    No technician performance metrics yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
