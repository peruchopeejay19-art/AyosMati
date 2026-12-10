import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-canvas/60 px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-brand-border text-brand-muted shadow-sm">
        {icon || <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="font-display-heading text-base text-brand-charcoal">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-brand-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
