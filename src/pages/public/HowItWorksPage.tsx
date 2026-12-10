import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, ArrowRight } from 'lucide-react';

const PROCESS_STEPS = [
  {
    step: 1,
    title: 'Submit Your Repair Request',
    desc: 'Use our guided 6-step form to tell us your device model, problem details, optional photos, and preferred service method (drop-off or technician visit).',
  },
  {
    step: 2,
    title: 'Admin Review & Verification',
    desc: 'Our operations team verifies your ticket, confirms estimated pricing, and schedules your appointment slot.',
  },
  {
    step: 3,
    title: 'Certified Technician Assignment',
    desc: 'A specialist matched to your device category is assigned and accepts your repair ticket.',
  },
  {
    step: 4,
    title: 'Live Diagnostics & Repair',
    desc: 'Track real-time status milestones and technician notes directly from your Customer Dashboard or public tracking code.',
  },
  {
    step: 5,
    title: 'Quality Check & Handover',
    desc: 'Once testing passes, your ticket is marked Completed and your device is ready for pickup or delivery.',
  },
];

const FAQS = [
  {
    q: 'How long does a typical device repair take?',
    a: 'Most smartphone screen and battery replacements are completed within 2 to 4 hours. Laptop hardware and motherboard repairs typically take 1 to 3 business days depending on parts availability.',
  },
  {
    q: 'Can I track my repair without calling the shop?',
    a: 'Yes! Every submitted request receives a unique tracking ID (e.g., #AY-2026-001). You can check live progress anytime on the Track Repair page or inside your Customer Dashboard.',
  },
  {
    q: 'Do you offer home or office technician visits?',
    a: 'Yes. During Step 4 of the repair request form, choose "Technician Visit" and pin your location in Step 5 so our specialist can come to you.',
  },
  {
    q: 'Will my personal data remain safe during repair?',
    a: 'We follow strict privacy practices and never access personal files without permission. However, we always recommend backing up your device before any hardware or OS service.',
  },
];

export const HowItWorksPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl">
        <p className="eyebrow-label">STEP-BY-STEP GUIDE</p>
        <h1 className="mt-2 font-display-heading text-4xl sm:text-5xl uppercase text-brand-charcoal">
          HOW AYOSMATI WORKS
        </h1>
        <p className="mt-3 text-base text-brand-muted">
          From request submission to final handover, every step is tracked transparently.
        </p>
      </div>

      {/* 5 Numbered Step Cards */}
      <div className="mt-10 space-y-4">
        {PROCESS_STEPS.map((item) => (
          <div key={item.step} className="ayos-card p-6 sm:p-7 flex items-start gap-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-orange font-display-heading text-base text-white">
              {item.step}
            </div>
            <div>
              <h2 className="font-display-heading text-lg uppercase text-brand-charcoal">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm text-brand-muted leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="mt-16">
        <p className="eyebrow-label">COMMON QUESTIONS</p>
        <h2 className="mt-2 font-display-heading text-3xl uppercase text-brand-charcoal">
          Frequently Asked Questions
        </h2>

        <div className="mt-6 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="ayos-card overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-semibold text-sm sm:text-base text-brand-charcoal">
                    {faq.q}
                  </span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-canvas text-brand-charcoal">
                    {isOpen ? <Minus className="h-4 w-4 text-brand-orange" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-brand-border px-6 py-4 text-sm text-brand-muted leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Orange CTA Banner */}
      <div className="mt-16 rounded-3xl bg-brand-orange px-8 py-12 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display-heading text-2xl sm:text-3xl uppercase">
            READY TO START YOUR REPAIR?
          </h2>
          <p className="mt-1 text-sm text-white/85">
            Submit your device details in less than 3 minutes.
          </p>
        </div>
        <Link to="/request-repair" className="ayos-btn-dark shrink-0">
          Request a Repair
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};
