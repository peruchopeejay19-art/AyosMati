import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { fetchPlatformSettings, logSystemActivity } from '../../services/adminService';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';
import type { PlatformSettings } from '../../types/database';

export const SystemConfigurationPage: React.FC = () => {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPlatformSettings()
      .then((data) => {
        if (data) setSettings(data);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const { error } = await supabase
      .from('platform_settings')
      .update({
        business_name: settings.business_name,
        tagline: settings.tagline,
        support_email: settings.support_email,
        phone_number: settings.phone_number,
        business_address: settings.business_address,
        operating_hours: settings.operating_hours,
        language: settings.language,
        timezone: settings.timezone,
        date_format: settings.date_format,
        currency: settings.currency,
        notify_new_request: settings.notify_new_request,
        notify_status_update: settings.notify_status_update,
        notify_technician_signup: settings.notify_technician_signup,
        maintenance_mode: settings.maintenance_mode,
      })
      .eq('id', 1);

    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast('System configuration saved!', 'success');
    await logSystemActivity({
      action: 'SETTINGS_UPDATED',
      entityType: 'settings',
      entityId: 'platform_settings',
      description: `Updated platform configuration (${settings.business_name}, maintenance_mode=${settings.maintenance_mode}).`,
      severity: settings.maintenance_mode ? 'warning' : 'info',
    });
  };

  if (!settings) {
    return (
      <div className="space-y-6">
        <div>
          <p className="eyebrow-label">PLATFORM SETTINGS</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            SYSTEM CONFIGURATION
          </h1>
        </div>
        <div className="ayos-card p-8 text-sm text-brand-muted">
          Run <code className="font-semibold text-brand-charcoal">supabase/seed.sql</code> in your
          Supabase SQL Editor to initialize default platform settings.
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">PLATFORM SETTINGS</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            SYSTEM CONFIGURATION
          </h1>
        </div>
        <button type="submit" disabled={saving} className="ayos-btn-primary text-xs self-start">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Website & Business Information */}
      <div className="ayos-card p-6 sm:p-7 space-y-4">
        <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
          Website Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Business Name
            </label>
            <input
              type="text"
              value={settings.business_name}
              onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Support Email
            </label>
            <input
              type="email"
              value={settings.support_email}
              onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Phone Number
            </label>
            <input
              type="text"
              value={settings.phone_number}
              onChange={(e) => setSettings({ ...settings, phone_number: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Business Address
            </label>
            <input
              type="text"
              value={settings.business_address}
              onChange={(e) => setSettings({ ...settings, business_address: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Operating Hours
            </label>
            <input
              type="text"
              value={settings.operating_hours}
              onChange={(e) => setSettings({ ...settings, operating_hours: e.target.value })}
              className="ayos-input"
            />
          </div>
        </div>
      </div>

      {/* Notification & System Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="ayos-card p-6 space-y-4">
          <h2 className="font-display-heading text-base uppercase text-brand-charcoal">
            Notification Preferences
          </h2>
          {(
            [
              ['notify_new_request', 'Alert on new repair requests'],
              ['notify_status_update', 'Alert on repair status changes'],
              ['notify_technician_signup', 'Alert on new technician registrations'],
              ['maintenance_mode', 'Enable platform maintenance mode'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm text-brand-charcoal">{label}</span>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                className="h-4 w-4 accent-brand-orange"
              />
            </label>
          ))}
        </div>

        <div className="ayos-card p-6 space-y-4">
          <h2 className="font-display-heading text-base uppercase text-brand-charcoal">
            System Preferences
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">Timezone</label>
            <input
              type="text"
              value={settings.timezone}
              onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">Currency</label>
            <input
              type="text"
              value={settings.currency}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">Date Format</label>
            <input
              type="text"
              value={settings.date_format}
              onChange={(e) => setSettings({ ...settings, date_format: e.target.value })}
              className="ayos-input"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
