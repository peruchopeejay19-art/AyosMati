import React, { useEffect, useState, useMemo } from 'react';
import {
  Activity,
  Search,
  Download,
  RefreshCw,
  ShieldAlert,
  Clock,
  UserCheck,
} from 'lucide-react';
import { exportRowsToCsv, fetchSystemActivityLogs } from '../../services/adminService';
import { KpiCard } from '../../components/common/KpiCard';
import { EmptyState } from '../../components/common/EmptyState';
import type { SystemActivityLog } from '../../types/database';

const ENTITY_FILTERS = ['All', 'ticket', 'user', 'service', 'appointment', 'settings', 'auth'];
const SEVERITY_FILTERS = ['All', 'info', 'success', 'warning', 'critical'];

const SEVERITY_BADGE: Record<string, string> = {
  info: 'bg-blue-50 text-blue-700 border-blue-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  critical: 'bg-red-50 text-red-700 border-red-200',
};

export const ActivityLogPage: React.FC = () => {
  const [logs, setLogs] = useState<SystemActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchSystemActivityLogs();
      setLogs(data);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const todayStr = new Date().toDateString();
  const todayCount = logs.filter((l) => new Date(l.created_at).toDateString() === todayStr).length;
  const adminActions = logs.filter((l) => l.actor_role === 'admin').length;
  const warningCount = logs.filter((l) => ['warning', 'critical'].includes(l.severity)).length;

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      const matchEntity = entityFilter === 'All' || l.entity_type === entityFilter;
      const matchSeverity = severityFilter === 'All' || l.severity === severityFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        (l.actor_name || '').toLowerCase().includes(q) ||
        (l.entity_id || '').toLowerCase().includes(q);
      return matchEntity && matchSeverity && matchSearch;
    });
  }, [logs, entityFilter, severityFilter, search]);

  const handleExport = () => {
    exportRowsToCsv(
      'ayosmati-system-activity-log.csv',
      filtered.map((l) => ({
        timestamp: l.created_at,
        actor: l.actor_name || 'System',
        role: l.actor_role || 'system',
        action: l.action,
        entity_type: l.entity_type,
        entity_id: l.entity_id || '',
        severity: l.severity,
        description: l.description,
      }))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">AUDIT TRAIL</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            SYSTEM ACTIVITY LOG
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Chronological record of administrative actions, ticket changes, and system events.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button onClick={load} className="ayos-btn-outline text-xs py-2">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button onClick={handleExport} className="ayos-btn-dark text-xs py-2">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Events"
          value={logs.length}
          icon={<Activity className="h-5 w-5" />}
        />
        <KpiCard
          label="Today's Activity"
          value={todayCount}
          accent="orange"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          label="Admin Actions"
          value={adminActions}
          accent="dark"
          icon={<UserCheck className="h-5 w-5" />}
        />
        <KpiCard
          label="Warnings / Alerts"
          value={warningCount}
          accent="red"
          icon={<ShieldAlert className="h-5 w-5" />}
        />
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, action, description..."
              className="ayos-input pl-10"
            />
          </div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="ayos-input sm:w-44"
          >
            {SEVERITY_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Severities' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {ENTITY_FILTERS.map((ent) => (
            <button
              key={ent}
              onClick={() => setEntityFilter(ent)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all ${
                entityFilter === ent
                  ? 'bg-brand-charcoal text-white'
                  : 'bg-white border border-brand-border text-brand-muted hover:text-brand-charcoal'
              }`}
            >
              {ent === 'All' ? 'All Entities' : ent}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Table */}
      <div className="ayos-card overflow-hidden">
        {loading ? (
          <div className="h-64 animate-pulse bg-brand-canvas" />
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No activity logs recorded yet"
              description="System events, ticket updates, and admin actions will appear here automatically."
              icon={<Activity className="h-5 w-5" />}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Description</th>
                  <th className="px-5 py-3.5 text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-brand-canvas/50 transition-colors">
                    <td className="px-5 py-3.5 text-xs text-brand-muted whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="text-xs font-bold text-brand-charcoal">
                        {log.actor_name || 'System'}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-orange">
                        {log.actor_role || 'system'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <code className="rounded-lg bg-brand-canvas border border-brand-border px-2 py-0.5 text-[11px] font-semibold text-brand-charcoal">
                        {log.action}
                      </code>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-flex rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand-charcoal">
                        {log.entity_type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-brand-muted max-w-md">
                      {log.description}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          SEVERITY_BADGE[log.severity] || SEVERITY_BADGE.info
                        }`}
                      >
                        {log.severity}
                      </span>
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
