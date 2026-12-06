import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getSingleIssue, updateIssue } from '../../redux/slices/adminSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import { StatusBadge, SeverityBadge } from '../../components/StatusBadge';
import {
  CheckCircleIcon,
  ClockIcon,
  ArrowLeftIcon,
  MapPinIcon,
  UserIcon,
  PhoneIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const AdminReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { reports, loading, error } = useSelector((state) => state.admin);
  const report = reports.find(r => r._id === id);

  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    dispatch(getSingleIssue(id));
  }, [dispatch, id]);

  const handleStatusToggle = async () => {
    try {
      setStatusUpdating(true);
      const updatedStatus = report.status === 'Resolved' ? 'Pending' : 'Resolved';
      await dispatch(updateIssue({ id, status: updatedStatus }));
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" centered />;
  }

  if (error) {
    return <div className="alert-error" role="alert">{error}</div>;
  }

  if (!report) {
    return (
      <EmptyState
        icon={<DocumentTextIcon className="h-7 w-7" />}
        title="Report not found"
        message="This report may have been removed."
        action={<button type="button" className="btn-primary" onClick={() => navigate('/admin/reports')}>Back to reports</button>}
      />
    );
  }

  const resolved = report.status === 'Resolved';
  const reporters = report.reporters || [];

  return (
    <>
      <button type="button" onClick={() => navigate(-1)} className="btn-ghost btn-sm mb-4 -ml-3">
        <ArrowLeftIcon className="h-4 w-4" />
        Back to Reports
      </button>

      <PageHeader
        title={report.title}
        subtitle={`${report.location || ''}${report.pincode ? ` · PIN ${report.pincode}` : ''}`}
        actions={<StatusBadge status={report.status || 'Pending'} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card card-pad" aria-labelledby="details-heading">
            <h2 id="details-heading" className="text-base font-semibold text-slate-900">Details</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">{report.description}</p>
            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Location</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-slate-700">
                  <MapPinIcon className="h-4 w-4 text-slate-400" />
                  {report.location}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Pincode</dt>
                <dd className="mt-1 text-sm text-slate-700">{report.pincode}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Severity</dt>
                <dd className="mt-1"><SeverityBadge severity={report.severity} /></dd>
              </div>
            </dl>
          </section>

          {report.images?.length > 0 && (
            <section className="card card-pad" aria-labelledby="images-heading">
              <h2 id="images-heading" className="text-base font-semibold text-slate-900">Images</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {report.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img.image}
                    alt={`Issue ${idx + 1}`}
                    className="aspect-square w-full rounded-xl border border-slate-200 object-cover"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="card card-pad" aria-labelledby="status-heading">
            <h2 id="status-heading" className="text-base font-semibold text-slate-900">Status</h2>
            <div className="mt-3"><StatusBadge status={report.status || 'Pending'} /></div>
            <button
              type="button"
              onClick={handleStatusToggle}
              disabled={statusUpdating}
              className={`${resolved ? 'btn-secondary' : 'btn-primary'} mt-5 w-full`}
            >
              {resolved ? (
                <>
                  <ClockIcon className="h-5 w-5" />
                  Mark as Pending
                </>
              ) : (
                <>
                  <CheckCircleIcon className="h-5 w-5" />
                  Mark as Resolved
                </>
              )}
            </button>
          </section>

          <section className="card card-pad" aria-labelledby="reporters-heading">
            <h2 id="reporters-heading" className="text-base font-semibold text-slate-900">
              Reporters <span className="font-normal text-slate-400">({reporters.length})</span>
            </h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {reporters.map((rep, idx) => (
                <li key={idx} className="py-3 first:pt-0 last:pb-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <UserIcon className="h-4 w-4 text-slate-400" />
                    {rep.reporterName}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <PhoneIcon className="h-4 w-4 text-slate-400" />
                    {rep.reporterMobile}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
};

export default AdminReportDetails;
