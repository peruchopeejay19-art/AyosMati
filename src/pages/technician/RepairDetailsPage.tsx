import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Play, CheckCircle2, Wrench, User, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchTicketById, updateTicketStatusWithNote } from '../../services/technicianService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/Toast';
import type { RepairTicket, TicketStatus } from '../../types/database';

const TECH_STATUSES: TicketStatus[] = [
  'Accepted',
  'In Progress',
  'On Hold',
  'Completed',
];

export const RepairDetailsPage: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [ticket, setTicket] = useState<RepairTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>('In Progress');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!ticketId) return;
    setLoading(true);
    try {
      const data = await fetchTicketById(ticketId);
      setTicket(data);
      if (data && TECH_STATUSES.includes(data.status)) {
        setSelectedStatus(data.status);
      }
    } catch {
      setTicket(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  const applyStatusUpdate = async (nextStatus: TicketStatus, noteText?: string) => {
    if (!ticket || !user) return;
    setSaving(true);
    try {
      await updateTicketStatusWithNote(
        ticket.id,
        nextStatus,
        user.id,
        ticket.status,
        noteText ?? remarks
      );
      setRemarks('');
      showToast(`Ticket #${ticket.request_number} updated to ${nextStatus}.`, 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-80 animate-pulse rounded-2xl bg-white border border-brand-border" />;
  }

  if (!ticket) {
    return (
      <div className="ayos-card p-10 text-center">
        <p className="font-display-heading text-lg text-brand-charcoal">Repair ticket not found</p>
        <Link to="/technician/repairs" className="ayos-btn-dark mt-4 text-xs">
          Back to My Repairs
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/technician/repairs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-charcoal mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            My Repairs / #{ticket.request_number}
          </Link>
          <h1 className="font-display-heading text-3xl uppercase text-brand-charcoal">
            #{ticket.request_number}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={ticket.priority} variant="priority" />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      {/* Summary Bar */}
      <div className="ayos-card p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <p className="font-bold uppercase tracking-wider text-brand-muted">Service Method</p>
          <p className="mt-1 font-semibold text-brand-charcoal">{ticket.service_method}</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-brand-muted">Preferred Date</p>
          <p className="mt-1 font-semibold text-brand-charcoal">
            {ticket.preferred_date || 'Flexible'}
          </p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-brand-muted">Estimated Cost</p>
          <p className="mt-1 font-semibold text-brand-charcoal">
            {ticket.estimated_cost != null
              ? `₱${Number(ticket.estimated_cost).toLocaleString()}`
              : 'TBD'}
          </p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-brand-muted">Created</p>
          <p className="mt-1 font-semibold text-brand-charcoal">
            {new Date(ticket.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stacked Cards */}
        <div className="lg:col-span-8 space-y-6">
          {/* Device Information */}
          <div className="ayos-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Wrench className="h-4 w-4 text-brand-orange" />
              <h2 className="font-display-heading text-base uppercase text-brand-charcoal">
                Device Information
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Category
                </p>
                <p className="mt-0.5 font-semibold text-brand-charcoal">
                  {ticket.device?.device_category}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Brand &amp; Model
                </p>
                <p className="mt-0.5 font-semibold text-brand-charcoal">
                  {ticket.device?.brand} {ticket.device?.model}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Serial / IMEI
                </p>
                <p className="mt-0.5 font-semibold text-brand-charcoal">
                  {ticket.device?.serial_number || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-brand-border pt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                Reported Problem
              </p>
              <p className="mt-1 font-semibold text-brand-charcoal">{ticket.problem_summary}</p>
              <p className="mt-1 text-sm text-brand-muted leading-relaxed">
                {ticket.problem_description}
              </p>
            </div>

            {ticket.ticket_attachments && ticket.ticket_attachments.length > 0 && (
              <div className="mt-5 border-t border-brand-border pt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted mb-2.5">
                  Customer Photos
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ticket.ticket_attachments.map((att) => (
                    <a
                      key={att.id}
                      href={att.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="block aspect-square overflow-hidden rounded-xl border border-brand-border bg-brand-canvas"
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
          </div>

          {/* Customer Information */}
          <div className="ayos-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="h-4 w-4 text-brand-orange" />
              <h2 className="font-display-heading text-base uppercase text-brand-charcoal">
                Customer Information
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Full Name
                </p>
                <p className="mt-0.5 font-semibold text-brand-charcoal">
                  {ticket.customer?.full_name || ticket.contact_name}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Contact
                </p>
                <p className="mt-0.5 font-semibold text-brand-charcoal">
                  {ticket.contact_phone || ticket.customer?.phone_number || '—'} ·{' '}
                  {ticket.contact_email || ticket.customer?.email}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Location Address
                </p>
                <p className="mt-0.5 text-brand-charcoal">
                  {[ticket.street_address, ticket.barangay, ticket.city, ticket.province]
                    .filter(Boolean)
                    .join(', ') || 'Service Center Drop-off'}
                </p>
                {ticket.landmark && (
                  <p className="text-xs text-brand-muted mt-0.5">Landmark: {ticket.landmark}</p>
                )}
              </div>
            </div>
          </div>

          {/* Status History Timeline */}
          <div className="ayos-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-brand-orange" />
              <h2 className="font-display-heading text-base uppercase text-brand-charcoal">
                Diagnostic &amp; Status History
              </h2>
            </div>
            <div className="space-y-4 border-l-2 border-brand-border pl-5 ml-2">
              {(ticket.repair_status_logs || [])
                .slice()
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                .map((log, i) => (
                  <div key={log.id} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                        i === 0 ? 'bg-brand-orange' : 'bg-neutral-300'
                      }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-brand-charcoal">{log.new_status}</p>
                      <span className="text-xs text-brand-muted">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    {log.remarks && (
                      <p className="mt-1 text-xs text-brand-muted">{log.remarks}</p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Dark TECHNICIAN ACTIONS Card */}
        <aside className="lg:col-span-4 rounded-3xl bg-brand-charcoal p-6 text-white sticky top-8 space-y-5">
          <div>
            <p className="eyebrow-label">WORKFLOW CONTROLS</p>
            <h2 className="mt-1 font-display-heading text-lg uppercase text-white">
              TECHNICIAN ACTIONS
            </h2>
          </div>

          <div className="space-y-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Update Repair Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as TicketStatus)}
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white focus:border-brand-orange focus:outline-none"
            >
              {TECH_STATUSES.map((s) => (
                <option key={s} value={s} className="text-brand-charcoal">
                  {s}
                </option>
              ))}
            </select>

            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 pt-2">
              Diagnostic / Repair Notes
            </label>
            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Log parts replaced, diagnostic findings, or testing results..."
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-brand-orange focus:outline-none resize-none"
            />

            <button
              onClick={() => applyStatusUpdate(selectedStatus)}
              disabled={saving}
              className="ayos-btn-primary w-full text-xs"
            >
              {saving ? 'Updating...' : 'Save Status & Notes'}
            </button>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              Quick Actions
            </p>
            <button
              onClick={() =>
                applyStatusUpdate('In Progress', remarks || 'Technician started active repair.')
              }
              disabled={saving || ticket.status === 'In Progress'}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-brand-orange transition-colors disabled:opacity-40"
            >
              <Play className="h-3.5 w-3.5 text-brand-orange" />
              Start Repair
            </button>
            <button
              onClick={() =>
                applyStatusUpdate(
                  'Completed',
                  remarks || 'Device repaired, tested, and ready for handover.'
                )
              }
              disabled={saving || ticket.status === 'Completed'}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors disabled:opacity-40"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Completed
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
