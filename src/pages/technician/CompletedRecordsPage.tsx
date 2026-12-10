import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchTechnicianAssignedTickets } from '../../services/technicianService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import type { RepairTicket } from '../../types/database';

export const CompletedRecordsPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchTechnicianAssignedTickets(user.id)
      .then((data) => setTickets(data))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [user]);

  const completed = tickets.filter((t) => t.status === 'Completed');
  const cancelled = tickets.filter((t) => ['Cancelled', 'Rejected'].includes(t.status));

  const renderTable = (rows: RepairTicket[], emptyMsg: string) =>
    rows.length === 0 ? (
      <EmptyState title="No records" description={emptyMsg} />
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              <th className="pb-3 pr-4">Request ID</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Device</th>
              <th className="pb-3 pr-4">Problem</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/70">
            {rows.map((t) => (
              <tr key={t.id}>
                <td className="py-3.5 pr-4 font-bold text-brand-charcoal whitespace-nowrap">
                  <Link to={`/technician/repairs/${t.id}`} className="hover:text-brand-orange">
                    #{t.request_number}
                  </Link>
                </td>
                <td className="py-3.5 pr-4">{t.customer?.full_name || t.contact_name}</td>
                <td className="py-3.5 pr-4">
                  {t.device?.brand} {t.device?.model}
                </td>
                <td className="py-3.5 pr-4 text-brand-muted max-w-xs truncate">
                  {t.problem_summary}
                </td>
                <td className="py-3.5 pr-4">
                  <StatusBadge status={t.status} />
                </td>
                <td className="py-3.5 text-right text-xs text-brand-muted whitespace-nowrap">
                  {new Date(t.updated_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow-label">ARCHIVE</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          COMPLETED RECORDS
        </h1>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : (
        <>
          <div className="ayos-card p-6">
            <h2 className="font-display-heading text-lg uppercase text-brand-charcoal mb-4">
              Completed Repairs ({completed.length})
            </h2>
            {renderTable(completed, 'Completed repair tickets you finish will be archived here.')}
          </div>

          <div className="ayos-card p-6">
            <h2 className="font-display-heading text-lg uppercase text-brand-charcoal mb-4">
              Cancelled Repairs ({cancelled.length})
            </h2>
            {renderTable(cancelled, 'No cancelled or rejected tickets in your history.')}
          </div>
        </>
      )}
    </div>
  );
};
