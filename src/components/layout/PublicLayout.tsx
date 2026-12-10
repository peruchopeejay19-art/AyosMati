import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Mail, Phone, MapPin } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC = () => {
  const { user, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    profile?.role === 'admin'
      ? '/admin/dashboard'
      : profile?.role === 'technician'
      ? '/technician/dashboard'
      : '/customer/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-brand-canvas">
      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-brand-border/80 bg-brand-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-4">
          <BrandLogo />

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-charcoal font-semibold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-brand-orange'
                      : 'text-brand-muted hover:text-brand-charcoal'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/track"
              className="text-xs font-semibold uppercase tracking-wider text-brand-muted hover:text-brand-charcoal px-2"
            >
              Track Repair
            </Link>
            {user && profile ? (
              <Link to={dashboardPath} className="ayos-btn-outline text-xs py-2 px-4">
                Dashboard
              </Link>
            ) : (
              <Link to="/login" className="ayos-btn-outline text-xs py-2 px-4">
                Sign In
              </Link>
            )}
            <Link to="/request-repair" className="ayos-btn-primary text-xs py-2 px-4">
              Request a Repair
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden rounded-xl border border-brand-border bg-white p-2 text-brand-charcoal"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-brand-border bg-white px-4 py-4 space-y-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-brand-orange-soft text-brand-orange font-semibold'
                      : 'text-brand-charcoal hover:bg-brand-canvas'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/track"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-2.5 text-sm font-medium text-brand-charcoal hover:bg-brand-canvas"
            >
              Track Repair
            </Link>
            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-brand-border">
              <Link
                to={user && profile ? dashboardPath : '/login'}
                onClick={() => setMobileOpen(false)}
                className="ayos-btn-outline text-xs py-2.5"
              >
                {user && profile ? 'Dashboard' : 'Sign In'}
              </Link>
              <Link
                to="/request-repair"
                onClick={() => setMobileOpen(false)}
                className="ayos-btn-primary text-xs py-2.5"
              >
                Request a Repair
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1 animate-fade-in">
        <Outlet />
      </main>

      {/* Dark Charcoal Footer */}
      <footer className="bg-brand-charcoal text-neutral-300 mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <BrandLogo dark size="lg" />
              <p className="mt-4 text-sm text-neutral-400 leading-relaxed">
                Fast, transparent, and reliable device repair management for smartphones,
                laptops, desktops, tablets, and printers.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500 mb-4">
                Quick Links
              </p>
              <ul className="space-y-2.5 text-sm">
                {NAV_LINKS.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="hover:text-brand-orange transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/track" className="hover:text-brand-orange transition-colors">
                    Track Your Repair
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500 mb-4">
                Contact
              </p>
              <ul className="space-y-3 text-sm text-neutral-400">
                <li className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                  <span>support@ayosmati.ph</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                  <span>+63 912 345 6789</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-brand-orange shrink-0 mt-0.5" />
                  <span>123 Rizal Street, Mati City, Davao Oriental</span>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500 mb-4">
                Portals
              </p>
              <div className="flex flex-col gap-2.5 text-sm">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 hover:border-brand-orange hover:text-white transition-colors"
                >
                  <span>Customer &amp; Admin Login</span>
                  <ArrowUpRight className="h-4 w-4 text-brand-orange" />
                </Link>
                <Link
                  to="/technician/login"
                  className="inline-flex items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 hover:border-brand-orange hover:text-white transition-colors"
                >
                  <span>Technician Portal</span>
                  <ArrowUpRight className="h-4 w-4 text-brand-orange" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
            <p>&copy; {new Date().getFullYear()} AYOSMATI. All rights reserved.</p>
            <p>Device Repair Request &amp; Management System</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
