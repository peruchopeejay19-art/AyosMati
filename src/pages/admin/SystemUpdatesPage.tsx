import React, { useEffect, useState, useMemo } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { EmptyState } from '../../components/common/EmptyState';
import type { NotificationItem } from '../../types/database';

const CATEGORIES = ['All', 'Unread', 'Requests', 'Customers', 'Technicians', 'Appointments'];

export const SystemUpdatesPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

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

  const filtered = useMemo(() => {
    return items.filter((n) => {
      if (filter === 'All') return true;
      if (filter === 'Unread') return !n.is_read;
      return n.category === filter;
    });
  }, [items, filter]);

  const todayStr = new Date().toDateString();
  const todayItems = filtered.filter((n) => new Date(n.created_at).toDateString() === todayStr);
  const earlierItems = filtered.filter((n) => new Date(n.created_at).toDateString() !== todayStr);

  const renderGroup = (title: string, list: NotificationItem[]) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-muted">
          {title}
        </p>
        {list.map((item) => (
          <div
            key={item.id}
            onClick={() => !item.is_read && markOneRead(item.id)}
            className={`ayos-card p-5 cursor-pointer transition-all ${
              !item.is_read ? 'border-brand-orange bg-brand-orange-soft/35' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-brand-orange">
                  {item.category}
                </span>
                <h3 className="mt-0.5 text-sm font-bold text-brand-charcoal">{item.title}</h3>
                <p className="mt-1 text-xs text-brand-muted">{item.message}</p>
              </div>
              <span className="text-[11px] text-brand-muted whitespace-nowrap">
                {new Date(item.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">NOTIFICATIONS</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            SYSTEM UPDATES
          </h1>
        </div>
        {items.some((i) => !i.is_read) && (
          <button onClick={markAllRead} className="ayos-btn-outline text-xs py-2 self-start">
            <CheckCheck className="h-4 w-4 text-brand-orange" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              filter === c
                ? 'bg-brand-charcoal text-white'
                : 'bg-white border border-brand-border text-brand-muted hover:text-brand-charcoal'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-52 animate-pulse rounded-2xl bg-white border border-brand-border" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="All caught up!"
          description="System alerts, new repair requests, and technician signups will appear here."
          icon={<Bell className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-6">
          {renderGroup('TODAY', todayItems)}
          {renderGroup('EARLIER', earlierItems)}
        </div>
      )}
    </div>
  );
};
