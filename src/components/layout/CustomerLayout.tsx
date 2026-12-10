import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Search,
  Bell,
  User,
  LogOut,
  Plus,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/requests', label: 'My Requests', icon: ClipboardList },
  { to: '/customer/track', label: 'Track Repair', icon: Search },
  { to: '/customer/profile', label: 'Profile', icon: User },
];

export const CustomerLayout: React.FC = () => {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;

    const loadUnread = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('recipient_id', user.id)
        .eq('is_read', false);
      setUnreadCount(count || 0);
    };

    loadUnread();

    const channel = supabase
      .channel(`customer-notif-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` },
        () => loadUnread()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const initials = (profile?.full_name || 'CU')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-canvas">
      {/* Top Bar matching PDF2 Customer Interface */}
      <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center gap-8">
            <BrandLogo to="/customer/dashboard" />

            <nav className="hidden md:flex items-center gap-1">
              {CUSTOMER_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-brand-charcoal text-white'
                          : 'text-brand-muted hover:bg-brand-canvas hover:text-brand-charcoal'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link to="/request-repair" className="hidden sm:inline-flex ayos-btn-primary text-xs py-2 px-4">
              <Plus className="h-3.5 w-3.5" />
              New Request
            </Link>

            <Link
              to="/customer/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-brand-canvas text-brand-charcoal hover:border-brand-orange transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-brand-border">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-orange text-xs font-extrabold text-white">
                {initials}
              </div>
              <div className="hidden lg:block leading-tight">
                <p className="text-xs font-bold text-brand-charcoal">{profile?.full_name}</p>
                <p className="text-[11px] text-brand-muted">Customer</p>
              </div>
              <button
                onClick={handleLogout}
                className="ml-1 flex h-8 w-8 items-center justify-center rounded-full text-brand-muted hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="md:hidden rounded-xl border border-brand-border p-2 text-brand-charcoal"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-brand-border bg-white px-4 py-3 space-y-1.5">
            {CUSTOMER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-brand-orange-soft text-brand-orange' : 'text-brand-charcoal'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/request-repair"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl bg-brand-orange px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              + Request a Repair
            </Link>
            <button
              onClick={handleLogout}
              className="w-full rounded-xl border border-brand-border px-4 py-2.5 text-sm font-semibold text-red-600"
            >
              Log Out
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
};
