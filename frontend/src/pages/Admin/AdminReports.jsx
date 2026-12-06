import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllReports } from '../../redux/slices/adminSlice';
import { useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import { StatusBadge, SeverityBadge } from '../../components/StatusBadge';

const AdminReports = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { reports = [], loading, count = 0, error } = useSelector((state) => state.admin);
  const { isAuthenticated, role } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role !== 'admin') {
      navigate('/user/dashboard');
      return;
    }
    dispatch(fetchAllReports({ keyword: searchTerm, page }));
  }, [dispatch, navigate, isAuthenticated, role, searchTerm, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    dispatch(fetchAllReports({ keyword: searchTerm, page: 1 }));
  };

  return (
    <>
      <PageHeader
        title="Manage Reports"
        subtitle="Search, review and update community issue reports."
      />

      <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-3 sm:flex-row" role="search">
        <div className="relative flex-1">
          <label htmlFor="report-search" className="sr-only">Search reports</label>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="report-search"
            type="text"
            placeholder="Search by title or pincode"
            className="input pl-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner size="lg" centered />
      ) : error ? (
        <div className="alert-error" role="alert">{error}</div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={<DocumentTextIcon className="h-7 w-7" />}
          title="No reports found"
          message="Try a different title or pincode, or check back later."
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Report</th>
                <th scope="col">Status</th>
                <th scope="col">Severity</th>
                <th scope="col">Category</th>
                <th scope="col">Location</th>
                <th scope="col">Reporters</th>
                <th scope="col">Date</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report._id}>
                  <td className="max-w-xs">
                    <p className="truncate font-medium text-slate-900">{report.title}</p>
                  </td>
                  <td><StatusBadge status={report.status || 'Pending'} /></td>
                  <td><SeverityBadge severity={report.severity} /></td>
                  <td className="whitespace-nowrap">{report.category || '—'}</td>
                  <td className="whitespace-nowrap">
                    {report.location}
                    {report.pincode ? <span className="text-slate-400"> · {report.pincode}</span> : null}
                  </td>
                  <td>{report.reporters?.length || 0}</td>
                  <td className="whitespace-nowrap">
                    {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/reports/${report._id}`)}
                      className="btn-secondary btn-sm"
                      aria-label={`View ${report.title}`}
                    >
                      <EyeIcon className="h-4 w-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {count > 2 && (
        <nav className="mt-6 flex items-center justify-between" aria-label="Pagination">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            className="btn-secondary"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Previous
          </button>
          <span className="text-sm text-slate-500">Page {page}</span>
          <button
            type="button"
            disabled={reports.length < 2}
            onClick={() => setPage((prev) => prev + 1)}
            className="btn-secondary"
          >
            Next
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </nav>
      )}
    </>
  );
};

export default AdminReports;
