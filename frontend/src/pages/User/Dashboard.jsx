import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserStats, fetchMyReports } from '../../redux/slices/userSlice';
import DashboardCard from '../../components/DashboardCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useNavigate } from 'react-router-dom';
import {
  DocumentDuplicateIcon,
  ClockIcon,
  CheckBadgeIcon,
  PlusIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const UserDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { stats, loading, myReports } = useSelector((state) => state.user);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchUserStats());
    dispatch(fetchMyReports());
  }, [dispatch]);

  // Sort recent activity by creation date descending
  const sortedReports = [...myReports].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  const recent = sortedReports.slice(0, 5);

  const newReportButton = (
    <button type="button" onClick={() => navigate('/user/new-report')} className="btn-primary">
      <PlusIcon className="h-5 w-5" />
      Report an issue
    </button>
  );

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}`}
        subtitle="Here's a quick look at your community reports."
        actions={newReportButton}
      />

      {loading ? (
        <div className="py-24">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DashboardCard
              title="Reports Submitted"
              value={stats?.reportsSubmitted ?? 0}
              icon={<DocumentDuplicateIcon />}
              color="blue"
              description="Total reports you've submitted"
            />
            <DashboardCard
              title="Pending Reports"
              value={stats?.reportsPending ?? 0}
              icon={<ClockIcon />}
              color="amber"
              description="Reports awaiting resolution"
            />
            <DashboardCard
              title="Resolved Reports"
              value={stats?.reportsResolved ?? 0}
              icon={<CheckBadgeIcon />}
              color="emerald"
              description="Successfully resolved cases"
            />
          </div>

          <section className="mt-10" aria-labelledby="recent-activity">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="recent-activity" className="text-lg font-semibold">
                Recent activity
              </h2>
              {recent.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/user/my-reports')}
                  className="btn-ghost btn-sm"
                >
                  View all
                </button>
              )}
            </div>

            {recent.length === 0 ? (
              <EmptyState
                icon={<DocumentTextIcon className="h-7 w-7" />}
                title="No activity yet"
                message="Spotted a pothole, broken light or overflowing bin? Create your first report and help your community."
                action={newReportButton}
              />
            ) : (
              <div className="card card-pad">
                <ol className="relative space-y-6 border-l border-slate-200 pl-8">
                  {recent.map((report) => (
                    <li key={report._id} className="relative">
                      <span className="absolute -left-[3.05rem] grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-600 ring-4 ring-white">
                        <DocumentTextIcon className="h-5 w-5" />
                      </span>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-800">
                            You submitted &ldquo;{report.title}&rdquo;
                          </p>
                          <p
                            className="mt-0.5 text-xs text-slate-500"
                            title={new Date(report.createdAt).toLocaleString()}
                          >
                            {formatDate(report.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={report.status} />
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
};

export default UserDashboard;
