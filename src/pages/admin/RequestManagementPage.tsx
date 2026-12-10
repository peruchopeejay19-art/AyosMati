import React, { useEffect, useState, useMemo } from 'react';
import { Search, Download, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  approveAndAssignTicket,
  exportRowsToCsv,
  fetchAllTechnicians,
  fetchAllTickets,
  updateTicketStatusAdmin,
} from '../../services/adminService';
import {
  DEVICE_CATEGORIES,
  type RepairTicket,
  type TechnicianWithProfile,
  type TicketPriority,
} from '../../types/database';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/Toast';

const STATUS_TABS = [
  'All Requests',
  'Pending',
  'Approved',
  'Assigned',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const RequestManagementPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState('All Requests');
  const [deviceFilter, setDeviceFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<RepairTicket | null>(null);

  // Assignment form state
  const [techId, setTechId] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [apptDate, setApptDate] = useState('');
  const [apptTime, setApptTime] = useState('09:00');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [tData, techData] = await Promise.all([fetchAllTickets(), fetchAllTechnicians()]);
      setTickets(tData);
      setTechnicians(techData.filter((t) => t.account_status === 'active'));
      if (tData.length > 0) {
        setSelected((prev) => tData.find((x) => x.id === prev?.id) || tData[0]);
      } else {
        setSelected(null);
      }
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (selected) {
      setPriority(selected.priority);
      setApptDate(selected.preferred_date || '');
      const existingAssign = selected.technician_assignments?.[0]?.technician_id || '';
      setTechId(existingAssign);
    }
  }, [selected]);

  const countForTab = (tab: string) => {
    if (tab === 'All Requests') return tickets.length;
    if (tab === 'Cancelled') {
      return tickets.filter((t) => ['Cancelled', 'Rejected'].includes(t.status)).length;
    }
    if (tab === 'In Progress') {
      return tickets.filter((t) => ['In Progress', 'On Hold', 'Accepted'].includes(t.status)).length;
    }
    return tickets.filter((t) => t.status === tab).length;
  };

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchTab =
        statusTab === 'All Requests' ||
        (statusTab === 'Cancelled'
          ? ['Cancelled', 'Rejected'].includes(t.status)
          : statusTab === 'In Progress'
          ? ['In Progress', 'On Hold', 'Accepted'].includes(t.status)
          : t.status === statusTab);

      const matchCat = deviceFilter === 'All' || t.device?.device_category === deviceFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.request_number.toLowerCase().includes(q) ||
        t.problem_summary.toLowerCase().includes(q) ||
        (t.customer?.full_name || t.contact_name || '').toLowerCase().includes(q) ||
        `${t.device?.brand} ${t.device?.model}`.toLowerCase().includes(q);

      return matchTab && matchCat && matchSearch;
    });
  }, [tickets, statusTab, deviceFilter, search]);

  const handleApproveAssign = async () => {
    if (!selected || !user) return;
    if (!techId) {
      showToast('Please select a technician to assign.', 'error');
      return;
    }
    setSaving(true);
    try {
      await approveAndAssignTicket({
        ticketId: selected.id,
        technicianId: techId,
        adminId: user.id,
        priority,
        scheduledDate: apptDate || undefined,
        scheduledTime: apptTime || undefined,
        serviceMethod: selected.service_method,
      });
      showToast(`#${selected.request_number} approved and assigned!`, 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Assignment failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateTicketStatusAdmin(selected.id, 'Rejected');
      showToast(`#${selected.request_number} marked as Rejected.`, 'info');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      'ayosmati-repair-requests.csv',
      filtered.map((t) => ({
        request_number: t.request_number,
        customer: t.customer?.full_name || t.contact_name,
        device: `${t.device?.brand || ''} ${t.device?.model || ''}`.trim(),
        category: t.device?.device_category,
        problem: t.problem_summary,
        priority: t.priority,
        status: t.status,
        preferred_date: t.preferred_date || '',
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">OPERATIONS</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            REQUEST MANAGEMENT
          </h1>
        </div>
        <button onClick={handleExport} className="ayos-btn-outline text-xs self-start">
          <Download className="h-4 w-4" />
          Export List
        </button>
      </div>

      {/* Status Filter Tabs with Counts */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusTab(tab)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              statusTab === tab
                ? 'bg-brand-charcoal text-white'
                : 'bg-white border border-brand-border text-brand-muted hover:text-brand-charcoal'
            }`}
          >
            <span>{tab}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                statusTab === tab ? 'bg-brand-orange text-white' : 'bg-brand-canvas text-brand-charcoal'
              }`}
            >
              {countForTab(tab)}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Device Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, customer, device, issue..."
            className="ayos-input pl-10"
          />
        </div>
        <select
          value={deviceFilter}
          onChange={(e) => setDeviceFilter(e.target.value)}
          className="ayos-input sm:w-52"
        >
          <option value="All">All Device Categories</option>
          {DEVICE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching repair requests"
          description="Try switching status tabs or clearing your search filter."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Table */}
          <div className="lg:col-span-7 ayos-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Customer</th>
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
                          {t.customer?.full_name || t.contact_name}
                        </p>
                        <p className="text-[11px] text-brand-muted">{t.service_method}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-brand-charcoal">
                          {t.device?.brand} {t.device?.model}
                        </p>
                        <p className="text-[11px] text-brand-muted truncate max-w-[150px]">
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

          {/* Right REQUEST DETAILS & Assignment Panel */}
          {selected && (
            <div className="lg:col-span-5 ayos-card p-6 sticky top-20 space-y-5">
              <div className="flex items-start justify-between gap-2 border-b border-brand-border pb-4">
                <div>
                  <p className="eyebrow-label">REQUEST DETAILS</p>
                  <h2 className="mt-0.5 font-display-heading text-xl text-brand-charcoal">
                    #{selected.request_number}
                  </h2>
                </div>
                <StatusBadge status={selected.status} />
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
                    {selected.contact_email || selected.customer?.email} ·{' '}
                    {selected.contact_phone || selected.customer?.phone_number || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                    Device &amp; Issue
                  </p>
                  <p className="font-semibold text-brand-charcoal">
                    {selected.device?.brand} {selected.device?.model} ({selected.device?.device_category})
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">{selected.problem_description}</p>
                </div>

                {selected.ticket_attachments && selected.ticket_attachments.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                      Uploaded Photos
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {selected.ticket_attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block aspect-square overflow-hidden rounded-xl border border-brand-border"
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

              {/* Assignment Form */}
              <div className="border-t border-brand-border pt-4 space-y-3">
                <p className="eyebrow-label">ASSIGN &amp; SCHEDULE</p>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-muted">
                    Assign Technician
                  </label>
                  <select
                    value={techId}
                    onChange={(e) => setTechId(e.target.value)}
                    className="ayos-input py-2 text-xs"
                  >
                    <option value="">Select active technician...</option>
                    {technicians.map((tech) => (
                      <option key={tech.id} value={tech.id}>
                        {tech.full_name} ({tech.technician_profiles?.specialization || 'Tech'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-muted">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as TicketPriority)}
                      className="ayos-input py-2 text-xs"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-muted">
                      Appt. Time
                    </label>
                    <input
                      type="time"
                      value={apptTime}
                      onChange={(e) => setApptTime(e.target.value)}
                      className="ayos-input py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-muted">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="ayos-input py-2 text-xs"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={handleReject}
                    disabled={saving}
                    className="ayos-btn-outline text-xs text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                  <button
                    onClick={handleApproveAssign}
                    disabled={saving}
                    className="ayos-btn-primary text-xs flex-1"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {saving ? 'Saving...' : 'Approve & Assign'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
