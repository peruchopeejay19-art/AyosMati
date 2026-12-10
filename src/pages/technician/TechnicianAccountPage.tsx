import React, { useEffect, useState } from 'react';
import { Save, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';

export const TechnicianAccountPage: React.FC = () => {
  const { user, profile, techProfile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [yearsExperience, setYearsExperience] = useState('0');
  const [saving, setSaving] = useState(false);

  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone_number || '');
    }
    if (techProfile) {
      setSpecialization(techProfile.specialization || '');
      setYearsExperience(String(techProfile.years_experience ?? 0));
    }
  }, [profile, techProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const { error: pErr } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), phone_number: phone.trim() || null })
      .eq('id', user.id);

    const { error: tpErr } = await supabase
      .from('technician_profiles')
      .update({
        specialization: specialization.trim(),
        years_experience: Number(yearsExperience) || 0,
      })
      .eq('technician_id', user.id);

    setSaving(false);
    if (pErr || tpErr) {
      showToast(pErr?.message || tpErr?.message || 'Update failed.', 'error');
      return;
    }

    await refreshProfile();
    showToast('Technician profile updated!', 'success');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 6 || newPwd !== confirmPwd) {
      showToast('Passwords must match and be at least 6 characters.', 'error');
      return;
    }
    setSavingPwd(true);
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    setSavingPwd(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setNewPwd('');
    setConfirmPwd('');
    showToast('Password updated!', 'success');
  };

  const initials = (profile?.full_name || 'TC')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">ACCOUNT MANAGEMENT</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          TECHNICIAN ACCOUNT
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Profile Badge Card */}
        <div className="lg:col-span-4 ayos-card p-7 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-charcoal font-display-heading text-2xl text-white">
            {initials}
          </div>
          <h2 className="mt-4 font-display-heading text-lg text-brand-charcoal">
            {profile?.full_name}
          </h2>
          <p className="text-xs text-brand-muted">{techProfile?.specialization}</p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified · Active
          </div>
          <div className="mt-6 border-t border-brand-border pt-4 text-xs text-brand-muted">
            Technician ID:{' '}
            <strong className="text-brand-charcoal">{techProfile?.employee_code || '—'}</strong>
          </div>
        </div>

        {/* Right Forms */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSave} className="ayos-card p-6 sm:p-7 space-y-4">
            <h3 className="font-display-heading text-lg uppercase text-brand-charcoal">
              Profile Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="ayos-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="ayos-input bg-brand-canvas text-brand-muted cursor-not-allowed"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="ayos-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Technician ID (Read-only)
                </label>
                <input
                  type="text"
                  disabled
                  value={techProfile?.employee_code || ''}
                  className="ayos-input bg-brand-canvas text-brand-muted cursor-not-allowed"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Specialization
                </label>
                <input
                  type="text"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="ayos-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                  className="ayos-input"
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className="ayos-btn-primary text-xs">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          <form onSubmit={handlePasswordChange} className="ayos-card p-6 sm:p-7 space-y-4">
            <h3 className="font-display-heading text-lg uppercase text-brand-charcoal">
              Password Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="ayos-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="ayos-input"
                />
              </div>
            </div>
            <button type="submit" disabled={savingPwd} className="ayos-btn-dark text-xs">
              <KeyRound className="h-4 w-4" />
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
