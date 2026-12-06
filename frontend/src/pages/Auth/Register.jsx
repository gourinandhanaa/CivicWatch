import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ExclamationCircleIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { registerUser, clearError, clearMessage } from '../../redux/slices/authSlice';
import AuthShell from '../../components/AuthShell';
import PasswordInput from '../../components/PasswordInput';
import Spinner from '../../components/Spinner';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const dispatch = useDispatch();

  const { error, isLoading, message } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
    dispatch(clearMessage());
  }, [dispatch]);

  useEffect(() => {
    setApiError(error || '');
  }, [error]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Enter a valid email address';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'Use at least 6 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!agree) e.agree = 'Please accept the terms to continue';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validateForm()) return;
    // Start each attempt clean so an old error never sits next to a new success message
    setApiError('');
    dispatch(clearError());
    dispatch(clearMessage());
    try {
      await dispatch(registerUser({ name: formData.name, email: formData.email, password: formData.password }));
    } catch (err) {
      setApiError(err.message || 'Unexpected error occurred');
    }
  };

  const strength = (() => {
    const p = formData.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['bg-slate-200', 'bg-red-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'][strength];

  const field = (id, label, type = 'text', placeholder = '', autoComplete) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input
        id={id} name={id} type={type} placeholder={placeholder} autoComplete={autoComplete}
        value={formData[id]} onChange={handleChange}
        className={`input ${errors[id] ? 'input-error' : ''}`}
      />
      {errors[id] && <p className="field-error">{errors[id]}</p>}
    </div>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join your neighbours in making the community better."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
        </>
      }
    >
      {message && (
        <div className="alert-success mb-5" role="status">
          <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{message}. Please check your email to verify your account.</span>
        </div>
      )}
      {apiError && (
        <div className="alert-error mb-5" role="alert">
          <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {field('name', 'Full name', 'text', 'Your full name', 'name')}
        {field('email', 'Email address', 'email', 'you@example.com', 'email')}

        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput
            id="password" name="password" autoComplete="new-password" placeholder="At least 6 characters"
            value={formData.password} onChange={handleChange} hasError={!!errors.password}
          />
          {formData.password && (
            <div className="mt-2 flex items-center gap-3">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? strengthColor : 'bg-slate-200'}`} />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500">{strengthLabel}</span>
            </div>
          )}
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="label">Confirm password</label>
          <PasswordInput
            id="confirmPassword" name="confirmPassword" autoComplete="new-password" placeholder="Re-enter your password"
            value={formData.confirmPassword} onChange={handleChange} hasError={!!errors.confirmPassword}
          />
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-sm text-slate-600">
            <input
              type="checkbox" checked={agree}
              onChange={(e) => { setAgree(e.target.checked); if (errors.agree) setErrors((p) => ({ ...p, agree: null })); }}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>I agree to the <span className="font-medium text-brand-600">Terms</span> and <span className="font-medium text-brand-600">Privacy Policy</span></span>
          </label>
          {errors.agree && <p className="field-error">{errors.agree}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3">
          {isLoading ? (<><Spinner /> Creating account…</>) : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}

export default Register;
