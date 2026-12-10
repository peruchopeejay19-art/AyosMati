import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { EmptyState } from '../../components/common/EmptyState';
import type { NotificationItem } from '../../types/database';

export const CustomerNotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_id', user.id)
      .order('created_at', { ascending: false });
    setItems((data as NotificationItem[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', user.id)
      .eq('is_read', false);
    load();
  };

  const markOneRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">UPDATES</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            NOTIFICATIONS
          </h1>
        </div>
        {items.some((i) => !i.is_read) && (
          <button onClick={markAllRead} className="ayos-btn-outline text-xs py-2">
            <CheckCheck className="h-4 w-4 text-brand-orange" />
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Status updates and technician remarks on your repair tickets will appear here."
          icon={<Bell className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => !item.is_read && markOneRead(item.id)}
              className={`ayos-card p-5 cursor-pointer transition-all ${
                !item.is_read ? 'border-brand-orange bg-brand-orange-soft/30' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brand-orange">
                    {item.category}
                  </span>
                  <h3 className="mt-0.5 font-bold text-sm text-brand-charcoal">{item.title}</h3>
                  <p className="mt-1 text-xs text-brand-muted">{item.message}</p>
                </div>
                <span className="text-[11px] text-brand-muted whitespace-nowrap">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
