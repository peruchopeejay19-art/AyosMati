import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerTickets } from '../../services/repairService';
import { supabase } from '../../lib/supabase';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/Toast';
import type { RepairTicket } from '../../types/database';

const FILTER_TABS = ['All', 'Pending', 'In Progress', 'Completed', 'Cancelled'];

export const MyRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<RepairTicket | null>(null);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await fetchCustomerTickets(user.id);
      setTickets(data);
      if (data.length > 0 && !selected) setSelected(data[0]);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchesTab =
        tab === 'All' ||
        (tab === 'In Progress'
          ? ['Approved', 'Assigned', 'Accepted', 'In Progress', 'On Hold'].includes(t.status)
          : t.status === tab);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        t.request_number.toLowerCase().includes(q) ||
        t.problem_summary.toLowerCase().includes(q) ||
        `${t.device?.brand} ${t.device?.model}`.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [tickets, tab, search]);

  const handleCancel = async (ticket: RepairTicket) => {
    const { error } = await supabase
      .from('repair_tickets')
      .update({ status: 'Cancelled' })
      .eq('id', ticket.id);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast(`Request #${ticket.request_number} cancelled.`, 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">REPAIR HISTORY</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            MY REPAIR REQUESTS
          </h1>
        </div>
        <Link to="/request-repair" className="ayos-btn-primary text-xs self-start">
          <Plus className="h-4 w-4" />
          New Repair Request
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((t) => (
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
        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, device, issue..."
            className="ayos-input pl-10 py-2 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching repair requests"
          description="Try adjusting your filter or create a new repair request."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left List */}
          <div className="lg:col-span-7 space-y-3">
            {filtered.map((ticket) => (
              <button
                key={ticket.id}
                onClick={() => setSelected(ticket)}
                className={`w-full text-left ayos-card p-5 transition-all ${
                  selected?.id === ticket.id
                    ? 'border-brand-orange ring-2 ring-brand-orange/15'
                    : 'hover:border-brand-charcoal/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold text-brand-orange">
                      #{ticket.request_number}
                    </p>
                    <h3 className="mt-0.5 font-display-heading text-base text-brand-charcoal">
                      {ticket.device?.brand} {ticket.device?.model}
                    </h3>
                    <p className="mt-1 text-xs text-brand-muted">{ticket.problem_summary}</p>
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-brand-border/70 pt-3 text-[11px] text-brand-muted">
                  <span>{ticket.service_method}</span>
                  <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Right Detail Panel */}
          {selected && (
            <div className="lg:col-span-5 ayos-card p-6 sticky top-24 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
                <div>
                  <p className="eyebrow-label">REQUEST DETAILS</p>
                  <h2 className="mt-1 font-display-heading text-xl text-brand-charcoal">
                    #{selected.request_number}
                  </h2>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    Device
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
                {selected.estimated_cost != null && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                      Estimated Cost
                    </p>
                    <p className="font-display-heading text-base text-brand-charcoal">
                      ₱{Number(selected.estimated_cost).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              {selected.ticket_attachments && selected.ticket_attachments.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted mb-2">
                    Uploaded Photos
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {selected.ticket_attachments.map((att) => (
                      <a
                        key={att.id}
                        href={att.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="block overflow-hidden rounded-xl border border-brand-border aspect-square bg-brand-canvas"
                      >
                        <img
                          src={att.file_url}
                          alt={att.file_name}
                          className="h-full w-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 border-t border-brand-border pt-4">
                <Link
                  to={`/customer/track?id=${selected.request_number}`}
                  className="ayos-btn-dark text-xs flex-1"
                >
                  Live Tracking View
                </Link>
                {selected.status === 'Pending' && (
                  <button
                    onClick={() => handleCancel(selected)}
                    className="ayos-btn-outline text-xs text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
