import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  Wrench,
  CheckCircle2,
  Calendar,
  UserCog,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const TECH_NAV = [
  { to: '/technician/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/technician/incoming', label: 'Incoming Requests', icon: Inbox },
  { to: '/technician/repairs', label: 'My Repairs', icon: Wrench },
  { to: '/technician/completed', label: 'Completed Records', icon: CheckCircle2 },
  { to: '/technician/schedule', label: 'Schedule', icon: Calendar },
  { to: '/technician/account', label: 'Account', icon: UserCog },
];

export const TechnicianLayout: React.FC = () => {
  const { profile, techProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = (profile?.full_name || 'TC')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate('/technician/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-brand-charcoal text-white p-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6 border-b border-white/10">
          <BrandLogo dark subtitle="TECHNICIAN" to="/technician/dashboard" />
          <button
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-neutral-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-6 mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
          WORKSPACE
        </p>

        <nav className="space-y-1">
          {TECH_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-orange text-white font-semibold'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card + Log Out */}
      <div className="border-t border-white/10 pt-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange text-xs font-extrabold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{profile?.full_name}</p>
            <p className="truncate text-[11px] text-neutral-400">
              {techProfile?.employee_code || 'Technician'}
            </p>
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-brand-border bg-white px-4 py-3">
          <BrandLogo subtitle="TECHNICIAN" to="/technician/dashboard" size="sm" />
          <button
            onClick={() => setDrawerOpen(true)}
            className="rounded-xl border border-brand-border p-2 text-brand-charcoal"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
