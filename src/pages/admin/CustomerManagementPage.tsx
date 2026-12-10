import React, { useEffect, useState, useMemo } from 'react';
import { Search, Users, UserCheck, UserX, UserPlus } from 'lucide-react';
import {
  fetchAllCustomers,
  fetchAllTickets,
  updateUserAccountStatus,
} from '../../services/adminService';
import { KpiCard } from '../../components/common/KpiCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/Toast';
import type { Profile, RepairTicket } from '../../types/database';

export const CustomerManagementPage: React.FC = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<Profile | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [cData, tData] = await Promise.all([fetchAllCustomers(), fetchAllTickets()]);
      setCustomers(cData);
      setTickets(tData);
      setSelected((prev) => cData.find((c) => c.id === prev?.id) || cData[0] || null);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const thisMonthPrefix = new Date().toISOString().slice(0, 7);
  const activeCount = customers.filter((c) => c.account_status === 'active').length;
  const deactivatedCount = customers.filter((c) => c.account_status === 'deactivated').length;
  const newThisMonth = customers.filter((c) => c.created_at.startsWith(thisMonthPrefix)).length;

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.account_status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone_number || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [customers, statusFilter, search]);

  const selectedTickets = useMemo(
    () => (selected ? tickets.filter((t) => t.customer_id === selected.id) : []),
    [selected, tickets]
  );

  const toggleStatus = async (customer: Profile) => {
    const next = customer.account_status === 'active' ? 'deactivated' : 'active';
    setUpdating(true);
    try {
      await updateUserAccountStatus(customer.id, next);
      showToast(
        `${customer.full_name} account ${next === 'active' ? 'activated' : 'deactivated'}.`,
        'success'
      );
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">USER DIRECTORY</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          CUSTOMER MANAGEMENT
        </h1>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Registered Customers"
          value={customers.length}
          icon={<Users className="h-5 w-5" />}
        />
        <KpiCard
          label="Active Accounts"
          value={activeCount}
          accent="green"
          icon={<UserCheck className="h-5 w-5" />}
        />
        <KpiCard
          label="Deactivated"
          value={deactivatedCount}
          accent="red"
          icon={<UserX className="h-5 w-5" />}
        />
        <KpiCard
          label="New This Month"
          value={newThisMonth}
          accent="orange"
          icon={<UserPlus className="h-5 w-5" />}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, email, phone..."
            className="ayos-input pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="ayos-input sm:w-44"
        >
          <option value="All">All Statuses</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
        </select>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Registered customer accounts will appear in this directory."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Directory Table */}
          <div className="lg:col-span-7 ayos-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/70">
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelected(c)}
                      className={`cursor-pointer transition-colors ${
                        selected?.id === c.id
                          ? 'bg-brand-orange-soft/50'
                          : 'hover:bg-brand-canvas/60'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-brand-charcoal">{c.full_name}</p>
                        <p className="text-xs text-brand-muted">{c.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {c.phone_number || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted whitespace-nowrap">
                        {new Date(c.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={c.account_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right CUSTOMER PROFILE Panel */}
          {selected && (
            <div className="lg:col-span-5 ayos-card p-6 sticky top-20 space-y-5">
              <div className="flex items-start justify-between gap-2 border-b border-brand-border pb-4">
                <div>
                  <p className="eyebrow-label">CUSTOMER PROFILE</p>
                  <h2 className="mt-0.5 font-display-heading text-xl text-brand-charcoal">
                    {selected.full_name}
                  </h2>
                  <p className="text-xs text-brand-muted">{selected.email}</p>
                </div>
                <StatusBadge status={selected.account_status} />
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-brand-muted">Phone</span>
                  <span className="font-semibold text-brand-charcoal">
                    {selected.phone_number || 'Not provided'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-muted">Location</span>
                  <span className="font-semibold text-brand-charcoal text-right">
                    {[selected.city, selected.province].filter(Boolean).join(', ') || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-muted">Total Requests</span>
                  <span className="font-semibold text-brand-charcoal">{selectedTickets.length}</span>
                </div>
              </div>

              <div className="border-t border-brand-border pt-4">
                <p className="eyebrow-label mb-3">REPAIR HISTORY</p>
                {selectedTickets.length === 0 ? (
                  <p className="text-xs text-brand-muted">No repair requests yet.</p>
                ) : (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {selectedTickets.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-canvas/50 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-brand-charcoal">#{t.request_number}</p>
                          <p className="text-brand-muted truncate max-w-[170px]">
                            {t.device?.brand} {t.device?.model}
                          </p>
                        </div>
                        <StatusBadge status={t.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-brand-border pt-4">
                <button
                  onClick={() => toggleStatus(selected)}
                  disabled={updating}
                  className={`w-full rounded-full px-4 py-2.5 text-xs font-semibold transition-all ${
                    selected.account_status === 'active'
                      ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  {selected.account_status === 'active'
                    ? 'Deactivate Account'
                    : 'Activate Account'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
