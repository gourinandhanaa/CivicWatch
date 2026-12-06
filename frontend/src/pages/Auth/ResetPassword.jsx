import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeftIcon, ExclamationCircleIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import AuthShell from '../../components/AuthShell';
import PasswordInput from '../../components/PasswordInput';
import Spinner from '../../components/Spinner';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState(null); // { ok, text }
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) return setStatus({ ok: false, text: 'Password must be at least 6 characters' });
    if (password !== confirmPassword) return setStatus({ ok: false, text: 'Passwords do not match' });

    setLoading(true);
    setStatus(null);
    try {
      await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1'}/auth/password/reset/${token}`,
        { password, confirmPassword },
        { headers: { 'Content-Type': 'application/json' } }
      );
      setStatus({ ok: true, text: 'Password reset successful! Redirecting to sign in…' });
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setStatus({ ok: false, text: error.response?.data?.message || 'Password reset failed. The link may have expired.' });
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password you haven't used before."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700">
          <ArrowLeftIcon className="h-4 w-4" /> Back to sign in
        </Link>
      }
    >
      {status && (
        <div className={`${status.ok ? 'alert-success' : 'alert-error'} mb-5`} role="alert">
          {status.ok ? <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0" /> : <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="password" className="label">New password</label>
          <PasswordInput id="password" autoComplete="new-password" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <label htmlFor="confirm" className="label">Confirm new password</label>
          <PasswordInput id="confirm" autoComplete="new-password" placeholder="Re-enter the password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? (<><Spinner /> Saving…</>) : 'Reset password'}
        </button>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
