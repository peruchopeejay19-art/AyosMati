import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { AuthSplitLayout } from './AuthSplitLayout';
import { useToast } from '../../components/common/Toast';

const SPECIALIZATIONS = [
  'Smartphones & Mobile',
  'Laptops & MacBooks',
  'Desktop Computers',
  'Tablets & iPads',
  'Printers & Peripherals',
  'Micro-Soldering & Board Level',
  'General Electronics',
];

export const TechnicianRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [specialization, setSpecialization] = useState(SPECIALIZATIONS[0]);
  const [yearsExperience, setYearsExperience] = useState('2');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured. Please set up your .env file first.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone_number: phoneNumber.trim(),
          role: 'technician',
          specialization,
          years_experience: Number(yearsExperience) || 0,
        },
      },
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    showToast('Technician application submitted! Awaiting admin approval.', 'success');
    navigate('/technician/login');
  };

  return (
    <AuthSplitLayout
      portalBadge="TECHNICIAN PORTAL"
      eyebrow="TECHNICIAN APPLICATION"
      headline="JOIN THE AYOSMATI TEAM."
      subcopy="Register your technician profile with your device specialization and experience. Accounts are activated after admin verification."
    >
      <div className="mb-5">
        <p className="eyebrow-label">CREATE TECHNICIAN ACCOUNT</p>
        <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
          Technician Registration
        </h2>
      </div>

      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-brand-orange-soft/70 p-3.5 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-brand-orange" />
        <span>
          New technician accounts require <strong>Administrator approval</strong> before you can
          accept repair jobs.
        </span>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Engr. Marco Villanueva"
            className="ayos-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="marco@ayosmati.ph"
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+63 917 000 0000"
              className="ayos-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Specialization
            </label>
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="ayos-input"
            >
              {SPECIALIZATIONS.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Years Exp.
            </label>
            <input
              type="number"
              min={0}
              max={50}
              required
              value={yearsExperience}
              onChange={(e) => setYearsExperience(e.target.value)}
              className="ayos-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Password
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

        <button type="submit" disabled={submitting} className="ayos-btn-primary w-full mt-2">
          {submitting ? 'Submitting application...' : 'Submit Technician Application'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 border-t border-brand-border pt-4 text-center text-sm text-brand-muted">
        Already registered?{' '}
        <Link
          to="/technician/login"
          className="font-semibold text-brand-charcoal hover:text-brand-orange"
        >
          Technician Sign In
        </Link>
      </div>
    </AuthSplitLayout>
  );
};
