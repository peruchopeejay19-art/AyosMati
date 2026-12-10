import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Clock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/database';
import { BrandLogo } from '../components/common/BrandLogo';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  children,
}) => {
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-canvas">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-border border-t-brand-orange" />
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-muted">
            Loading AYOSMATI...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    const loginPath = location.pathname.startsWith('/technician')
      ? '/technician/login'
      : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (profile.account_status === 'pending') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-canvas p-6">
        <div className="ayos-card max-w-md w-full p-8 text-center">
          <div className="mb-6 flex justify-center">
            <BrandLogo />
          </div>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange-soft text-brand-orange">
            <Clock className="h-7 w-7" />
          </div>
          <h1 className="font-display-heading text-xl uppercase text-brand-charcoal">
            Account Pending Approval
          </h1>
          <p className="mt-2 text-sm text-brand-muted leading-relaxed">
            Your technician account ({profile.email}) is currently awaiting administrator review.
            Once approved, you will be able to access the AYOSMATI Technician Portal.
          </p>
          <button onClick={() => signOut()} className="ayos-btn-dark mt-6 w-full">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (profile.account_status === 'deactivated') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-canvas p-6">
        <div className="ayos-card max-w-md w-full p-8 text-center">
          <div className="mb-6 flex justify-center">
            <BrandLogo />
          </div>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="font-display-heading text-xl uppercase text-brand-charcoal">
            Account Deactivated
          </h1>
          <p className="mt-2 text-sm text-brand-muted leading-relaxed">
            This account has been deactivated by an administrator. Please contact AYOSMATI support
            for assistance.
          </p>
          <button onClick={() => signOut()} className="ayos-btn-dark mt-6 w-full">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(profile.role)) {
    const redirectMap: Record<UserRole, string> = {
      admin: '/admin/dashboard',
      technician: '/technician/dashboard',
      customer: '/customer/dashboard',
    };
    return <Navigate to={redirectMap[profile.role]} replace />;
  }

  return <>{children}</>;
};
