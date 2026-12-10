import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  dark?: boolean;
  subtitle?: string;
  to?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  dark = false,
  subtitle,
  to = '/',
  size = 'md',
}) => {
  const sizeClass =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl';

  const content = (
    <div className="inline-flex flex-col leading-none select-none">
      <span
        className={`font-display-heading tracking-tight uppercase ${sizeClass} ${
          dark ? 'text-white' : 'text-brand-charcoal'
        }`}
      >
        AYOSMATI<span className="text-brand-orange">.</span>
      </span>
      {subtitle && (
        <span
          className={`mt-1 text-[10px] font-bold uppercase tracking-[0.2em] ${
            dark ? 'text-neutral-400' : 'text-brand-muted'
          }`}
        >
          {subtitle}
        </span>
      )}
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
};
