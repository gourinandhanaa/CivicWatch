import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createNewReport } from '../../redux/slices/userSlice';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import PageHeader from '../../components/PageHeader';
import { CloudArrowUpIcon, MapPinIcon, XMarkIcon } from '@heroicons/react/24/outline';

const MAX_IMAGES = 5;
const MAX_DESC = 500;
const SEVERITY_LABELS = { 1: 'Low', 2: 'Minor', 3: 'Medium', 4: 'High', 5: 'Critical' };

const NewReport = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.user);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    pincode: '',
    category: 'Other',
    severity: 3,
    reporterName: user?.name || '',
    reporterMobile: user?.mobile || '',
    images: []
  });

  const [previewImages, setPreviewImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === 'severity' ? Number(value) : value
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const addFiles = (incoming) => {
    const files = incoming.filter((f) => f.type.startsWith('image/'));
    const room = MAX_IMAGES - formData.images.length;
    if (files.length > room) {
      toast.info(`You can upload up to ${MAX_IMAGES} photos`);
    }
    const accepted = files.slice(0, Math.max(room, 0));
    if (accepted.length === 0) return;
    const previews = accepted.map((file) => URL.createObjectURL(file));
    setPreviewImages((prev) => [...prev, ...previews]);
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...accepted]
    }));
  };

  const handleImageChange = (e) => {
    addFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(previewImages[index]);
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const validate = () => {
    const next = {};
    if (!formData.title.trim()) next.title = 'Please enter a title';
    if (!formData.description.trim()) next.description = 'Please describe the issue';
    if (!formData.location.trim()) next.location = 'Please enter the location';
    if (!formData.pincode.trim()) next.pincode = 'Please enter the pincode';
    if (!formData.reporterName.trim()) next.reporterName = 'Please enter your name';
    if (!formData.reporterMobile.trim()) next.reporterMobile = 'Please enter your mobile number';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('location', formData.location);
    formDataToSend.append('pincode', formData.pincode);
    formDataToSend.append('category', formData.category);
    formDataToSend.append('severity', formData.severity);
    formDataToSend.append('reporterName', formData.reporterName);
    formDataToSend.append('reporterMobile', formData.reporterMobile);

    formData.images.forEach((image) => {
      formDataToSend.append('images', image);
    });

    dispatch(createNewReport(formDataToSend))
      .unwrap()
      .then(() => {
        toast.success('✅ Report submitted successfully!');
        navigate('/user/my-reports');
      })
      .catch((error) => {
        toast.error('❌ Failed to submit report. Please try again.');
        console.error('Error creating report:', error);
      });
  };

  const inputCls = (name) => `input ${errors[name] ? 'input-error' : ''}`;
  const errProps = (name) =>
    errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {};
  const FieldError = ({ name }) =>
    errors[name] ? (
      <p id={`${name}-error`} className="field-error" role="alert">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Report a new issue"
        subtitle="Help improve your community by reporting issues you encounter."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Details */}
        <section className="card card-pad" aria-labelledby="details-heading">
          <h2 id="details-heading" className="text-lg font-semibold">Details</h2>
          <p className="mt-1 text-sm text-slate-500">What is the problem?</p>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="label">Issue title</label>
              <input
                type="text"
                name="title"
                id="title"
                placeholder="e.g. Large pothole on Main Street"
                value={formData.title}
                onChange={handleChange}
                className={inputCls('title')}
                {...errProps('title')}
              />
              <FieldError name="title" />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="category" className="label">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input"
              >
                <option value="Road">Road</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Electricity">Electricity</option>
                <option value="Water">Water</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="label">Severity</legend>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer">
                    <input
                      type="radio"
                      name="severity"
                      value={n}
                      checked={formData.severity === n}
                      onChange={handleChange}
                      className="peer sr-only"
                    />
                    <span className="flex flex-col items-center rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2">
                      {n}
                      <span className="text-[10px] font-medium opacity-80">{SEVERITY_LABELS[n]}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="sm:col-span-2">
              <label htmlFor="description" className="label">Description</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                maxLength={MAX_DESC}
                placeholder="Describe the issue in as much detail as you can"
                value={formData.description}
                onChange={handleChange}
                className={inputCls('description')}
                {...errProps('description')}
              />
              <div className="flex items-start justify-between">
                <FieldError name="description" />
                <span className="ml-auto mt-1.5 text-xs text-slate-400">
                  {formData.description.length}/{MAX_DESC}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="card card-pad" aria-labelledby="location-heading">
          <h2 id="location-heading" className="text-lg font-semibold">Location</h2>
          <p className="mt-1 text-sm text-slate-500">Where is it happening?</p>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="location" className="label">Location</label>
              <div className="relative">
                <MapPinIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="location"
                  id="location"
                  placeholder="Street, area or landmark"
                  value={formData.location}
                  onChange={handleChange}
                  className={`${inputCls('location')} pl-10`}
                  {...errProps('location')}
                />
              </div>
              <FieldError name="location" />
            </div>
            <div>
              <label htmlFor="pincode" className="label">Pincode</label>
              <input
                type="text"
                name="pincode"
                id="pincode"
                inputMode="numeric"
                value={formData.pincode}
                onChange={handleChange}
                className={inputCls('pincode')}
                {...errProps('pincode')}
              />
              <FieldError name="pincode" />
            </div>
          </div>
        </section>

        {/* Reporter contact */}
        <section className="card card-pad" aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-lg font-semibold">Reporter contact</h2>
          <p className="mt-1 text-sm text-slate-500">How can authorities reach you?</p>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="reporterName" className="label">Your name</label>
              <input
                type="text"
                name="reporterName"
                id="reporterName"
                value={formData.reporterName}
                onChange={handleChange}
                className={inputCls('reporterName')}
                {...errProps('reporterName')}
              />
              <FieldError name="reporterName" />
            </div>
            <div>
              <label htmlFor="reporterMobile" className="label">Mobile number</label>
              <input
                type="tel"
                name="reporterMobile"
                id="reporterMobile"
                value={formData.reporterMobile}
                onChange={handleChange}
                className={inputCls('reporterMobile')}
                {...errProps('reporterMobile')}
              />
              <FieldError name="reporterMobile" />
            </div>
          </div>
        </section>

        {/* Photos */}
        <section className="card card-pad" aria-labelledby="photos-heading">
          <h2 id="photos-heading" className="text-lg font-semibold">Photos</h2>
          <p className="mt-1 text-sm text-slate-500">
            Optional. Add up to {MAX_IMAGES} photos ({formData.images.length}/{MAX_IMAGES}).
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`mt-5 flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
              dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-slate-50/50'
            }`}
          >
            <CloudArrowUpIcon className="h-9 w-9 text-slate-400" />
            <div className="mt-2 text-sm text-slate-600">
              <button
                type="button"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                disabled={formData.images.length >= MAX_IMAGES}
                className="font-semibold text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                Upload files
              </button>{' '}
              or drag and drop
            </div>
            <p className="mt-1 text-xs text-slate-400">PNG, JPG, GIF up to 10MB</p>
            <input
              ref={fileInputRef}
              id="file-upload"
              name="file-upload"
              type="file"
              className="sr-only"
              multiple
              onChange={handleImageChange}
              accept="image/*"
              tabIndex={-1}
              aria-label="Upload images"
            />
          </div>

          {previewImages.length > 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {previewImages.map((preview, index) => (
                <li key={preview} className="relative aspect-square overflow-hidden rounded-xl border border-slate-200">
                  <img src={preview} alt={`Preview ${index + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-slate-900/70 text-white transition hover:bg-red-600"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/user/my-reports')} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
            {loading ? 'Submitting...' : 'Submit report'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewReport;
