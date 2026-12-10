import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';

interface AuthSplitLayoutProps {
  eyebrow: string;
  headline: string;
  subcopy: string;
  portalBadge?: string;
  children: React.ReactNode;
}

export const AuthSplitLayout: React.FC<AuthSplitLayoutProps> = ({
  eyebrow,
  headline,
  subcopy,
  portalBadge,
  children,
}) => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-brand-canvas">
      {/* Left Dark Charcoal Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-brand-charcoal p-12 text-white relative overflow-hidden">
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between">
          <BrandLogo dark size="lg" subtitle={portalBadge} />
        </div>

        <div className="relative z-10 my-auto py-12 animate-fade-in-up">
          <p className="eyebrow-label mb-3">{eyebrow}</p>
          <h1 className="font-display-heading text-4xl xl:text-5xl uppercase leading-[1.05] text-white">
            {headline}
          </h1>
          <p className="mt-5 max-w-md text-sm text-neutral-400 leading-relaxed">
            {subcopy}
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-neutral-400">
          <span>AYOSMATI Device Repair Platform</span>
          <span>Mati City, Philippines</span>
        </div>
      </div>

      {/* Right Off-White Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <BrandLogo subtitle={portalBadge} />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-charcoal transition-colors ml-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="my-auto py-8 flex justify-center">
          <div className="w-full max-w-md ayos-card p-7 sm:p-9 animate-fade-in-up delay-100">{children}</div>
        </div>

        <div className="text-center text-xs text-brand-muted">
          Need technician access?{' '}
          <Link to="/technician/login" className="font-semibold text-brand-orange hover:underline">
            Technician Portal
          </Link>
        </div>
      </div>
    </div>
  );
};
