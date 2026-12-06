import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  PencilIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  CalendarIcon,
  UserIcon,
  Cog6ToothIcon,
  XMarkIcon,
  CheckIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import { updateProfile, loadUser } from '../../redux/slices/authSlice';

const AdminProfilePage = () => {
  const { user, isLoading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
      setAvatarPreview(user.avatar || '');
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
      setAvatarFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('email', formData.email);
    if (avatarFile) payload.append('avatar', avatarFile);

    const result = await dispatch(updateProfile(payload));
    if (updateProfile.fulfilled.match(result)) {
      dispatch(loadUser());
      setIsEditing(false);
    } else {
      console.error('❌ Profile update failed:', result.payload);
    }
  };

  if (!user) return <LoadingSpinner size="lg" centered />;

  const Row = ({ label, children }) => (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-900">{children}</dd>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="My Profile"
        subtitle="Manage your administrator account details."
        actions={
          isEditing ? (
            <>
              <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary">
                <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                Cancel
              </button>
              <button type="submit" form="admin-profile-form" disabled={isLoading} className="btn-primary">
                {isLoading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckIcon className="h-4 w-4" aria-hidden="true" />
                    Save
                  </>
                )}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setIsEditing(true)} className="btn-primary">
              <PencilIcon className="h-4 w-4" aria-hidden="true" />
              Edit Profile
            </button>
          )
        }
      />

      <form id="admin-profile-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="card card-pad flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <div className="relative shrink-0">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Admin" className="h-24 w-24 rounded-full object-cover ring-4 ring-brand-100" />
            ) : (
              <span className="grid h-24 w-24 place-items-center rounded-full bg-brand-100 text-3xl font-bold text-brand-700 ring-4 ring-brand-50" aria-hidden="true">
                {(user.name || '?').charAt(0).toUpperCase()}
              </span>
            )}
            {isEditing && (
              <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white text-brand-600 shadow-card ring-1 ring-slate-200 hover:bg-slate-50">
                <PhotoIcon className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Change avatar</span>
                <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            )}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="badge-progress">
                <ShieldCheckIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Administrator
              </span>
              <span className={user.isVerified ? 'badge-resolved' : 'badge-pending'}>
                {user.isVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="card card-pad" aria-labelledby="personal-info">
            <h3 id="personal-info" className="mb-5 flex items-center gap-2 text-base font-semibold">
              <UserIcon className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Personal Information
            </h3>
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="profile-name" className="label">Full Name</label>
                  <input id="profile-name" name="name" value={formData.name} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label htmlFor="profile-email" className="label">Email Address</label>
                  <input id="profile-email" name="email" type="email" value={formData.email} onChange={handleChange} className="input" />
                </div>
              </div>
            ) : (
              <dl className="space-y-4">
                <Row label="Full Name">{user.name}</Row>
                <Row label="Email Address">{user.email}</Row>
              </dl>
            )}
            <dl className="mt-4">
              <Row label="Account Status">
                <span className={`h-2 w-2 rounded-full ${user.isVerified ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {user.isVerified ? 'Verified' : 'Unverified'}
              </Row>
            </dl>
          </section>

          <section className="card card-pad" aria-labelledby="account-info">
            <h3 id="account-info" className="mb-5 flex items-center gap-2 text-base font-semibold">
              <Cog6ToothIcon className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Account Information
            </h3>
            <dl className="space-y-4">
              <Row label="Admin Since">
                <CalendarIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </Row>
              <Row label="Email Status">
                <EnvelopeIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {user.isVerified ? 'Verified' : 'Not Verified'}
              </Row>
              <Row label="Account Role">
                <ShieldCheckIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Administrator
              </Row>
            </dl>
          </section>
        </div>

        {!user.isVerified && (
          <div className="alert-info items-center justify-between">
            <span>Your email address is not verified yet.</span>
            <button type="button" onClick={() => navigate('/admin/verify-email')} className="btn-primary btn-sm">
              Verify Email
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default AdminProfilePage;
