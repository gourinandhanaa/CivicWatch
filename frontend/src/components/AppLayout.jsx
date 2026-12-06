import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Squares2X2Icon,
  ClipboardDocumentListIcon,
  PlusCircleIcon,
  Cog6ToothIcon,
  UsersIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';
import { logoutUser } from '../redux/slices/authSlice';
import Logo from './Logo';

const NAV = {
  user: [
    { to: '/user/dashboard', label: 'Dashboard', icon: Squares2X2Icon },
    { to: '/user/my-reports', label: 'My Reports', icon: ClipboardDocumentListIcon },
    { to: '/user/new-report', label: 'New Report', icon: PlusCircleIcon },
    { to: '/user/settings', label: 'Settings', icon: Cog6ToothIcon }
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: Squares2X2Icon },
    { to: '/admin/reports', label: 'Reports', icon: ClipboardDocumentListIcon },
    { to: '/admin/users', label: 'Users', icon: UsersIcon },
    { to: '/admin/settings', label: 'Settings', icon: Cog6ToothIcon }
  ]
};

const Avatar = ({ user }) =>
  user?.avatar && !user.avatar.includes('YOUR_CLOUD_NAME') ? (
    <img src={user.avatar} alt="" className="h-10 w-10 rounded-full object-cover ring-2 ring-white/20" />
  ) : (
    <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-sm font-bold text-white ring-2 ring-white/20">
      {(user?.name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );

// Shared app shell for the signed-in areas. Pages render inside <Outlet />, so they
// should NOT add their own sidebar, min-h-screen or page background.
const AppLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [open, setOpen] = useState(false);
  const role = user?.role === 'admin' ? 'admin' : 'user';
  const profilePath = role === 'admin' ? '/admin/profile' : '/user/profile';

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link to={`/${role}/dashboard`} onClick={() => setOpen(false)}><Logo light /></Link>
        <button className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>

      {role === 'admin' && <p className="px-5 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Admin console</p>}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {NAV[role].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link to={profilePath} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-white/5">
          <Avatar user={user} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white">{user?.name || 'Account'}</span>
            <span className="block truncate text-xs text-slate-400">{user?.email}</span>
          </span>
        </Link>
        <button onClick={handleLogout} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white">
          <ArrowLeftOnRectangleIcon className="h-5 w-5" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:block lg:w-64">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-pop">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Open menu">
            <Bars3Icon className="h-6 w-6" />
          </button>
          <Logo size="md" />
          <Link to={profilePath} className="rounded-full p-1 text-slate-500" aria-label="Profile"><UserCircleIcon className="h-7 w-7" /></Link>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
