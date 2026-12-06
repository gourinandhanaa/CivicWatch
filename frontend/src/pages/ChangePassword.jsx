import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { changePassword } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageHeader from '../components/PageHeader';

const ChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    try {
      const res = await dispatch(changePassword({ oldPassword, newPassword }));
      if (res.meta.requestStatus === 'fulfilled') {
        toast.success('Password changed successfully');
        navigate(-1); // Go back
      } else {
        toast.error(res.payload || 'Failed to change password');
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Change Password" subtitle="Choose a strong password you don't use elsewhere." />

      <form onSubmit={handleSubmit} className="card card-pad space-y-5" noValidate={false}>
        <div>
          <label htmlFor="old-password" className="label">Old Password</label>
          <input
            id="old-password"
            type="password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
            className="input"
            placeholder="Enter old password"
          />
        </div>
        <div>
          <label htmlFor="new-password" className="label">New Password</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="input"
            placeholder="Enter new password"
          />
        </div>
        <div>
          <label htmlFor="confirm-password" className="label">Confirm New Password</label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            aria-invalid={mismatch}
            aria-describedby={mismatch ? 'confirm-error' : undefined}
            className={`input ${mismatch ? 'input-error' : ''}`}
            placeholder="Confirm new password"
          />
          {mismatch && <p id="confirm-error" className="field-error">New passwords do not match</p>}
        </div>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Changing...' : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
