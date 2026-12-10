import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { acceptIncomingTicket, fetchIncomingTickets } from '../../services/technicianService';
import { DEVICE_CATEGORIES, type RepairTicket } from '../../types/database';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/Toast';

export const IncomingRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<RepairTicket | null>(null);
  const [accepting, setAccepting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchIncomingTickets();
      setTickets(data);
      setSelected(data[0] || null);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const catMatch = category === 'All' || t.device?.device_category === category;
      const q = search.trim().toLowerCase();
      const qMatch =
        !q ||
        t.request_number.toLowerCase().includes(q) ||
        t.problem_summary.toLowerCase().includes(q) ||
        `${t.device?.brand} ${t.device?.model}`.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [tickets, category, search]);

  const handleAccept = async (ticket: RepairTicket) => {
    if (!user) return;
    setAccepting(true);
    try {
      await acceptIncomingTicket(ticket.id, user.id);
      showToast(`Accepted repair request #${ticket.request_number}!`, 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to accept request.', 'error');
    } finally {
      setAccepting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">REPAIR QUEUE</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          INCOMING REQUESTS
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search request ID, device, problem..."
            className="ayos-input pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ayos-input sm:w-52"
        >
          <option value="All">All Categories</option>
          {DEVICE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No incoming requests"
          description="All pending and approved repair tickets have already been picked up."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Table */}
          <div className="lg:col-span-7 ayos-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Request ID</th>
                    <th className="px-4 py-3">Device</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setSelected(t)}
                      className={`cursor-pointer transition-colors ${
                        selected?.id === t.id
                          ? 'bg-brand-orange-soft/50'
                          : 'hover:bg-brand-canvas/60'
                      }`}
                    >
                      <td className="px-4 py-3.5 font-bold text-brand-charcoal whitespace-nowrap">
                        #{t.request_number}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-brand-charcoal">
                          {t.device?.brand} {t.device?.model}
                        </p>
                        <p className="text-xs text-brand-muted truncate max-w-[180px]">
                          {t.problem_summary}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={t.priority} variant="priority" />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right REQUEST DETAILS Preview Panel */}
          {selected && (
            <div className="lg:col-span-5 ayos-card p-6 sticky top-8 space-y-5">
              <div className="flex items-start justify-between gap-2 border-b border-brand-border pb-4">
                <div>
                  <p className="eyebrow-label">REQUEST DETAILS</p>
                  <h2 className="mt-1 font-display-heading text-xl text-brand-charcoal">
                    #{selected.request_number}
                  </h2>
                </div>
                <StatusBadge status={selected.priority} variant="priority" />
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    Customer
                  </p>
                  <p className="font-semibold text-brand-charcoal">
                    {selected.customer?.full_name || selected.contact_name}
                  </p>
                  <p className="text-xs text-brand-muted">
                    {selected.contact_phone || selected.customer?.phone_number || selected.contact_email}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    Device &amp; Category
                  </p>
                  <p className="font-semibold text-brand-charcoal">
                    {selected.device?.brand} {selected.device?.model} ({selected.device?.device_category})
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    Reported Issue
                  </p>
                  <p className="font-semibold text-brand-charcoal">{selected.problem_summary}</p>
                  <p className="mt-1 text-xs text-brand-muted">{selected.problem_description}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                      Service Method
                    </p>
                    <p className="text-xs font-semibold text-brand-charcoal">
                      {selected.service_method}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                      Preferred Date
                    </p>
                    <p className="text-xs font-semibold text-brand-charcoal">
                      {selected.preferred_date || 'Flexible'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 border-t border-brand-border pt-4">
                <button
                  onClick={() => handleAccept(selected)}
                  disabled={accepting}
                  className="ayos-btn-primary text-xs flex-1"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {accepting ? 'Accepting...' : 'Accept Request'}
                </button>
                <Link
                  to={`/technician/repairs/${selected.id}`}
                  className="ayos-btn-outline text-xs"
                >
                  View Details
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
