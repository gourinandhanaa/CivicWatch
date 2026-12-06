import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ExclamationCircleIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { loginUser, clearError, resendVerificationEmail } from '../../redux/slices/authSlice';
import AuthShell from '../../components/AuthShell';
import PasswordInput from '../../components/PasswordInput';
import Spinner from '../../components/Spinner';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showResend, setShowResend] = useState(false);
  const [resendMessage, setResendMessage] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { error, isAuthenticated, isLoading, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: null });
    setResendMessage(null);
    setShowResend(false);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email address';
    if (!formData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const result = await dispatch(loginUser(formData));
    if (loginUser.rejected.match(result)) {
      const msg = String(result.payload || result.error?.message || '').toLowerCase();
      if (msg.includes('verify')) setShowResend(true);
    }
  };

  const handleResend = async () => {
    const { email } = formData;
    if (!email) return setResendMessage({ ok: false, text: 'Enter your email above first.' });

    const result = await dispatch(resendVerificationEmail(email));
    setResendMessage(
      resendVerificationEmail.fulfilled.match(result)
        ? { ok: true, text: 'Verification email sent. Check your inbox.' }
        : { ok: false, text: 'Could not resend. Try again later.' }
    );
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to report issues and track their progress."
      footer={
        <>
          New to CivicWatch?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">Create an account</Link>
        </>
      }
    >
      {error && (
        <div className="alert-error mb-5" role="alert">
          <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showResend && (
        <div className="alert-info mb-5">
          <div>
            Haven't verified your email yet?{' '}
            <button type="button" onClick={handleResend} className="font-semibold underline">Resend verification email</button>
            {resendMessage && (
              <p className={`mt-1 flex items-center gap-1 ${resendMessage.ok ? 'text-emerald-700' : 'text-red-700'}`}>
                {resendMessage.ok && <CheckCircleIcon className="h-4 w-4" />}
                {resendMessage.text}
              </p>
            )}
          </div>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input
            id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com"
            value={formData.email} onChange={handleChange}
            className={`input ${errors.email ? 'input-error' : ''}`}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
            <Link to="/forgot-password" className="text-sm font-medium text-brand-600 hover:text-brand-700">Forgot password?</Link>
          </div>
          <PasswordInput
            id="password" name="password" autoComplete="current-password" placeholder="Enter your password"
            value={formData.password} onChange={handleChange} hasError={!!errors.password}
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3">
          {isLoading ? (<><Spinner /> Signing in…</>) : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}

export default Login;
