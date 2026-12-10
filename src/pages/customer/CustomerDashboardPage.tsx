import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Clock, Wrench, CheckCircle2, Plus, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerTickets } from '../../services/repairService';
import { KpiCard } from '../../components/common/KpiCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import type { RepairTicket } from '../../types/database';

export const CustomerDashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchCustomerTickets(user.id)
      .then((data) => setTickets(data))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [user]);

  const total = tickets.length;
  const pending = tickets.filter((t) => t.status === 'Pending').length;
  const inProgress = tickets.filter((t) =>
    ['Approved', 'Assigned', 'Accepted', 'In Progress', 'On Hold'].includes(t.status)
  ).length;
  const completed = tickets.filter((t) => t.status === 'Completed').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">CUSTOMER DASHBOARD</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            WELCOME BACK, {profile?.full_name?.split(' ')[0] || 'CUSTOMER'}!
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Monitor your active device repairs and past service history in real time.
          </p>
        </div>
        <Link to="/request-repair" className="ayos-btn-primary text-xs self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Request a Repair
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Requests"
          value={total}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <KpiCard
          label="Pending Review"
          value={pending}
          accent="orange"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          label="Active Repairs"
          value={inProgress}
          accent="dark"
          icon={<Wrench className="h-5 w-5" />}
        />
        <KpiCard
          label="Completed"
          value={completed}
          accent="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      {/* Recent Repair Requests */}
      <div className="ayos-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="eyebrow-label">REPAIR TICKETS</p>
            <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal">
              Recent Repair Requests
            </h2>
          </div>
          <Link
            to="/customer/requests"
            className="text-xs font-semibold text-brand-orange hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-brand-canvas" />
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <EmptyState
            title="No repair requests yet"
            description="Submit your first device repair request to start tracking live technician updates."
            action={
              <Link to="/request-repair" className="ayos-btn-primary text-xs">
                Request a Repair
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  <th className="pb-3 pr-4">Request ID</th>
                  <th className="pb-3 pr-4">Device</th>
                  <th className="pb-3 pr-4">Problem</th>
                  <th className="pb-3 pr-4">Method</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {tickets.slice(0, 6).map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-brand-canvas/50 transition-colors">
                    <td className="py-3.5 pr-4 font-bold text-brand-charcoal whitespace-nowrap">
                      #{ticket.request_number}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-brand-charcoal">
                        {ticket.device?.brand} {ticket.device?.model}
                      </p>
                      <p className="text-xs text-brand-muted">{ticket.device?.device_category}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-brand-muted max-w-xs truncate">
                      {ticket.problem_summary}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-brand-muted whitespace-nowrap">
                      {ticket.service_method}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <Link
                        to={`/customer/track?id=${ticket.request_number}`}
                        className="text-xs font-semibold text-brand-orange hover:underline"
                      >
                        Track →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
