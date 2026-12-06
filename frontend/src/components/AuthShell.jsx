import React from 'react';
import { Link } from 'react-router-dom';
import { MapPinIcon, BellAlertIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import Logo from './Logo';

const points = [
  { icon: MapPinIcon, text: 'Report potholes, leaks, broken lights and more in under a minute.' },
  { icon: BellAlertIcon, text: 'Follow every report from Pending to Resolved.' },
  { icon: ShieldCheckIcon, text: 'Verified accounts and admin review keep reports trustworthy.' }
];

// Split-screen shell for login / register / password pages.
// `children` is the form card; `title` and `subtitle` sit above it.
const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="grid min-h-screen lg:grid-cols-2">
    {/* Brand panel */}
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />
      <Link to="/" className="relative"><Logo light size="lg" /></Link>
      <div className="relative max-w-md">
        <h2 className="text-4xl font-extrabold leading-tight text-white">Make your neighbourhood better, one report at a time.</h2>
        <ul className="mt-10 space-y-5">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-4 text-brand-100">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20"><Icon className="h-5 w-5 text-white" /></span>
              <span className="pt-1.5 text-sm leading-relaxed">{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-xs text-brand-200">© {new Date().getFullYear()} CivicWatch</p>
    </aside>

    {/* Form panel */}
    <main className="flex flex-col justify-center px-5 py-10 sm:px-10">
      <div className="mx-auto w-full max-w-md animate-fade-up">
        <Link to="/" className="mb-8 inline-block lg:hidden"><Logo /></Link>
        <h1 className="text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
      </div>
    </main>
  </div>
);

export default AuthShell;
