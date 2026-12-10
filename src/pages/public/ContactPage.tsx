import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, ExternalLink, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useToast } from '../../components/common/Toast';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (isSupabaseConfigured) {
      const { error } = await supabase.from('contact_messages').insert({
        full_name: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      if (error) {
        showToast(error.message, 'error');
        setSubmitting(false);
        return;
      }
    }

    setSubmitting(false);
    setSent(true);
    setFullName('');
    setEmail('');
    setSubject('');
    setMessage('');
    showToast('Message sent! Our support team will reply soon.', 'success');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl">
        <p className="eyebrow-label">GET IN TOUCH</p>
        <h1 className="mt-2 font-display-heading text-4xl sm:text-5xl uppercase text-brand-charcoal">
          CONTACT US
        </h1>
        <p className="mt-3 text-base text-brand-muted">
          Have a question about parts, pricing, or an active repair ticket? Reach out anytime.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Contact Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="ayos-card p-6 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-brand-muted">
                Email
              </p>
              <p className="mt-1 font-semibold text-brand-charcoal">support@ayosmati.ph</p>
              <p className="text-xs text-brand-muted mt-0.5">We reply within 1 business day</p>
            </div>
          </div>

          <div className="ayos-card p-6 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-brand-muted">
                Phone
              </p>
              <p className="mt-1 font-semibold text-brand-charcoal">+63 912 345 6789</p>
              <p className="text-xs text-brand-muted mt-0.5">Call or SMS during workshop hours</p>
            </div>
          </div>

          <div className="ayos-card p-6 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-brand-muted">
                Business Address
              </p>
              <p className="mt-1 font-semibold text-brand-charcoal">
                123 Rizal Street, Mati City, Davao Oriental
              </p>
              <p className="text-xs text-brand-muted mt-0.5">Walk-ins &amp; drop-offs welcome</p>
            </div>
          </div>

          {/* Operating Hours Dark Card */}
          <div className="rounded-2xl bg-brand-charcoal p-6 text-white">
            <div className="flex items-center gap-2 text-brand-orange mb-3">
              <Clock className="h-4 w-4" />
              <span className="text-[11px] font-bold uppercase tracking-widest">
                Operating Hours
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-400">Monday – Friday</span>
                <span className="font-semibold">8:00 AM – 6:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Saturday</span>
                <span className="font-semibold">9:00 AM – 5:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Sunday</span>
                <span className="text-brand-orange font-semibold">Closed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Send Us A Message Form */}
        <div className="lg:col-span-7 ayos-card p-7 sm:p-9">
          <p className="eyebrow-label">INQUIRY FORM</p>
          <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
            Send us a message
          </h2>

          {sent ? (
            <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 mb-3" />
              <h3 className="font-display-heading text-lg text-brand-charcoal">
                Message Received!
              </h3>
              <p className="mt-1 text-sm text-brand-muted">
                Thank you for reaching out. Our team will get back to you shortly.
              </p>
              <button onClick={() => setSent(false)} className="ayos-btn-dark mt-5 text-xs">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                    placeholder="Your name"
                    className="ayos-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="ayos-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Repair quote, ticket inquiry, etc."
                  className="ayos-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="ayos-input resize-none"
                />
              </div>

              <button type="submit" disabled={submitting} className="ayos-btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Visit Our Service Center Card */}
      <div className="mt-10 ayos-card p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="eyebrow-label">SERVICE CENTER</p>
          <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
            Visit our service center
          </h2>
          <p className="mt-1 text-sm text-brand-muted">
            123 Rizal Street, Mati City, Davao Oriental 8200, Philippines
          </p>
        </div>
        <a
          href="https://maps.google.com/?q=Mati+City+Davao+Oriental"
          target="_blank"
          rel="noreferrer"
          className="ayos-btn-dark shrink-0"
        >
          Get directions
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
};
