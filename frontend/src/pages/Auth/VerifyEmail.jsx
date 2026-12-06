import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Logo from '../../components/Logo';
import axios from 'axios';
import { FiCheckCircle, FiXCircle, FiLoader, FiMail } from 'react-icons/fi';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState({
    loading: true,
    success: null,
    message: 'Verifying your email...',
    email: searchParams.get('email') || ''
  });

  useEffect(() => {
    const verifyEmailToken = async () => {
      const token = searchParams.get('token');
      const email = searchParams.get('email');

      if (!token || !email) {
        setStatus({
          loading: false,
          success: false,
          message: 'Invalid verification link. Please check your email for the complete link.',
          email
        });
        return;
      }

      try {
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';
        await axios.get(`${baseUrl}/auth/verify-email`, {
          params: { token, email }
        });

        setStatus({
          loading: false,
          success: true,
          message: 'Verification completed. You can now sign in.',
          email
        });
      } catch (error) {
        console.error('Verification error:', error);

        let errorMessage = 'Verification failed. The token may be invalid or expired.';
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }

        setStatus({
          loading: false,
          success: false,
          message: errorMessage,
          email
        });
      }
    };

    verifyEmailToken();
  }, [searchParams]);

  const tone = status.loading
    ? { ring: 'bg-brand-50 text-brand-600', title: 'Verifying your email…' }
    : status.success
    ? { ring: 'bg-emerald-50 text-emerald-600', title: 'Email verified' }
    : { ring: 'bg-red-50 text-red-600', title: 'Verification failed' };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-brand-50 via-white to-slate-100 px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <Link to="/" className="mb-8 flex justify-center"><Logo /></Link>
        <div className="card card-pad text-center sm:p-10">
          <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${tone.ring}`}>
            {status.loading ? <FiLoader className="animate-spin" size={30} /> : status.success ? <FiCheckCircle size={30} /> : <FiXCircle size={30} />}
          </div>
          <h1 className="mt-6 text-2xl font-bold">{tone.title}</h1>
          <p className="mt-2 text-slate-500">{status.message}</p>
          {status.email && (
            <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
              <FiMail size={14} /> {status.email}
            </p>
          )}
          {!status.loading && (
            <div className="mt-8">
              <Link to={status.success ? '/login' : '/register'} className="btn-primary w-full py-3">
                {status.success ? 'Continue to sign in' : 'Back to sign up'}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
