import { Link } from 'react-router-dom';
import {
  CameraIcon,
  MapPinIcon,
  ArrowPathIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  CheckBadgeIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import Logo from '../components/Logo';

const features = [
  { icon: CameraIcon, title: 'Report in a minute', text: 'Describe the problem, add photos, location and severity. Done in under a minute.' },
  { icon: ArrowPathIcon, title: 'Track progress', text: 'Follow each report from Pending to In Progress to Resolved, with updates in your dashboard.' },
  { icon: UserGroupIcon, title: 'Neighbours count', text: 'Duplicate reports merge automatically, so the issues that matter to many people stand out.' },
  { icon: ShieldCheckIcon, title: 'Secure & verified', text: 'Email-verified accounts and role-based access keep the platform trustworthy.' }
];

const steps = [
  { n: '1', title: 'Spot an issue', text: 'A pothole, a broken street light, a leaking pipe, overflowing garbage.' },
  { n: '2', title: 'Submit a report', text: 'Add details, photos and the exact location in a simple form.' },
  { n: '3', title: 'Get it resolved', text: 'Admins review it, update the status and you see it fixed.' }
];

const categories = ['Road', 'Sanitation', 'Electricity', 'Water', 'Other'];

function Welcome() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get started</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
              <CheckBadgeIcon className="h-4 w-4" /> Community issue tracker
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
              Fix your neighbourhood,<br />
              <span className="text-brand-600">one report at a time.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600">
              Report potholes, garbage, broken lights and water problems. Track every report until it's resolved, and help make your community safer and cleaner.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="btn-primary px-6 py-3.5 text-base">
                Report an issue <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3.5 text-base">Sign in</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">{c}</span>
              ))}
            </div>
          </div>

          {/* Product preview card */}
          <div className="relative mx-auto w-full max-w-md animate-fade-up lg:max-w-none">
            <div className="card p-5 shadow-pop">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Recent reports</p>
                <span className="badge-neutral">Live</span>
              </div>
              <ul className="mt-4 space-y-3">
                {[
                  { t: 'Leaking water pipe', l: 'Block A, Street 2', s: 'badge-pending', st: 'Pending' },
                  { t: 'Street light not working', l: 'Green Park Avenue', s: 'badge-progress', st: 'In Progress' },
                  { t: 'Pothole near school gate', l: 'Main Road', s: 'badge-resolved', st: 'Resolved' }
                ].map((r) => (
                  <li key={r.t} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><MapPinIcon className="h-5 w-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">{r.t}</span>
                      <span className="block truncate text-xs text-slate-500">{r.l}</span>
                    </span>
                    <span className={r.s}>{r.st}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[['128', 'Reported'], ['86', 'Resolved'], ['67%', 'Resolution']].map(([v, k]) => (
                  <div key={k} className="rounded-xl bg-slate-50 py-3">
                    <p className="text-lg font-bold text-slate-900">{v}</p>
                    <p className="text-xs text-slate-500">{k}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">Illustrative preview</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to get issues fixed</h2>
          <p className="mt-3 text-slate-500">Simple for citizens, powerful for the people who resolve the problems.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card card-pad transition hover:-translate-y-1 hover:shadow-pop">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <h2 className="text-center text-3xl font-bold sm:text-4xl">How it works</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-xl font-bold text-white shadow-pop">{s.n}</span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-slate-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-900 px-6 py-14 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">Ready to make a difference?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-brand-100">Create a free account and file your first report today.</p>
          <Link to="/register" className="relative mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-base font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50">
            Create free account <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
          <Logo size="md" />
          <p>© {new Date().getFullYear()} CivicWatch. Built for better communities.</p>
        </div>
      </footer>
    </div>
  );
}

export default Welcome;
