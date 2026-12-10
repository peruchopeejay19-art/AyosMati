import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Wrench } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { AuthSplitLayout } from './AuthSplitLayout';
import { useToast } from '../../components/common/Toast';
import { useAuth } from '../../context/AuthContext';
import { logSystemActivity } from '../../services/adminService';

export const TechnicianSignInPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, profile, syncSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user && profile) {
      if (profile.role === 'technician') {
        navigate('/technician/dashboard', { replace: true });
      } else if (profile.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    }
  }, [user, profile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured. Add your keys in .env first.');
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user || !data.session) {
      setErrorMsg(error?.message || 'Invalid credentials.');
      setSubmitting(false);
      return;
    }

    const { profile: loadedProfile, errorMessage } = await syncSession(data.session);
    setSubmitting(false);

    if (!loadedProfile) {
      setErrorMsg(
        errorMessage || 'Signed in, but no profile row exists in public.profiles for this user.'
      );
      return;
    }

    await logSystemActivity({
      action: 'USER_LOGIN',
      entityType: 'auth',
      entityId: loadedProfile.email,
      description: `${loadedProfile.full_name} (${loadedProfile.role}) signed in via Technician Portal.`,
      severity: 'info',
    });

    if (loadedProfile.role === 'technician') {
      showToast('Welcome to the Technician Portal!', 'success');
      navigate('/technician/dashboard', { replace: true });
    } else if (loadedProfile.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      navigate('/customer/dashboard', { replace: true });
    }
  };

  return (
    <AuthSplitLayout
      portalBadge="TECHNICIAN PORTAL"
      eyebrow="TECHNICIAN WORKSPACE"
      headline="MANAGE EVERY ASSIGNED REPAIR."
      subcopy="Accept incoming repair jobs, update diagnostic progress in real time, and manage your weekly workshop schedule."
    >
      <div className="mb-6">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-brand-orange-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
          <Wrench className="h-3 w-3" />
          Technician Portal
        </div>
        <h2 className="font-display-heading text-2xl uppercase text-brand-charcoal">
          Technician Sign In
        </h2>
        <p className="mt-1 text-sm text-brand-muted">
          Sign in with your verified technician credentials.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Technician Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tech@ayosmati.ph"
            className="ayos-input"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-orange hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="ayos-input"
          />
        </div>

        <button type="submit" disabled={submitting} className="ayos-btn-dark w-full mt-2">
          {submitting ? 'Signing in...' : 'Access Technician Portal'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-6 border-t border-brand-border pt-5 text-center text-sm text-brand-muted">
        New technician?{' '}
        <Link
          to="/technician/register"
          className="font-semibold text-brand-charcoal hover:text-brand-orange"
        >
          Apply to Join AYOSMATI
        </Link>
      </div>
    </AuthSplitLayout>
  );
};
