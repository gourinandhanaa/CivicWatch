import { Link, useNavigate } from 'react-router-dom';
import { ShieldExclamationIcon } from '@heroicons/react/24/outline';
import Logo from '../components/Logo';

const NotAuthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <Link to="/" className="mb-8" aria-label="CivicWatch home">
        <Logo size="lg" />
      </Link>
      <div className="card card-pad w-full max-w-md text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
          <ShieldExclamationIcon className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-red-600">403</p>
        <h1 className="mt-1 text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-500">You don't have permission to access this page.</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" onClick={() => navigate('/')} className="btn-primary">
            Return to Home
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotAuthorized;
