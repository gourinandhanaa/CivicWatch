import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchMyReports, deleteReport } from '../../redux/slices/userSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import { StatusBadge, SeverityBadge } from '../../components/StatusBadge';
import {
  CalendarDaysIcon,
  MapPinIcon,
  TrashIcon,
  PhotoIcon,
  PlusIcon,
  UsersIcon,
  TagIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import AddReportButton from '../../components/AddReportButton';
import { toast } from 'react-toastify';

const firstImage = (report) => {
  const img = Array.isArray(report.images) ? report.images[0] : null;
  if (!img) return null;
  return typeof img === 'string' ? img : img.url || null;
};

const reporterCount = (report) => {
  if (typeof report.reporterCount === 'number') return report.reporterCount;
  if (Array.isArray(report.reporters)) return report.reporters.length;
  if (typeof report.reporters === 'number') return report.reporters;
  return 1;
};

const MyReports = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { myReports, loading } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(fetchMyReports());
  }, [dispatch]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      dispatch(deleteReport(id))
        .unwrap()
        .then(() => {
          toast.success('✅ Report deleted successfully');
          dispatch(fetchMyReports());
        })
        .catch((err) => {
          toast.error('❌ Failed to delete report');
          console.error(err);
        });
    }
  };

  const newReportButton = (
    <button type="button" onClick={() => navigate('/user/new-report')} className="btn-primary">
      <PlusIcon className="h-5 w-5" />
      New report
    </button>
  );

  return (
    <>
      <PageHeader
        title="My Reports"
        subtitle="Track every issue you've reported to your community."
        actions={newReportButton}
      />

      {loading ? (
        <div className="py-24">
          <LoadingSpinner size="lg" />
        </div>
      ) : myReports.length === 0 ? (
        <EmptyState
          icon={<DocumentTextIcon className="h-7 w-7" />}
          title="No reports yet"
          message="You haven't submitted any reports. Report your first issue to get started."
          action={newReportButton}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {myReports.map((report) => {
            const img = firstImage(report);
            return (
              <article
                key={report._id}
                className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-pop"
              >
                <div className="relative h-40 w-full bg-slate-100">
                  {img ? (
                    <img
                      src={img}
                      alt={report.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-slate-300">
                      <PhotoIcon className="h-10 w-10" aria-label="No photo" />
                    </div>
                  )}
                  <div className="absolute left-3 top-3">
                    <StatusBadge status={report.status} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 text-base font-semibold text-slate-900">{report.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{report.description}</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <SeverityBadge severity={report.severity} />
                    {report.category && (
                      <span className="badge-neutral">
                        <TagIcon className="h-3.5 w-3.5" />
                        {report.category}
                      </span>
                    )}
                  </div>

                  <dl className="mt-4 space-y-1.5 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />
                      <dd className="truncate">{report.location}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDaysIcon className="h-4 w-4 shrink-0 text-slate-400" />
                      <dd>{new Date(report.createdAt).toLocaleDateString()}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <UsersIcon className="h-4 w-4 shrink-0 text-slate-400" />
                      <dd>
                        {reporterCount(report)} reporter{reporterCount(report) === 1 ? '' : 's'}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => handleDelete(report._id)}
                      className="btn-ghost btn-sm text-red-600 hover:bg-red-50"
                      aria-label={`Delete report ${report.title}`}
                    >
                      <TrashIcon className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AddReportButton />
    </>
  );
};

export default MyReports;
