import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateProfile, loadUser } from '../../redux/slices/authSlice';
import {
  PencilIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  CalendarIcon,
  UserIcon,
  XMarkIcon,
  CheckIcon,
  CameraIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';

const hasAvatar = (src) => Boolean(src) && !String(src).includes('YOUR_CLOUD_NAME');

const InfoRow = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3">
    {Icon && <Icon className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />}
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-0.5 text-sm font-medium text-slate-900">{children}</div>
    </div>
  </div>
);

const ProfilePage = () => {
  const { user, loading } = useSelector((state) => state.auth);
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
        email: user.email || ''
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
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('email', formData.email);
    if (avatarFile) formDataToSend.append('avatar', avatarFile);

    try {
      const result = await dispatch(updateProfile(formDataToSend));
      if (updateProfile.fulfilled.match(result)) {
        setIsEditing(false);
        dispatch(loadUser());
      } else {
        console.error('Update failed:', result.payload);
      }
    } catch (err) {
      console.error('Error submitting form:', err);
    }
  };

  if (!user) return <LoadingSpinner size="lg" centered />;

  const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase();

  const actions = isEditing ? (
    <>
      <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary">
        <XMarkIcon className="h-4 w-4" />
        Cancel
      </button>
      <button type="submit" form="profile-form" disabled={loading} className="btn-primary">
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Saving...
          </>
        ) : (
          <>
            <CheckIcon className="h-4 w-4" />
            Save
          </>
        )}
      </button>
    </>
  ) : (
    <button type="button" onClick={() => setIsEditing(true)} className="btn-primary">
      <PencilIcon className="h-4 w-4" />
      Edit profile
    </button>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Profile" subtitle="Manage your personal information." actions={actions} />

      <form id="profile-form" onSubmit={handleSubmit}>
        {/* Header card */}
        <div className="card overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-brand-600 to-brand-400 sm:h-28" />
          <div className="card-pad -mt-12 flex flex-col gap-4 pt-0 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
              {hasAvatar(avatarPreview) ? (
                <img
                  src={avatarPreview}
                  alt={`${user.name}'s avatar`}
                  className="h-full w-full rounded-full border-4 border-white object-cover shadow-card"
                />
              ) : (
                <div
                  className="grid h-full w-full place-items-center rounded-full border-4 border-white bg-brand-100 text-4xl font-bold text-brand-700 shadow-card"
                  aria-label="Avatar placeholder"
                >
                  {initial}
                </div>
              )}
              {isEditing && (
                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-brand-600 shadow transition hover:bg-slate-50 focus-within:ring-2 focus-within:ring-brand-500"
                  title="Change photo"
                >
                  <CameraIcon className="h-5 w-5" />
                  <span className="sr-only">Change profile photo</span>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                  />
                </label>
              )}
            </div>
            <div className="min-w-0 sm:pb-1">
              <h2 className="truncate text-xl font-bold sm:text-2xl">{user.name}</h2>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
              <div className="mt-2">
                {user.isVerified ? (
                  <span className="badge-resolved">
                    <ShieldCheckIcon className="h-4 w-4" />
                    Verified
                  </span>
                ) : (
                  <span className="badge-pending">
                    <ShieldCheckIcon className="h-4 w-4" />
                    Unverified
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Info cards */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="card card-pad" aria-labelledby="personal-heading">
            <h3 id="personal-heading" className="mb-5 text-base font-semibold">
              Personal information
            </h3>
            <div className="space-y-5">
              {isEditing ? (
                <>
                  <div>
                    <label htmlFor="name" className="label">Full name</label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="label">Email address</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>
                </>
              ) : (
                <>
                  <InfoRow icon={UserIcon} label="Full name">{user.name}</InfoRow>
                  <InfoRow icon={EnvelopeIcon} label="Email address">
                    <span className="break-all">{user.email}</span>
                  </InfoRow>
                </>
              )}
              <InfoRow icon={ShieldCheckIcon} label="Account status">
                {user.isVerified ? 'Verified' : 'Unverified'}
              </InfoRow>
            </div>
          </section>

          <section className="card card-pad" aria-labelledby="account-heading">
            <h3 id="account-heading" className="mb-5 text-base font-semibold">
              Account information
            </h3>
            <div className="space-y-5">
              <InfoRow icon={CalendarIcon} label="Member since">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Not available'}
              </InfoRow>
              <InfoRow icon={EnvelopeIcon} label="Email status">
                {user.isVerified ? 'Verified' : 'Not verified'}
              </InfoRow>
            </div>
            {!user.isVerified && (
              <button
                type="button"
                onClick={() => navigate('/verify-email')}
                className="btn-primary mt-6"
              >
                Verify email
              </button>
            )}
          </section>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
