import React from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../../components/common/Reveal';
import {
  Smartphone,
  Laptop,
  Tablet,
  Monitor,
  Printer,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Clock,
  Wrench,
  Star,
} from 'lucide-react';

const SUPPORTED_DEVICES = [
  { num: '01', name: 'Smartphones', desc: 'iPhone, Samsung, Xiaomi, OPPO & more', icon: Smartphone, category: 'Smartphone' },
  { num: '02', name: 'Laptops', desc: 'MacBook, ThinkPad, Asus, Dell & HP', icon: Laptop, category: 'Laptop' },
  { num: '03', name: 'Tablets', desc: 'iPad, Galaxy Tab & Windows tablets', icon: Tablet, category: 'Tablet' },
  { num: '04', name: 'Desktops', desc: 'Custom builds, workstations & AIOs', icon: Monitor, category: 'Desktop' },
  { num: '05', name: 'Printers', desc: 'Epson, Canon, Brother & HP printers', icon: Printer, category: 'Printer' },
  { num: '06', name: 'Other Electronics', desc: 'Consoles, monitors & peripherals', icon: Cpu, category: 'Other Electronics' },
];

const POPULAR_SERVICES = [
  { num: '01', title: 'Screen Repair', desc: 'Cracked glass, dead pixels, and touch digitizer replacement with calibrated displays.' },
  { num: '02', title: 'Battery Replacement', desc: 'Restore all-day power with tested high-capacity cells and safe thermal sealing.' },
  { num: '03', title: 'Software Issues', desc: 'OS recovery, boot-loop fixes, malware removal, and secure data migration.' },
  { num: '04', title: 'Hardware Repair', desc: 'Charging ports, keyboards, thermal servicing, and board-level micro-soldering.' },
];

const WHY_CHOOSE = [
  {
    title: 'Certified Technicians',
    desc: 'Every repair is handled by vetted specialists with hands-on diagnostic and board-level experience.',
    icon: ShieldCheck,
  },
  {
    title: 'Real-Time Tracking',
    desc: 'Follow your ticket from submission to completion with live status logs and instant notifications.',
    icon: Clock,
  },
  {
    title: 'Transparent Pricing',
    desc: 'Clear upfront estimates with zero hidden fees before our technicians begin any work.',
    icon: Wrench,
  },
];

const STEPS = [
  { num: '01', title: 'Submit Request', desc: 'Tell us your device, issue, and preferred service method.' },
  { num: '02', title: 'Tech Assignment', desc: 'Admin reviews and assigns the right specialist to your ticket.' },
  { num: '03', title: 'Precision Repair', desc: 'Track diagnostic notes and live repair progress online.' },
  { num: '04', title: 'Ready for Pickup', desc: 'Receive your tested device back with warranty support.' },
];

const TESTIMONIALS = [
  {
    quote: 'Submitted my cracked MacBook screen online and tracked every step until pickup. Super clean process and zero surprises.',
    name: 'Andrea Reyes',
    role: 'Freelance Designer',
  },
  {
    quote: 'The technician visit option saved my workday. My desktop PSU was diagnosed and replaced the same afternoon.',
    name: 'Mark Anthony Lim',
    role: 'Software Engineer',
  },
  {
    quote: 'Finally a local repair shop with real-time ticket updates. I always knew exactly when my phone would be ready.',
    name: 'Clarisse Bautista',
    role: 'University Student',
  },
];

