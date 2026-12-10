import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AuthSplitLayout } from './AuthSplitLayout';
import { useToast } from '../../components/common/Toast';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    showToast('Password updated successfully!', 'success');
    navigate('/login');
  };

  return (
    <AuthSplitLayout
      eyebrow="SECURITY UPDATE"
      headline="SET YOUR NEW PASSWORD."
      subcopy="Choose a strong password to protect your AYOSMATI account."
    >
      <div className="mb-6">
        <p className="eyebrow-label">NEW PASSWORD</p>
        <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
          Reset Password
        </h2>
      </div>

      {errorMsg && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
            New Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 characters"
            className="ayos-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat new password"
            className="ayos-input"
          />
        </div>
        <button type="submit" disabled={submitting} className="ayos-btn-primary w-full">
          {submitting ? 'Updating...' : 'Update Password'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthSplitLayout>
  );
};
