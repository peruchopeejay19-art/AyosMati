import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Check, Wrench, Calendar, MapPin, UserCheck, AlertCircle } from 'lucide-react';
import { trackRepairByNumber } from '../../services/repairService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { PublicTrackResult } from '../../types/database';

const TRACK_STEPS = [
  { key: 'submitted', label: 'Request Submitted' },
  { key: 'review', label: 'Technician Review' },
  { key: 'repair', label: 'In Repair' },
  { key: 'completed', label: 'Completed' },
];

function getStepIndex(status: string): number {
  if (status === 'Completed') return 3;
  if (status === 'In Progress' || status === 'On Hold') return 2;
  if (status === 'Approved' || status === 'Assigned' || status === 'Accepted') return 1;
  return 0;
}

export const PublicTrackPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [queryId, setQueryId] = useState(searchParams.get('id') || '');
  const [result, setResult] = useState<PublicTrackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const runSearch = async (idToTrack: string) => {
    const clean = idToTrack.trim();
    if (!clean) return;
    setErrorMsg('');
    setNotFound(false);

    if (!isSupabaseConfigured) {
      setErrorMsg('Connect your Supabase project in .env to track live repair requests.');
      return;
    }

    setLoading(true);
    try {
      const data = await trackRepairByNumber(clean);
      if (data) {
        setResult(data);
        setSearchParams({ id: data.request_number });
      } else {
        setResult(null);
        setNotFound(true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to track request.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('id');
    if (initial) {
      runSearch(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(queryId);
  };

  const activeStep = result ? getStepIndex(result.status) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Centered Search Card matching PDF2 p.6 */}
      <div className="text-center max-w-xl mx-auto">
        <p className="eyebrow-label">REAL-TIME STATUS</p>
        <h1 className="mt-2 font-display-heading text-3xl sm:text-5xl uppercase text-brand-charcoal">
          TRACK YOUR REPAIR
        </h1>
        <p className="mt-3 text-sm text-brand-muted">
          Enter your AYOSMATI Repair Request ID (for example, <code className="font-semibold text-brand-charcoal">AY-2026-001</code>) to see live technician progress.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 ayos-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Repair Request ID (e.g. AY-2026-001)"
              className="ayos-input pl-11"
            />
          </div>
          <button type="submit" disabled={loading} className="ayos-btn-dark px-7 shrink-0">
            {loading ? 'Searching...' : 'Track Request'}
          </button>
        </div>
      </form>

      {errorMsg && (
        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <AlertCircle className="h-4 w-4 text-brand-orange shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {notFound && (
        <div className="mt-6 ayos-card p-8 text-center">
          <p className="font-display-heading text-lg text-brand-charcoal">
            No repair ticket found for &ldquo;{queryId}&rdquo;
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            Double-check your request ID or sign in to view all your tickets in your dashboard.
          </p>
        </div>
      )}

      {/* Tracking Result Card */}
      {result && (
        <div className="mt-8 ayos-card p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-brand-muted">
                REPAIR REQUEST ID
              </p>
              <h2 className="mt-1 font-display-heading text-2xl sm:text-3xl text-brand-charcoal">
                #{result.request_number}
              </h2>
            </div>
            <StatusBadge status={result.status} />
          </div>

          {/* 4-Step Horizontal Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {TRACK_STEPS.map((s, idx) => {
              const done = idx <= activeStep;
              return (
                <div key={s.key} className="flex flex-col items-start">
                  <div className="flex items-center w-full gap-2">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? 'bg-brand-orange text-white'
                          : 'bg-brand-canvas border border-brand-border text-brand-muted'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : idx + 1}
                    </div>
                    {idx < TRACK_STEPS.length - 1 && (
                      <div
                        className={`hidden sm:block h-0.5 flex-1 rounded-full ${
                          idx < activeStep ? 'bg-brand-orange' : 'bg-brand-border'
                        }`}
                      />
                    )}
                  </div>
                  <p
                    className={`mt-2.5 text-xs font-semibold ${
                      done ? 'text-brand-charcoal' : 'text-brand-muted'
                    }`}
                  >
                    {s.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 2-Col Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-brand-canvas/70 border border-brand-border p-5 text-sm">
            <div className="flex items-start gap-3">
              <Wrench className="h-4 w-4 text-brand-orange mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Device &amp; Problem
                </p>
                <p className="font-semibold text-brand-charcoal">
                  {result.device.brand} {result.device.model} ({result.device.device_category})
                </p>
                <p className="text-xs text-brand-muted mt-0.5">{result.problem_summary}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserCheck className="h-4 w-4 text-brand-orange mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Assigned Technician
                </p>
                <p className="font-semibold text-brand-charcoal">
                  {result.technician_name || 'Awaiting assignment'}
                </p>
                <p className="text-xs text-brand-muted mt-0.5">{result.service_method}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-brand-orange mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Preferred Date
                </p>
                <p className="font-semibold text-brand-charcoal">
                  {result.preferred_date || 'Flexible'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-brand-orange mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                  Location
                </p>
                <p className="font-semibold text-brand-charcoal">
                  {[result.city, result.province].filter(Boolean).join(', ') || 'Service Center'}
                </p>
              </div>
            </div>
          </div>

          {/* Latest Updates Vertical Timeline */}
          <div>
            <p className="eyebrow-label mb-4">LATEST UPDATES</p>
            <div className="space-y-4 border-l-2 border-brand-border pl-5 ml-2">
              {result.logs.map((log, i) => (
                <div key={log.id} className="relative">
                  <span
                    className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                      i === 0 ? 'bg-brand-orange' : 'bg-neutral-300'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-brand-charcoal">{log.new_status}</p>
                    <span className="text-xs text-brand-muted">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  {log.remarks && (
                    <p className="mt-1 text-xs text-brand-muted">{log.remarks}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-6">
            <Link to="/contact" className="ayos-btn-outline text-xs">
              Contact Support
            </Link>
            <Link to="/customer/dashboard" className="ayos-btn-dark text-xs">
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
