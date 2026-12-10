import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  accent?: 'orange' | 'dark' | 'green' | 'red';
  icon?: React.ReactNode;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  subtitle,
  accent = 'orange',
  icon,
}) => {
  const barColor =
    accent === 'dark'
      ? 'bg-brand-charcoal'
      : accent === 'green'
      ? 'bg-emerald-500'
      : accent === 'red'
      ? 'bg-red-500'
      : 'bg-brand-orange';

  return (
    <div className="ayos-card group relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-elevated">
      <div className={`h-1 w-10 rounded-full ${barColor} mb-4 transition-all duration-300 group-hover:w-16`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-muted">
            {label}
          </p>
          <p className="mt-1.5 font-display-heading text-3xl text-brand-charcoal">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-brand-muted">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-canvas text-brand-charcoal transition-transform duration-300 group-hover:scale-110 group-hover:bg-brand-orange-soft group-hover:text-brand-orange">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
