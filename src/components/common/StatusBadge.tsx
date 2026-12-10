import React from 'react';

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'priority';
}

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Approved: 'bg-neutral-100 text-neutral-800 border-neutral-200',
  Assigned: 'bg-blue-50 text-blue-700 border-blue-200',
  Accepted: 'bg-sky-50 text-sky-700 border-sky-200',
  'In Progress': 'bg-brand-charcoal text-white border-brand-charcoal',
  'On Hold': 'bg-orange-50 text-orange-800 border-orange-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rescheduled: 'bg-amber-50 text-amber-800 border-amber-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  deactivated: 'bg-red-50 text-red-700 border-red-200',
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Unavailable: 'bg-neutral-100 text-neutral-600 border-neutral-200',
};

const PRIORITY_STYLES: Record<string, string> = {
  Urgent: 'bg-red-600 text-white border-red-600',
  High: 'bg-brand-charcoal text-white border-brand-charcoal',
  Medium: 'bg-brand-orange-soft text-amber-900 border-amber-200',
  Low: 'bg-neutral-100 text-neutral-700 border-neutral-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  variant = 'default',
}) => {
  const map = variant === 'priority' ? PRIORITY_STYLES : STATUS_STYLES;
  const style = map[status] || 'bg-neutral-100 text-neutral-700 border-neutral-200';

  const label =
    status === 'active'
      ? 'Active'
      : status === 'pending'
      ? 'Pending'
      : status === 'deactivated'
      ? 'Deactivated'
      : status;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${style}`}
    >
      {label}
    </span>
  );
};
