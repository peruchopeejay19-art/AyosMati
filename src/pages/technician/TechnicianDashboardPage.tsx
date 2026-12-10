import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Clock, CheckCircle2, ClipboardList, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { fetchTechnicianAssignedTickets } from '../../services/technicianService';
import { logSystemActivity } from '../../services/adminService';
import { KpiCard } from '../../components/common/KpiCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/Toast';
import type { RepairTicket } from '../../types/database';

export const TechnicianDashboardPage: React.FC = () => {
  const { user, profile, techProfile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchTechnicianAssignedTickets(user.id)
      .then((data) => setTickets(data))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [user]);

  const toggleAvailability = async () => {
    if (!user || !techProfile) return;
    setToggling(true);
    const nextVal = !techProfile.is_available;
    const { error } = await supabase
      .from('technician_profiles')
      .update({ is_available: nextVal })
      .eq('technician_id', user.id);

    setToggling(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await refreshProfile();
    await logSystemActivity({
      action: 'TECHNICIAN_AVAILABILITY_CHANGED',
      entityType: 'user',
      entityId: user.id,
      description: `Technician toggled availability to ${nextVal ? 'Available' : 'Unavailable'}.`,
      severity: 'info',
    });
    showToast(`Availability set to ${nextVal ? 'Available' : 'Unavailable'}.`, 'success');
  };

  const totalAssigned = tickets.length;
  const pendingCount = tickets.filter((t) => ['Assigned', 'Accepted', 'Pending'].includes(t.status)).length;
  const inProgressCount = tickets.filter((t) => ['In Progress', 'On Hold'].includes(t.status)).length;
  const completedCount = tickets.filter((t) => t.status === 'Completed').length;

  const activeTasks = tickets.filter((t) => !['Completed', 'Cancelled', 'Rejected'].includes(t.status));
  const recentLogs = tickets
    .flatMap((t) =>
      (t.repair_status_logs || []).map((log) => ({
        ...log,
        request_number: t.request_number,
      }))
    )
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Header with Availability Toggle Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
            WELCOME BACK, {profile?.full_name?.split(' ')[0] || 'TECHNICIAN'}!
          </h1>
        </div>

        <button
          onClick={toggleAvailability}
          disabled={toggling}
          className={`inline-flex items-center gap-2.5 self-start sm:self-auto rounded-full border px-4 py-2 text-xs font-bold transition-all ${
            techProfile?.is_available
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-brand-border bg-white text-brand-muted'
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              techProfile?.is_available ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'
            }`}
          />
          {techProfile?.is_available ? 'Available for Repairs' : 'Unavailable'}
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Assigned"
          value={totalAssigned}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <KpiCard
          label="Pending"
          value={pendingCount}
          accent="orange"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          label="In Progress"
          value={inProgressCount}
          accent="dark"
          icon={<Wrench className="h-5 w-5" />}
        />
        <KpiCard
          label="Completed"
          value={completedCount}
          accent="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      {/* Today's Tasks + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 ayos-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="eyebrow-label">ACTIVE QUEUE</p>
              <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal">
                Today&apos;s Tasks
              </h2>
            </div>
            <Link
              to="/technician/repairs"
              className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="h-44 animate-pulse rounded-xl bg-brand-canvas" />
          ) : activeTasks.length === 0 ? (
            <EmptyState
              title="No active assigned repairs"
              description="Check Incoming Requests to accept new customer tickets."
              action={
                <Link to="/technician/incoming" className="ayos-btn-primary text-xs">
                  View Incoming Requests
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    <th className="pb-3 pr-3">ID</th>
                    <th className="pb-3 pr-3">Device</th>
                    <th className="pb-3 pr-3">Priority</th>
                    <th className="pb-3 pr-3">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {activeTasks.slice(0, 6).map((t) => (
                    <tr key={t.id} className="hover:bg-brand-canvas/50">
                      <td className="py-3 pr-3 font-bold text-brand-charcoal whitespace-nowrap">
                        #{t.request_number}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-brand-charcoal">
                          {t.device?.brand} {t.device?.model}
                        </p>
                        <p className="text-xs text-brand-muted truncate max-w-[200px]">
                          {t.problem_summary}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={t.priority} variant="priority" />
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Link
                          to={`/technician/repairs/${t.id}`}
                          className="text-xs font-semibold text-brand-orange hover:underline"
                        >
                          Open →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Activities Card */}
        <div className="lg:col-span-4 ayos-card p-6">
          <p className="eyebrow-label">ACTIVITY LOG</p>
          <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal mb-5">
            Recent Activities
          </h2>

          {recentLogs.length === 0 ? (
            <p className="text-sm text-brand-muted">No recent status updates logged yet.</p>
          ) : (
            <div className="space-y-4">
              {recentLogs.map((log) => (
                <div key={log.id} className="border-l-2 border-brand-orange pl-3.5">
                  <p className="text-xs font-bold text-brand-charcoal">
                    #{log.request_number} · {log.new_status}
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
