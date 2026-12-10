import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Wrench,
  Layers,
  Calendar,
  BarChart3,
  Bell,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

const MAIN_MENU = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/requests', label: 'Request Management', icon: ClipboardList, badgeKey: 'pending' },
  { to: '/admin/customers', label: 'Customer Management', icon: Users },
  { to: '/admin/technicians', label: 'Technician Management', icon: Wrench },
  { to: '/admin/services', label: 'Service Management', icon: Layers },
  { to: '/admin/schedules', label: 'Schedule Management', icon: Calendar },
];

const ANALYTICS_MENU = [
  { to: '/admin/insights', label: 'Business Insights', icon: BarChart3 },
];

const SYSTEM_MENU = [
  { to: '/admin/updates', label: 'System Updates', icon: Bell, badgeKey: 'unread' },
  { to: '/admin/activity-log', label: 'Activity Log', icon: Activity },
  { to: '/admin/settings', label: 'System Configuration', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;

    const loadBadges = async () => {
      const [{ count: pCount }, { count: uCount }] = await Promise.all([
        supabase
          .from('repair_tickets')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'Pending'),
        supabase
          .from('notifications')
          .select('id', { count: 'exact', head: true })
          .eq('recipient_id', user.id)
          .eq('is_read', false),
      ]);
      setPendingCount(pCount || 0);
      setUnreadCount(uCount || 0);
    };

    loadBadges();
  }, [user, location.pathname]);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const pageTitle =
    [...MAIN_MENU, ...ANALYTICS_MENU, ...SYSTEM_MENU].find((m) =>
      location.pathname.startsWith(m.to)
    )?.label || 'Dashboard';

  const renderGroup = (
    heading: string,
    items: Array<{ to: string; label: string; icon: React.ElementType; badgeKey?: string }>
  ) => (
    <div className="mt-5">
      <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
        {heading}
      </p>
      <nav className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const badge =
            item.badgeKey === 'pending'
              ? pendingCount
              : item.badgeKey === 'unread'
              ? unreadCount
              : 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-orange text-white font-semibold'
                    : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-brand-charcoal text-white p-4 overflow-y-auto">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 border-b border-white/10">
          <BrandLogo dark subtitle="ADMINISTRATOR" to="/admin/dashboard" />
          <button
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-neutral-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {renderGroup('MAIN MENU', MAIN_MENU)}
        {renderGroup('ANALYTICS', ANALYTICS_MENU)}
        {renderGroup('SYSTEM', SYSTEM_MENU)}
      </div>

      {/* Bottom Admin Card */}
      <div className="mt-6 border-t border-white/10 pt-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange text-xs font-extrabold text-white">
            AD
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {profile?.full_name || 'Administrator'}
            </p>
            <p className="truncate text-[11px] text-neutral-400">Super Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-neutral-200 hover:border-brand-orange hover:text-white transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-brand-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-elevated">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-brand-border bg-white/95 backdrop-blur-md px-5 sm:px-8 py-3.5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden rounded-xl border border-brand-border p-2 text-brand-charcoal"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-muted">
              AYOSMATI <span className="mx-1.5 text-brand-orange">/</span>{' '}
              <span className="text-brand-charcoal">{pageTitle}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/updates"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-brand-canvas text-brand-charcoal hover:border-brand-orange transition-colors"
              aria-label="System Updates"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-charcoal text-xs font-extrabold text-white">
              AD
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
