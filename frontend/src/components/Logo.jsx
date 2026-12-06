import React from 'react';

// CivicWatch mark: shield with a check. `light` renders it for dark backgrounds.
const Logo = ({ light = false, size = 'md', className = '' }) => {
  const box = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const text = size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className={`${box} grid place-items-center rounded-xl ${light ? 'bg-white/15 ring-1 ring-white/25' : 'bg-brand-600'} text-white`}>
        <svg viewBox="0 0 24 24" className="h-[60%] w-[60%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l7 2.6v5.2c0 4.4-3 7.6-7 8.9-4-1.3-7-4.5-7-8.9V5.6L12 3z" />
          <path d="M9 11.8l2.1 2.1L15.2 9.8" />
        </svg>
      </span>
      <span className={`${text} font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
        Civic<span className={light ? 'text-brand-200' : 'text-brand-600'}>Watch</span>
      </span>
    </span>
  );
};

export default Logo;
