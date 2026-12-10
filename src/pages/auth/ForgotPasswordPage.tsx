import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AuthSplitLayout } from './AuthSplitLayout';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="ACCOUNT RECOVERY"
      headline="RECOVER YOUR ACCOUNT ACCESS."
      subcopy="We will send a secure password reset link to your registered email address."
    >
      {sent ? (
        <div className="text-center py-4">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="font-display-heading text-xl uppercase text-brand-charcoal">
            Reset Link Sent
          </h2>
          <p className="mt-2 text-sm text-brand-muted">
            Check <span className="font-semibold text-brand-charcoal">{email}</span> for your
            password reset link.
          </p>
          <Link to="/login" className="ayos-btn-dark mt-6 w-full">
            Return to Sign In
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <p className="eyebrow-label">PASSWORD RESET</p>
            <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
              Forgot Password
            </h2>
            <p className="mt-1 text-sm text-brand-muted">
              Enter your email address and we&apos;ll send you reset instructions.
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

            <button type="submit" disabled={submitting} className="ayos-btn-primary w-full">
              {submitting ? 'Sending...' : 'Send Reset Link'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-brand-border pt-5 text-center text-sm text-brand-muted">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-brand-charcoal hover:text-brand-orange">
              Sign In
            </Link>
          </div>
        </>
      )}
    </AuthSplitLayout>
  );
};