export const HomePage: React.FC = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="eyebrow-label animate-fade-in-up">DEVICE REPAIR PLATFORM</p>
            <h1 className="mt-3 font-display-heading text-5xl sm:text-6xl xl:text-7xl uppercase leading-[0.98] text-brand-charcoal animate-fade-in-up delay-100">
              REPAIRS,
              <br />
              REFINED<span className="text-brand-orange">.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base text-brand-muted leading-relaxed animate-fade-in-up delay-200">
              Submit a repair request in minutes, get matched with a verified technician, and track
              every diagnostic milestone in real time—all in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5 animate-fade-in-up delay-300">
              <Link to="/request-repair" className="ayos-btn-primary px-7 py-3.5 text-sm">
                Request a Repair
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/track" className="ayos-btn-outline px-7 py-3.5 text-sm">
                Track Existing Repair
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-brand-border pt-6 max-w-md animate-fade-in-up delay-400">
              <div>
                <p className="font-display-heading text-2xl text-brand-charcoal">6+</p>
                <p className="text-xs text-brand-muted">Device Categories</p>
              </div>
              <div>
                <p className="font-display-heading text-2xl text-brand-charcoal">24/7</p>
                <p className="text-xs text-brand-muted">Live Ticket Tracking</p>
              </div>
              <div>
                <p className="font-display-heading text-2xl text-brand-charcoal">100%</p>
                <p className="text-xs text-brand-muted">Verified Techs</p>
              </div>
            </div>
          </div>

          {/* Right Dark Rounded Illustration Card */}
          <div className="lg:col-span-6 animate-fade-in-up delay-200">
            <div className="animate-float relative rounded-3xl bg-brand-charcoal p-8 sm:p-10 text-white shadow-elevated overflow-hidden">
              <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-orange/20 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between mb-8">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-400">
                  LIVE DIAGNOSTIC WORKBENCH
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-brand-orange">
                  <span className="h-2 w-2 rounded-full bg-brand-orange animate-pulse" />
                  Ready to Service
                </span>
              </div>

              {/* Stylized Laptop & Phone Visual */}
              <div className="relative z-10 grid grid-cols-12 gap-4 items-end py-4">
                <div className="col-span-8 rounded-2xl border border-white/15 bg-white/5 p-5">
                  <div className="flex items-center gap-1.5 mb-4">
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  </div>
                  <Laptop className="h-14 w-14 text-white/90 mb-3" strokeWidth={1.3} />
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                    #AY-2026-001
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">MacBook Pro Display</p>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-brand-orange" />
                  </div>
                  <p className="mt-2 text-[11px] text-neutral-400">In Repair · 75% Complete</p>
                </div>

                <div className="col-span-4 rounded-2xl border border-brand-orange/40 bg-brand-orange/10 p-4 flex flex-col items-center text-center">
                  <Smartphone className="h-12 w-12 text-brand-orange mb-3" strokeWidth={1.5} />
                  <p className="text-xs font-bold text-white">iPhone 15</p>
                  <p className="text-[11px] text-neutral-300 mt-0.5">Battery Health</p>
                  <span className="mt-3 rounded-full bg-brand-orange px-2.5 py-0.5 text-[10px] font-bold text-white">
                    Completed
                  </span>
                </div>
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-neutral-400">
                <span>Drop-off &amp; Technician Visit Available</span>
                <Link to="/services" className="font-semibold text-brand-orange hover:underline">
                  Explore Services →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Devices (6-Card Numbered Grid) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="eyebrow-label">WHAT WE REPAIR</p>
            <h2 className="mt-2 font-display-heading text-3xl sm:text-4xl uppercase text-brand-charcoal">
              Supported Devices
            </h2>
          </div>
          <Link to="/services" className="text-sm font-semibold text-brand-charcoal hover:text-brand-orange inline-flex items-center gap-1.5">
            View full service catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUPPORTED_DEVICES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.num} delay={idx * 70}>
                <Link
                  to={`/services?category=${encodeURIComponent(item.category)}`}
                  className="ayos-card-hover group block h-full p-6"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-display-heading text-xs tracking-widest text-brand-orange">
                      {item.num}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-canvas text-brand-charcoal transition-all duration-300 group-hover:scale-110 group-hover:bg-brand-orange group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="font-display-heading text-lg uppercase text-brand-charcoal">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-brand-muted">{item.desc}</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Dark Section: Popular Repair Services */}
      <section className="bg-brand-charcoal text-white py-20 my-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <p className="eyebrow-label">SPECIALIZED CARE</p>
            <h2 className="mt-2 font-display-heading text-3xl sm:text-4xl uppercase text-white">
              Popular Repair Services
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {POPULAR_SERVICES.map((svc, idx) => (
              <Reveal key={svc.num} delay={idx * 80}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/70 hover:bg-white/[0.07]">
                  <span className="font-display-heading text-sm text-brand-orange">{svc.num}</span>
                  <h3 className="mt-4 font-display-heading text-lg uppercase text-white">
                    {svc.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-neutral-400 leading-relaxed">{svc.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose AYOSMATI */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <p className="eyebrow-label">OUR PROMISE</p>
          <h2 className="mt-2 font-display-heading text-3xl sm:text-4xl uppercase text-brand-charcoal">
            Why Choose AYOSMATI
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WHY_CHOOSE.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="ayos-card p-7">
                <div className="h-1 w-10 rounded-full bg-brand-orange mb-5" />
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display-heading text-lg uppercase text-brand-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-brand-muted leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works (4-Step Horizontal) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="eyebrow-label">SIMPLE PROCESS</p>
            <h2 className="mt-2 font-display-heading text-3xl sm:text-4xl uppercase text-brand-charcoal">
              How It Works
            </h2>
          </div>
          <Link to="/how-it-works" className="text-sm font-semibold text-brand-charcoal hover:text-brand-orange inline-flex items-center gap-1.5">
            Learn more <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((step) => (
            <div key={step.num} className="ayos-card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-orange text-xs font-extrabold text-white mb-4">
                {step.num}
              </div>
              <h3 className="font-display-heading text-base uppercase text-brand-charcoal">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-brand-muted leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <p className="eyebrow-label">CUSTOMER STORIES</p>
          <h2 className="mt-2 font-display-heading text-3xl sm:text-4xl uppercase text-brand-charcoal">
            Trusted by Device Owners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="ayos-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-brand-orange mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-brand-orange" />
                  ))}
                </div>
                <p className="text-sm text-brand-charcoal leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="mt-6 border-t border-brand-border pt-4">
                <p className="text-sm font-bold text-brand-charcoal">{t.name}</p>
                <p className="text-xs text-brand-muted">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full-Width Orange CTA Banner */}
      <Reveal>
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
          <div className="rounded-3xl bg-brand-orange px-8 py-12 sm:px-14 sm:py-16 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 transition-transform duration-300 hover:scale-[1.005]">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
                START YOUR REPAIR TODAY
              </p>
              <h2 className="mt-2 font-display-heading text-3xl sm:text-4xl uppercase leading-tight">
                READY TO GET YOUR DEVICE FIXED?
              </h2>
            </div>
            <Link to="/request-repair" className="ayos-btn-dark px-8 py-4 text-sm shrink-0">
              Request a Repair Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
};
