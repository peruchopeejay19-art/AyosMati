import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, AlertTriangle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { AuthSplitLayout } from './AuthSplitLayout';
import { useToast } from '../../components/common/Toast';
import { useAuth } from '../../context/AuthContext';
import { logSystemActivity } from '../../services/adminService';

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, profile, syncSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user && profile) {
      if (profile.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (profile.role === 'technician') {
        navigate('/technician/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    }
  }, [user, profile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user || !data.session) {
      setErrorMsg(error?.message || 'Invalid email or password.');
      setSubmitting(false);
      return;
    }

    const { profile: loadedProfile, errorMessage } = await syncSession(data.session);
    setSubmitting(false);

    if (!loadedProfile) {
      setErrorMsg(
        errorMessage ||
          'Signed in, but no profile row exists in public.profiles for this user.'
      );
      return;
    }

    await logSystemActivity({
      action: 'USER_LOGIN',
      entityType: 'auth',
      entityId: loadedProfile.email,
      description: `${loadedProfile.full_name} (${loadedProfile.role}) signed in.`,
      severity: 'info',
    });

    showToast('Welcome back to AYOSMATI!', 'success');

    if (loadedProfile.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (loadedProfile.role === 'technician') {
      navigate('/technician/dashboard', { replace: true });
    } else {
      navigate('/customer/dashboard', { replace: true });
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="CUSTOMER & ADMIN ACCESS"
      headline="TRACK EVERY REPAIR IN ONE PLACE."
      subcopy="Sign in to submit repair requests, view real-time diagnostic updates, and manage your devices."
    >
      <div className="mb-6">
        <p className="eyebrow-label">SIGN IN</p>
        <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
          Welcome Back
        </h2>
        <p className="mt-1 text-sm text-brand-muted">
          Enter your credentials to access your account.
        </p>
      </div>

      {!isSupabaseConfigured && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-brand-orange" />
          <span>
            Connect your Supabase project in <code className="font-semibold">.env</code> to enable live authentication.
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="ayos-input"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-brand-orange hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="ayos-input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-charcoal"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="ayos-btn-primary w-full mt-2">
          {submitting ? 'Signing in...' : 'Sign In'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-6 border-t border-brand-border pt-5 text-center text-sm text-brand-muted">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-brand-charcoal hover:text-brand-orange">
          Create Account
        </Link>
      </div>
    </AuthSplitLayout>
  );
};
