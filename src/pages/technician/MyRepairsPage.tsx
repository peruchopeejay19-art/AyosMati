import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchTechnicianAssignedTickets } from '../../services/technicianService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import type { RepairTicket } from '../../types/database';

const TABS = ['All', 'Pending', 'In Progress', 'Completed'];

export const MyRepairsPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');

  useEffect(() => {
    if (!user) return;
    fetchTechnicianAssignedTickets(user.id)
      .then((data) => setTickets(data))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (tab === 'All') return true;
      if (tab === 'Pending') return ['Assigned', 'Accepted', 'Pending'].includes(t.status);
      if (tab === 'In Progress') return ['In Progress', 'On Hold'].includes(t.status);
      return t.status === 'Completed';
    });
  }, [tickets, tab]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">ASSIGNED REPAIRS</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          MY REPAIRS
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              tab === t
                ? 'bg-brand-charcoal text-white'
                : 'bg-white border border-brand-border text-brand-muted hover:text-brand-charcoal'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No repairs in this category"
          description="Accepted or admin-assigned repair tickets will appear here."
        />
      ) : (
        <div className="ayos-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Request ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Device &amp; Issue</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Preferred Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-brand-canvas/50">
                    <td className="px-5 py-4 font-bold text-brand-charcoal whitespace-nowrap">
                      #{t.request_number}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-brand-charcoal">
                        {t.customer?.full_name || t.contact_name}
                      </p>
                      <p className="text-xs text-brand-muted">{t.service_method}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-brand-charcoal">
                        {t.device?.brand} {t.device?.model}
                      </p>
                      <p className="text-xs text-brand-muted truncate max-w-xs">
                        {t.problem_summary}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={t.priority} variant="priority" />
                    </td>
                    <td className="px-5 py-4 text-xs text-brand-muted whitespace-nowrap">
                      {t.preferred_date || 'Flexible'}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Link
                        to={`/technician/repairs/${t.id}`}
                        className="ayos-btn-outline text-xs py-1.5 px-3.5"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
