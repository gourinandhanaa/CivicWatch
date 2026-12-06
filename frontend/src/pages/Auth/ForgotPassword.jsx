import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeftIcon, ExclamationCircleIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { forgotPassword } from '../../redux/slices/authSlice';
import AuthShell from '../../components/AuthShell';
import Spinner from '../../components/Spinner';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const resultAction = await dispatch(forgotPassword({ email }));
      if (forgotPassword.fulfilled.match(resultAction)) {
        setMessage('Password reset email sent. Check your inbox.');
      } else {
        setError(resultAction.payload || 'Failed to send reset email');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700">
          <ArrowLeftIcon className="h-4 w-4" /> Back to sign in
        </Link>
      }
    >
      {error && (
        <div className="alert-error mb-5" role="alert">
          <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="alert-success mb-5" role="status">
          <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input
            id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)} className="input"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? (<><Spinner /> Sending…</>) : 'Send reset link'}
        </button>
      </form>
    </AuthShell>
  );
}

export default ForgotPassword;
