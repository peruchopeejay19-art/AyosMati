import React, { useEffect, useState, useMemo } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, XCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchAllAppointments, updateAppointmentStatus } from '../../services/adminService';
import { KpiCard } from '../../components/common/KpiCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/Toast';
import type { Appointment } from '../../types/database';

export const ScheduleManagementPage: React.FC = () => {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAllAppointments();
      setAppointments(data);
    } catch {
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const todayIso = new Date().toISOString().split('T')[0];
  const upcomingCount = appointments.filter(
    (a) => a.scheduled_date >= todayIso && a.appointment_status !== 'Cancelled'
  ).length;
  const pendingCount = appointments.filter((a) => a.appointment_status === 'Pending').length;
  const confirmedCount = appointments.filter((a) => a.appointment_status === 'Confirmed').length;
  const rescheduledCount = appointments.filter((a) => a.appointment_status === 'Rescheduled').length;
  const cancelledCount = appointments.filter((a) => a.appointment_status === 'Cancelled').length;

  // Build month calendar grid
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ iso: string | null; dayNum: number | null; count: number }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ iso: null, dayNum: null, count: 0 });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const count = appointments.filter((a) => a.scheduled_date === iso).length;
      cells.push({ iso, dayNum: d, count });
    }
    return cells;
  }, [currentMonth, appointments]);

  const dayAppointments = appointments.filter((a) => a.scheduled_date === selectedDate);

  const handleAction = async (id: string, status: 'Confirmed' | 'Cancelled' | 'Completed') => {
    try {
      await updateAppointmentStatus(id, status);
      showToast(`Appointment marked as ${status}.`, 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">APPOINTMENTS</p>
        <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
          SCHEDULE MANAGEMENT
        </h1>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <KpiCard label="Upcoming" value={upcomingCount} accent="dark" />
        <KpiCard label="Pending" value={pendingCount} accent="orange" />
        <KpiCard label="Confirmed" value={confirmedCount} accent="green" />
        <KpiCard label="Rescheduled" value={rescheduledCount} accent="orange" />
        <KpiCard label="Cancelled" value={cancelledCount} accent="red" />
      </div>

      {/* Calendar Left + Appointments Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 ayos-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  setCurrentMonth(
                    new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                  )
                }
                className="rounded-full border border-brand-border p-1.5 hover:border-brand-orange"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  setCurrentMonth(
                    new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                  )
                }
                className="rounded-full border border-brand-border p-1.5 hover:border-brand-orange"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase tracking-wider text-brand-muted mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell, idx) =>
              cell.iso ? (
                <button
                  key={cell.iso}
                  onClick={() => setSelectedDate(cell.iso!)}
                  className={`flex flex-col items-center justify-between rounded-xl border p-2.5 min-h-[64px] transition-all ${
                    selectedDate === cell.iso
                      ? 'border-brand-orange bg-brand-charcoal text-white'
                      : 'border-brand-border bg-brand-canvas/40 hover:border-brand-orange/60'
                  }`}
                >
                  <span className="text-xs font-bold">{cell.dayNum}</span>
                  {cell.count > 0 && (
                    <span className="mt-1 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold text-white">
                      {cell.count}
                    </span>
                  )}
                </button>
              ) : (
                <div key={`empty-${idx}`} />
              )
            )}
          </div>
        </div>

        {/* Right Selected Day Appointments */}
        <div className="lg:col-span-5 ayos-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-4">
            <div>
              <p className="eyebrow-label">SELECTED DATE</p>
              <h2 className="mt-0.5 font-display-heading text-lg text-brand-charcoal">
                Appointments · {selectedDate}
              </h2>
            </div>
            <CalendarIcon className="h-5 w-5 text-brand-orange" />
          </div>

          {loading ? (
            <div className="h-40 animate-pulse rounded-xl bg-brand-canvas" />
          ) : dayAppointments.length === 0 ? (
            <p className="py-8 text-center text-sm text-brand-muted">
              No appointments scheduled for this date.
            </p>
          ) : (
            <div className="space-y-3">
              {dayAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="rounded-2xl border border-brand-border bg-brand-canvas/60 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-brand-orange">
                        #{appt.ticket?.request_number} · {appt.service_method}
                      </p>
                      <p className="font-semibold text-sm text-brand-charcoal">
                        {appt.ticket?.customer?.full_name || 'Customer'} — {appt.ticket?.device?.brand}{' '}
                        {appt.ticket?.device?.model}
                      </p>
                      <p className="mt-0.5 text-xs text-brand-muted inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {appt.scheduled_time.slice(0, 5)} · Tech:{' '}
                        {appt.technician?.full_name || 'Unassigned'}
                      </p>
                    </div>
                    <StatusBadge status={appt.appointment_status} />
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-brand-border/70 pt-3">
                    {appt.appointment_status !== 'Confirmed' && (
                      <button
                        onClick={() => handleAction(appt.id, 'Confirmed')}
                        className="ayos-btn-primary text-[11px] py-1.5 px-3"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm
                      </button>
                    )}
                    {appt.appointment_status !== 'Cancelled' && (
                      <button
                        onClick={() => handleAction(appt.id, 'Cancelled')}
                        className="ayos-btn-outline text-[11px] py-1.5 px-3 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
