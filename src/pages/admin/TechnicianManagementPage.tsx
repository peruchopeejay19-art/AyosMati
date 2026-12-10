import React, { useEffect, useState, useMemo } from 'react';
import { Wrench, CheckCircle2, Clock, UserX, Search } from 'lucide-react';
import {
  fetchAllTechnicians,
  fetchAllTickets,
  updateUserAccountStatus,
} from '../../services/adminService';
import { supabase } from '../../lib/supabase';
import { KpiCard } from '../../components/common/KpiCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../components/common/Toast';
import type { RepairTicket, TechnicianWithProfile } from '../../types/database';

export const TechnicianManagementPage: React.FC = () => {
  const { showToast } = useToast();
  const [technicians, setTechnicians] = useState<TechnicianWithProfile[]>([]);
  const [tickets, setTickets] = useState<RepairTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [availFilter, setAvailFilter] = useState('All');

  const load = async () => {
    setLoading(true);
    try {
      const [techData, ticketData] = await Promise.all([
        fetchAllTechnicians(),
        fetchAllTickets(),
      ]);
      setTechnicians(techData);
      setTickets(ticketData);
    } catch {
      setTechnicians([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeCount = technicians.filter((t) => t.account_status === 'active').length;
  const availableCount = technicians.filter(
    (t) => t.account_status === 'active' && t.technician_profiles?.is_available
  ).length;
  const unavailableCount = technicians.length - availableCount;

  const filtered = useMemo(() => {
    return technicians.filter((t) => {
      const isAvail = Boolean(t.technician_profiles?.is_available);
      const matchAvail =
        availFilter === 'All' ||
        (availFilter === 'Available' ? isAvail : !isAvail);
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.full_name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        (t.technician_profiles?.specialization || '').toLowerCase().includes(q);
      return matchAvail && matchSearch;
    });
  }, [technicians, availFilter, search]);

  const specializationStats = useMemo(() => {
    const counts: Record<string, number> = {};
    technicians.forEach((t) => {
      const spec = t.technician_profiles?.specialization || 'General Electronics';
      counts[spec] = (counts[spec] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [technicians]);

  const handleStatusAction = async (
    tech: TechnicianWithProfile,
    nextStatus: 'active' | 'deactivated'
  ) => {
    try {
      await updateUserAccountStatus(tech.id, nextStatus);
      if (nextStatus === 'active') {
        await supabase
          .from('technician_profiles')
          .update({ is_available: true })
          .eq('technician_id', tech.id);
      }
      showToast(
        `${tech.full_name} is now ${nextStatus === 'active' ? 'Active' : 'Deactivated'}.`,
        'success'
      );
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  };

  const countActiveJobs = (techId: string) =>
    tickets.filter(
      (t) =>
        !['Completed', 'Cancelled', 'Rejected'].includes(t.status) &&
        t.technician_assignments?.some(
          (a) => a.technician_id === techId && a.assignment_status !== 'Declined'
        )
    ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">WORKFORCE</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            TECHNICIAN MANAGEMENT
          </h1>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Technicians"
          value={technicians.length}
          icon={<Wrench className="h-5 w-5" />}
        />
        <KpiCard
          label="Active Accounts"
          value={activeCount}
          accent="dark"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <KpiCard
          label="Available Now"
          value={availableCount}
          accent="green"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          label="Unavailable / Pending"
          value={unavailableCount}
          accent="orange"
          icon={<UserX className="h-5 w-5" />}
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
            placeholder="Search technician or specialization..."
            className="ayos-input pl-10"
          />
        </div>
        <select
          value={availFilter}
          onChange={(e) => setAvailFilter(e.target.value)}
          className="ayos-input sm:w-44"
        >
          <option value="All">All Availability</option>
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
      </div>

      {/* Technician Directory Table */}
      <div className="ayos-card overflow-hidden">
        {loading ? (
          <div className="h-52 animate-pulse bg-brand-canvas" />
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No technicians found"
              description="Technicians who register via the Technician Portal will appear here for approval."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Technician</th>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Specialization</th>
                  <th className="px-5 py-3.5">Active Jobs</th>
                  <th className="px-5 py-3.5">Availability</th>
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {filtered.map((tech) => (
                  <tr key={tech.id} className="hover:bg-brand-canvas/50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-brand-charcoal">{tech.full_name}</p>
                      <p className="text-xs text-brand-muted">{tech.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-brand-charcoal whitespace-nowrap">
                      {tech.technician_profiles?.employee_code || '—'}
                    </td>
                    <td className="px-5 py-4 text-xs text-brand-muted">
                      {tech.technician_profiles?.specialization || 'General Electronics'}
                    </td>
                    <td className="px-5 py-4 font-bold text-brand-charcoal">
                      {countActiveJobs(tech.id)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge
                        status={tech.technician_profiles?.is_available ? 'Available' : 'Unavailable'}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={tech.account_status} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {tech.account_status !== 'active' ? (
                        <button
                          onClick={() => handleStatusAction(tech, 'active')}
                          className="ayos-btn-primary text-xs py-1.5 px-3.5"
                        >
                          Approve / Activate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusAction(tech, 'deactivated')}
                          className="ayos-btn-outline text-xs py-1.5 px-3.5 text-red-600 border-red-200 hover:bg-red-50"
                        >
                          Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom 2-Col: Specializations + Assigned Repairs Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ayos-card p-6">
          <p className="eyebrow-label">BREAKDOWN</p>
          <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal mb-5">
            Technicians by Specialization
          </h2>
          {specializationStats.length === 0 ? (
            <p className="text-sm text-brand-muted">No technician data available yet.</p>
          ) : (
            <div className="space-y-3.5">
              {specializationStats.map(([spec, count]) => {
                const pct = Math.round((count / Math.max(technicians.length, 1)) * 100);
                return (
                  <div key={spec}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-brand-charcoal">{spec}</span>
                      <span className="text-brand-muted">{count}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-brand-canvas overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-orange"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="ayos-card p-6">
          <p className="eyebrow-label">WORKLOAD</p>
          <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal mb-5">
            Assigned Repairs Monitor
          </h2>
          <div className="space-y-3">
            {technicians.slice(0, 6).map((tech) => (
              <div
                key={tech.id}
                className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-canvas/50 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-brand-charcoal">{tech.full_name}</p>
                  <p className="text-brand-muted">{tech.technician_profiles?.specialization}</p>
                </div>
                <span className="rounded-full bg-brand-charcoal px-3 py-1 font-bold text-white">
                  {countActiveJobs(tech.id)} active
                </span>
              </div>
            ))}
            {technicians.length === 0 && (
              <p className="text-sm text-brand-muted">No technicians registered yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
