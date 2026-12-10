import React, { useState, useEffect } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';

export const CustomerProfilePage: React.FC = () => {
  const { profile, user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [barangay, setBarangay] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone_number || '');
      setStreet(profile.street_address || '');
      setBarangay(profile.barangay || '');
      setCity(profile.city || '');
      setProvince(profile.province || '');
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone_number: phone.trim() || null,
        street_address: street.trim() || null,
        barangay: barangay.trim() || null,
        city: city.trim() || null,
        province: province.trim() || null,
      })
      .eq('id', user.id);

    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await refreshProfile();
    showToast('Profile updated!', 'success');
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSavingPwd(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPwd(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    showToast('Password updated successfully!', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="eyebrow-label">ACCOUNT SETTINGS</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          MY PROFILE
        </h1>
      </div>

      <form onSubmit={handleSaveProfile} className="ayos-card p-6 sm:p-8 space-y-5">
        <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
          Personal &amp; Address Information
        </h2>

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
              Email (Read-Only)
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
              Phone Number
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
              Street Address
            </label>
            <input
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Barangay
            </label>
            <input
              type="text"
              value={barangay}
              onChange={(e) => setBarangay(e.target.value)}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              City / Municipality
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="ayos-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Province
            </label>
            <input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="ayos-input"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="ayos-btn-primary text-xs">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <form onSubmit={handleUpdatePassword} className="ayos-card p-6 sm:p-8 space-y-4">
        <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
          Change Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 6 characters"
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
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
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
  );
};
