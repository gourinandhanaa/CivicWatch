import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LockClosedIcon, ChevronRightIcon, MoonIcon } from '@heroicons/react/24/outline';
import PageHeader from '../../components/PageHeader';

const AdminSettings = () => {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="System Settings" subtitle="Manage your admin account and preferences." />

      <div className="space-y-6">
        <section className="card card-pad" aria-labelledby="acct-settings">
          <h2 id="acct-settings" className="mb-4 text-base font-semibold">Account Settings</h2>
          <button
            type="button"
            onClick={() => navigate('/change-password')}
            className="flex w-full items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-brand-300 hover:bg-brand-50/40"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
              <LockClosedIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-medium text-slate-900">Change Password</span>
              <span className="block text-sm text-slate-500">Update admin password</span>
            </span>
            <ChevronRightIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </button>
        </section>

        <section className="card card-pad" aria-labelledby="prefs">
          <h2 id="prefs" className="mb-4 text-base font-semibold">Preferences</h2>
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600">
              <MoonIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">Dark Mode</p>
              <p className="text-sm text-slate-500">Toggle dark theme</p>
            </div>
            <button type="button" role="switch" aria-checked="false" className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-200 transition">
              <span className="sr-only">Enable dark mode</span>
              <span className="inline-block h-4 w-4 translate-x-1 transform rounded-full bg-white shadow" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminSettings;
