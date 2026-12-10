import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wrench, ShieldCheck, Award } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { TechnicianWithProfile } from '../../types/database';

const DEFAULT_TECHS = [
  { id: 't1', name: 'Engr. Marco Villanueva', spec: 'Laptops & Board-Level Micro-Soldering', exp: 7 },
  { id: 't2', name: 'Paolo Reyes', spec: 'Smartphones & Display Calibration', exp: 5 },
  { id: 't3', name: 'Dianne Mercado', spec: 'Desktops, Printers & Diagnostics', exp: 6 },
];

export const AboutUsPage: React.FC = () => {
  const [techs, setTechs] = useState<Array<{ id: string; name: string; spec: string; exp: number }>>(DEFAULT_TECHS);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase
      .from('profiles')
      .select('id, full_name, technician_profiles(specialization, years_experience)')
      .eq('role', 'technician')
      .eq('account_status', 'active')
      .limit(6)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped = (data as unknown as TechnicianWithProfile[]).map((row) => ({
            id: row.id,
            name: row.full_name,
            spec: row.technician_profiles?.specialization || 'General Electronics',
            exp: row.technician_profiles?.years_experience || 1,
          }));
          setTechs(mapped);
        }
      });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <div className="max-w-3xl">
        <p className="eyebrow-label">ABOUT AYOSMATI</p>
        <h1 className="mt-2 font-display-heading text-4xl sm:text-6xl uppercase leading-[1.02] text-brand-charcoal">
          MAKING DEVICE REPAIR EASIER<span className="text-brand-orange">.</span>
        </h1>
        <p className="mt-5 text-base text-brand-muted leading-relaxed">
          AYOSMATI was built to replace paper repair slips, missed follow-up calls, and uncertain
          turnaround times with a modern, transparent repair platform for customers, technicians,
          and service center administrators.
        </p>
      </div>

      {/* Our Story + Workshop Visual */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 ayos-card p-8">
          <p className="eyebrow-label">OUR STORY</p>
          <h2 className="mt-2 font-display-heading text-2xl uppercase text-brand-charcoal">
            Built for Modern Repair Centers
          </h2>
          <p className="mt-4 text-sm text-brand-muted leading-relaxed">
            Every broken phone or laptop disrupts work, school, and daily communication. We saw how
            hard it was for device owners to know what was happening with their repair—and how hard
            it was for technicians to juggle queues without a dedicated workflow tool.
          </p>
          <p className="mt-3 text-sm text-brand-muted leading-relaxed">
            AYOSMATI connects all three roles—Customers, Technicians, and Administrators—on one
            real-time cloud database with role-based security and automated status tracking.
          </p>
        </div>

        <div className="lg:col-span-6 rounded-3xl bg-brand-charcoal p-10 text-white flex flex-col justify-between min-h-[280px]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange text-white">
              <Wrench className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-orange">
                MATI CITY SERVICE HUB
              </p>
              <p className="font-display-heading text-lg">Precision Diagnostics Lab</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
            <div>
              <p className="font-display-heading text-2xl text-brand-orange">98%</p>
              <p className="text-xs text-neutral-400">Success Rate</p>
            </div>
            <div>
              <p className="font-display-heading text-2xl text-white">3NF</p>
              <p className="text-xs text-neutral-400">Cloud Data Integrity</p>
            </div>
            <div>
              <p className="font-display-heading text-2xl text-white">30-Day</p>
              <p className="text-xs text-neutral-400">Service Warranty</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mission (Dark Card) & Vision (Orange Card) */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-brand-charcoal p-8 sm:p-10 text-white">
          <p className="eyebrow-label">OUR MISSION</p>
          <h3 className="mt-2 font-display-heading text-2xl uppercase">
            Fast, Honest &amp; Trackable Repairs
          </h3>
          <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
            To deliver dependable device repair services backed by real-time ticket visibility,
            verified technicians, and clear communication from drop-off to pickup.
          </p>
        </div>

        <div className="rounded-3xl bg-brand-orange p-8 sm:p-10 text-white">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
            OUR VISION
          </p>
          <h3 className="mt-2 font-display-heading text-2xl uppercase">
            The Trusted Standard for Local Tech Care
          </h3>
          <p className="mt-3 text-sm text-white/90 leading-relaxed">
            To set a new benchmark for electronics repair centers across the region by pairing
            skilled craftsmanship with seamless digital workflow management.
          </p>
        </div>
      </div>

      {/* Our Technicians */}
      <div className="mt-16">
        <p className="eyebrow-label">THE SPECIALISTS</p>
        <h2 className="mt-2 font-display-heading text-3xl uppercase text-brand-charcoal">
          Our Technicians
        </h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {techs.map((tech) => (
            <div key={tech.id} className="ayos-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-charcoal font-display-heading text-sm text-white mb-4">
                {tech.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <h3 className="font-display-heading text-lg text-brand-charcoal">{tech.name}</h3>
              <p className="mt-1 text-xs font-semibold text-brand-orange">{tech.spec}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-brand-muted border-t border-brand-border pt-3">
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-brand-orange" />
                  {tech.exp}+ yrs experience
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Verified
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orange Get Started Banner */}
      <div className="mt-16 rounded-3xl bg-brand-orange px-8 py-12 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display-heading text-3xl uppercase">GET STARTED.</h2>
          <p className="mt-1 text-sm text-white/85">
            Book your repair online or join our certified technician team.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/request-repair" className="ayos-btn-dark">
            Request a Repair
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
