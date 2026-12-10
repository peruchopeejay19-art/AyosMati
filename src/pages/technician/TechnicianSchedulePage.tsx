import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Save, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { fetchTechnicianAppointments } from '../../services/technicianService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/Toast';
import type { Appointment } from '../../types/database';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const TechnicianSchedulePage: React.FC = () => {
  const { user, techProfile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [workingDays, setWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (techProfile) {
      setWorkingDays(techProfile.working_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
      setStartTime((techProfile.work_start_time || '08:00:00').slice(0, 5));
      setEndTime((techProfile.work_end_time || '17:00:00').slice(0, 5));
    }
  }, [techProfile]);

  useEffect(() => {
    if (!user) return;
    fetchTechnicianAppointments(user.id)
      .then((data) => setAppointments(data))
      .catch(() => setAppointments([]));
  }, [user]);

  const toggleDay = (day: string) => {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('technician_profiles')
      .update({
        working_days: workingDays,
        work_start_time: `${startTime}:00`,
        work_end_time: `${endTime}:00`,
      })
      .eq('technician_id', user.id);

    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await refreshProfile();
    showToast('Working schedule saved!', 'success');
  };

  // Generate current week dates (Mon - Sun)
  const today = new Date();
  const currentDayIdx = (today.getDay() + 6) % 7; // Mon=0
  const monday = new Date(today);
  monday.setDate(today.getDate() - currentDayIdx);

  const weekDates = WEEK_DAYS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    return {
      label,
      dayNum: d.getDate(),
      iso,
      isToday: iso === today.toISOString().split('T')[0],
      items: appointments.filter((a) => a.scheduled_date === iso),
    };
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow-label">WEEKLY CALENDAR</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          MY SCHEDULE
        </h1>
      </div>

      {/* 7-Day Calendar Grid */}
      <div className="ayos-card p-5 overflow-x-auto">
        <div className="grid grid-cols-7 gap-3 min-w-[680px]">
          {weekDates.map((col) => (
            <div
              key={col.iso}
              className={`rounded-2xl border p-3 min-h-[160px] flex flex-col ${
                col.isToday
                  ? 'border-brand-orange bg-brand-orange-soft/30'
                  : 'border-brand-border bg-brand-canvas/40'
              }`}
            >
              <div
                className={`rounded-xl px-2.5 py-1.5 text-center mb-3 ${
                  col.isToday ? 'bg-brand-orange text-white' : 'bg-white text-brand-charcoal'
                }`}
              >
                <p className="text-[10px] font-bold uppercase tracking-widest">{col.label}</p>
                <p className="font-display-heading text-lg leading-tight">{col.dayNum}</p>
              </div>
              <div className="space-y-1.5 flex-1">
                {col.items.map((appt) => (
                  <div
                    key={appt.id}
                    className="rounded-xl bg-brand-charcoal text-white p-2 text-[11px]"
                  >
                    <p className="font-bold text-brand-orange">
                      {appt.scheduled_time.slice(0, 5)}
                    </p>
                    <p className="truncate font-medium">#{appt.ticket?.request_number}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 2-Col: Upcoming Appointments + Availability Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ayos-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <CalendarIcon className="h-4 w-4 text-brand-orange" />
            <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
              Upcoming Appointments
            </h2>
          </div>

          {appointments.length === 0 ? (
            <p className="text-sm text-brand-muted">No scheduled appointments assigned yet.</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-canvas/50 p-4"
                >
                  <div>
                    <p className="text-xs font-extrabold text-brand-orange">
                      #{appt.ticket?.request_number} · {appt.service_method}
                    </p>
                    <p className="font-semibold text-sm text-brand-charcoal">
                      {appt.ticket?.device?.brand} {appt.ticket?.device?.model} —{' '}
                      {appt.ticket?.customer?.full_name}
                    </p>
                    <p className="mt-0.5 text-xs text-brand-muted inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {appt.scheduled_date} at {appt.scheduled_time.slice(0, 5)}
                    </p>
                  </div>
                  <StatusBadge status={appt.appointment_status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSaveAvailability} className="lg:col-span-5 ayos-card p-6 space-y-5">
          <div>
            <p className="eyebrow-label">SHIFT PREFERENCES</p>
            <h2 className="mt-1 font-display-heading text-lg uppercase text-brand-charcoal">
              Availability Settings
            </h2>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Working Days
            </label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => {
                const active = workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-brand-orange text-white'
                        : 'border border-brand-border bg-white text-brand-muted'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="ayos-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="ayos-input"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="ayos-btn-primary w-full text-xs">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Availability'}
          </button>
        </form>
      </div>
    </div>
  );
};
