import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAdminStats } from '../../redux/slices/adminSlice';
import {
  DocumentTextIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/LoadingSpinner';
import DashboardCard from '../../components/DashboardCard';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import EmptyState from '../../components/EmptyState';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { stats = {}, loading } = useSelector((state) => state.admin);
  const { isAuthenticated, role, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated) return navigate('/login');
    if (role !== 'admin') return navigate('/user/dashboard');
    dispatch(fetchAdminStats());
  }, [dispatch, isAuthenticated, role, navigate]);

  const handleRefresh = () => dispatch(fetchAdminStats());

  if (loading) {
    return <LoadingSpinner size="lg" centered />;
  }

  const rate = Math.min(100, Math.max(0, Number(stats.resolutionRate) || 0));
  const recentUsers = stats.recentUsers || [];
  const recentReports = stats.recentReports || [];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}`}
        subtitle="Here's what's happening across CivicWatch today."
        actions={<RefreshButton onClick={handleRefresh} />}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Total Users"
          value={stats.users || 0}
          icon={<UsersIcon />}
          color="blue"
          description={`${stats.newUsersThisWeek || 0} new this week`}
        />
        <DashboardCard
          title="Total Reports"
          value={stats.reports || 0}
          icon={<DocumentTextIcon />}
          color="indigo"
          description="All issues reported"
        />
        <DashboardCard
          title="Pending Reports"
          value={stats.pendingReports || 0}
          icon={<ClockIcon />}
          color="amber"
          description="Awaiting resolution"
        />
        <DashboardCard
          title="Resolved Reports"
          value={stats.resolvedReports || 0}
          icon={<CheckCircleIcon />}
          color="emerald"
          description="Successfully closed"
        />
      </div>

      <section className="card card-pad mt-6" aria-labelledby="rate-heading">
        <div className="flex items-center justify-between">
          <h2 id="rate-heading" className="text-base font-semibold text-slate-900">Resolution rate</h2>
          <span className="text-sm font-semibold text-emerald-600">{rate}%</span>
        </div>
        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={rate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Resolution rate"
        >
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${rate}%` }} />
        </div>
        <p className="mt-2 text-sm text-slate-500">Share of all reported issues that have been resolved.</p>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card card-pad" aria-labelledby="recent-users">
          <h2 id="recent-users" className="mb-4 text-base font-semibold text-slate-900">Recent users</h2>
          {recentUsers.length === 0 ? (
            <EmptyState icon={<UsersIcon className="h-7 w-7" />} title="No new users" message="Newly registered users will appear here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentUsers.map((u, index) => (
                <li key={`user-${index}`} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                    <UsersIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">Registered {new Date(u.createdAt).toLocaleString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card card-pad" aria-labelledby="recent-reports">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="recent-reports" className="text-base font-semibold text-slate-900">Recent reports</h2>
            <button type="button" className="btn-ghost btn-sm" onClick={() => navigate('/admin/reports')}>View all</button>
          </div>
          {recentReports.length === 0 ? (
            <EmptyState icon={<DocumentTextIcon className="h-7 w-7" />} title="No recent reports" message="New issues will appear here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentReports.map((r, index) => (
                <li key={`report-${index}`} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-600">
                    <DocumentTextIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{r.title}</p>
                    <p className="text-xs text-slate-500">Reported {new Date(r.createdAt).toLocaleString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
};

export default AdminDashboard;
