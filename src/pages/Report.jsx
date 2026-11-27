import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UploadCloud,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Camera,
  Trash2,
  ArrowRight,
  Copy,
  Check,
  RefreshCw,
  AlertTriangle,
  FileText,
  ShieldAlert,
  Factory,
  Layers
} from 'lucide-react';
import Button from '../components/Button';
import { api } from '../services/api';
import { formatDateTime } from '../utils/formatters';
import './Report.css';

const CATEGORIES = [
  {
    id: 'Biomedical',
    label: 'Biomedical Waste',
    icon: ShieldAlert,
    badge: 'High Priority',
    badgeClass: 'badge-danger',
    description: 'Syringes, needles, clinical dressings, blood vials, biohazard bags, or pharmaceutical refuse.'
  },
  {
    id: 'Industrial',
    label: 'Industrial Waste',
    icon: Factory,
    badge: 'Toxic / Hazmat',
    badgeClass: 'badge-warning',
    description: 'Chemical drums, toxic sludge, metal tailings, oily effluent, or corrosive factory byproducts.'
  },
  {
    id: 'General',
    label: 'General Overflow',
    icon: Layers,
    badge: 'Community',
    badgeClass: 'badge-info',
    description: 'Major unmanaged municipal dumping, commercial food accumulation, or blocked drainage waste.'
  }
];

export default function Report() {
  // Form fields state
  const [category, setCategory] = useState('Biomedical');
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');

  // Photo state
  const [photoFile, setPhotoFile] = useState(null); // binary File object for FormData upload
  const [photoData, setPhotoData] = useState(null); // base64 string for UI preview
  const [photoName, setPhotoName] = useState('');
  const [photoSize, setPhotoSize] = useState('');

  // Geolocation state
  const [locationState, setLocationState] = useState({
    status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
    latitude: null,
    longitude: null,
    accuracy: null,
    errorMessage: ''
  });

  // UI / Submission state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [copied, setCopied] = useState(false);

  // Handle Photo selection & conversion to base64
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Please upload a valid image file (JPG, PNG, WebP).' }));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Image size exceeds 8MB. Please select a smaller photo.' }));
      return;
    }

    setPhotoFile(file);

    // Format readable file size
    const sizeInKb = (file.size / 1024).toFixed(1);
    setPhotoSize(sizeInKb > 1024 ? `${(sizeInKb / 1024).toFixed(2)} MB` : `${sizeInKb} KB`);
    setPhotoName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoData(reader.result);
      setErrors((prev) => ({ ...prev, photo: null }));
    };
    reader.onerror = () => {
      setErrors((prev) => ({ ...prev, photo: 'Failed to read image file. Please try again.' }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoData(null);
    setPhotoName('');
    setPhotoSize('');
  };

  // Real browser geolocation acquisition
  const handleGetLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationState({
        status: 'error',
        latitude: null,
        longitude: null,
        accuracy: null,
        errorMessage: 'Geolocation is not supported by your current browser.'
      });
      return;
    }

    setLocationState({
      status: 'loading',
      latitude: null,
      longitude: null,
      accuracy: null,
      errorMessage: ''
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationState({
          status: 'success',
          latitude: parseFloat(position.coords.latitude.toFixed(6)),
          longitude: parseFloat(position.coords.longitude.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy),
          errorMessage: ''
        });
        setErrors((prev) => ({ ...prev, location: null }));
      },
      (error) => {
        let message = 'Unable to retrieve location coordinates.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location access permission was denied in your browser. You can still provide detailed landmark notes below.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location information is currently unavailable from your device network or GPS.';
            break;
          case error.TIMEOUT:
            message = 'The location request timed out. Please click "Get My Location" again.';
            break;
          default:
            message = error.message || 'An unexpected error occurred while obtaining coordinates.';
        }
        setLocationState({
          status: 'error',
          latitude: null,
          longitude: null,
          accuracy: null,
          errorMessage: message
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      }
    );
  };

  // Form Validation
  const validateForm = () => {
    const newErrors = {};

    if (!category) {
      newErrors.category = 'Please select a waste category.';
    }

    if (!description.trim()) {
      newErrors.description = 'Please describe the waste site and hazard condition.';
    } else if (description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters long.';
    }

    if (!photoData) {
      newErrors.photo = 'A photograph of the waste is required as visual evidence.';
    }

    // Require either location coordinates or landmark description
    if (locationState.status !== 'success' && !landmark.trim()) {
      newErrors.location = 'Please either capture device location or provide landmark details.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, submit: null }));

    try {
      const formData = new FormData();
      formData.append('category', category.toUpperCase());
      formData.append('description', description.trim());
      if (landmark.trim()) {
        formData.append('address', landmark.trim());
      }
      if (
        locationState.status === 'success' &&
        locationState.latitude !== null &&
        locationState.longitude !== null
      ) {
        formData.append('latitude', locationState.latitude);
        formData.append('longitude', locationState.longitude);
      }
      if (photoFile) {
        formData.append('image', photoFile);
      }

      const response = await api.complaints.create(formData);
      const created = response.complaint || response;

      setSubmittedComplaint(created);
      setIsSubmitting(false);
      window.scrollTo({ top: 100, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to submit complaint:', err);
      setIsSubmitting(false);
      setErrors((prev) => ({
        ...prev,
        submit: err.message || 'Failed to submit complaint to the server. Please check your connection and try again.'
      }));
    }
  };

  // Reset form to file another report
  const handleResetForm = () => {
    setCategory('Biomedical');
    setDescription('');
    setLandmark('');
    setPhotoFile(null);
    setPhotoData(null);
    setPhotoName('');
    setPhotoSize('');
    setLocationState({
      status: 'idle',
      latitude: null,
      longitude: null,
      accuracy: null,
      errorMessage: ''
    });
    setErrors({});
    setSubmittedComplaint(null);
    setCopied(false);
  };

  const handleCopyId = () => {
    const idToCopy = submittedComplaint?.complaintId || submittedComplaint?.id;
    if (idToCopy) {
      navigator.clipboard.writeText(idToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Render SUCCESS STATE
  if (submittedComplaint) {
    const displayId = submittedComplaint.complaintId || submittedComplaint.id || submittedComplaint._id;
    return (
      <div className="report-page">
        <div className="container report-container">
          <div className="report-success-card">
            <div className="success-icon-wrapper">
              <CheckCircle2 size={54} className="success-icon" />
            </div>

            <span className="success-tag">Report Successfully Submitted</span>
            <h1 className="success-title">Your Complaint Has Been Logged</h1>
            <p className="success-subtitle">
              Thank you for taking civic responsibility. Your photographic evidence and location report have been securely recorded.
            </p>

            <div className="complaint-id-box">
              <span className="complaint-id-label">Official Complaint ID:</span>
              <div className="complaint-id-display">
                <span className="complaint-id-code">{displayId}</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={handleCopyId}
                  title="Copy Complaint ID"
                >
                  {copied ? <Check size={18} className="copy-check" /> : <Copy size={18} />}
                  <span>{copied ? 'Copied' : 'Copy ID'}</span>
                </button>
              </div>
            </div>

            <div className="success-summary-grid">
              <div className="summary-item">
                <span className="summary-label">Waste Category</span>
                <span className="summary-value category-badge">
                  {submittedComplaint.category}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Initial Status</span>
                <span className="summary-value status-badge-pending">
                  {submittedComplaint.status}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Captured Location</span>
                <span className="summary-value">
                  {submittedComplaint.latitude && submittedComplaint.longitude
                    ? `${submittedComplaint.latitude}°, ${submittedComplaint.longitude}°`
                    : submittedComplaint.address || submittedComplaint.landmark || 'Location Provided'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Submitted On</span>
                <span className="summary-value">
                  {formatDateTime(submittedComplaint.createdAt || Date.now())}
                </span>
              </div>
            </div>

            <div className="success-instructions">
              <AlertCircle size={20} className="info-icon" />
              <p>
                <strong>What happens next?</strong> Municipal health and pollution control authorities review the photographic proof and location coordinates. Once verified, a specialized field sanitation team is assigned to contain and remediate the waste.
              </p>
            </div>

            <div className="success-actions">
              <Button
                to={`/track?id=${displayId}`}
                variant="primary"
                size="lg"
                icon={<ArrowRight size={18} />}
                iconPosition="right"
              >
                Track This Complaint
              </Button>
              <Button to="/citizen/dashboard" variant="outline" size="lg">
                View on Citizen Dashboard
              </Button>
              <Button
                type="button"
                variant="text"
                size="md"
                onClick={handleResetForm}
                icon={<RefreshCw size={16} />}
              >
                Report Another Waste Site
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render FORM STATE
  return (
    <div className="report-page">
      <div className="container report-container">
        {/* Header */}
        <div className="report-header">
          <div className="report-badge">
            <Camera size={16} />
            <span>Citizen Waste Reporting</span>
          </div>
          <h1 className="report-title">Report Improperly Disposed Waste</h1>
          <p className="report-subtitle">
            Upload photographic evidence and capture your device coordinates to alert municipal authorities for prompt hazardous waste containment and remediation.
          </p>
        </div>

        {errors.submit && (
          <div className="form-alert alert-danger" role="alert">
            <AlertCircle size={20} />
            <span>{errors.submit}</span>
          </div>
        )}

        <form className="report-form-card" onSubmit={handleSubmit} noValidate>
          {/* SECTION 1: Waste Category */}
          <section className="form-section">
            <div className="section-header">
              <span className="section-number">1</span>
              <div>
                <h2 className="section-title">Waste Category</h2>
                <p className="section-desc">Select the type of waste you are reporting.</p>
              </div>
            </div>

            <div className="category-grid" role="radiogroup" aria-label="Waste Category Selection">
              {CATEGORIES.map((cat) => {
                const IconComponent = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <div
                    key={cat.id}
                    className={`category-card ${isSelected ? 'category-card-selected' : ''}`}
                    onClick={() => setCategory(cat.id)}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        setCategory(cat.id);
                      }
                    }}
                  >
                    <div className="category-top">
                      <div className="category-icon-wrapper">
                        <IconComponent size={24} />
                      </div>
                      <span className={`category-tag ${cat.badgeClass}`}>{cat.badge}</span>
                    </div>
                    <h3 className="category-card-title">{cat.label}</h3>
                    <p className="category-card-desc">{cat.description}</p>
                    <div className="category-radio-circle">
                      {isSelected && <div className="category-radio-inner" />}
                    </div>
                  </div>
                );
              })}
            </div>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </section>

          {/* SECTION 2: Photograph Upload */}
          <section className="form-section">
            <div className="section-header">
              <span className="section-number">2</span>
              <div>
                <h2 className="section-title">Waste Photograph Evidence</h2>
                <p className="section-desc">
                  Provide clear visual proof showing the waste condition, hazard scale, or containment issues.
                </p>
              </div>
            </div>

            {!photoData ? (
              <label
                htmlFor="waste-photo-input"
                className={`photo-dropzone ${errors.photo ? 'dropzone-error' : ''}`}
              >
                <input
                  id="waste-photo-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="visually-hidden"
                  onChange={handlePhotoChange}
                />
                <div className="dropzone-icon-box">
                  <UploadCloud size={36} className="dropzone-icon" />
                </div>
                <div className="dropzone-text">
                  <span className="dropzone-cta">Click or tap to upload a photo</span>
                  <span className="dropzone-formats">JPG, PNG, or WebP (max 8MB)</span>
                </div>
              </label>
            ) : (
              <div className="photo-preview-card">
                <div className="preview-image-wrapper">
                  <img src={photoData} alt="Uploaded waste evidence preview" className="preview-image" />
                </div>
                <div className="preview-details">
                  <div className="preview-info">
                    <span className="preview-filename">{photoName}</span>
                    <span className="preview-size">{photoSize}</span>
                    <div className="preview-verified">
                      <CheckCircle2 size={16} />
                      <span>Evidence Attached</span>
                    </div>
                  </div>
                  <div className="preview-actions">
                    <label htmlFor="waste-photo-change" className="btn-change-photo">
                      Change Photo
                      <input
                        id="waste-photo-change"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="visually-hidden"
                        onChange={handlePhotoChange}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn-remove-photo"
                      onClick={handleRemovePhoto}
                      title="Remove Photo"
                    >
                      <Trash2 size={16} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
            {errors.photo && <p className="field-error">{errors.photo}</p>}
          </section>

          {/* SECTION 3: Device Geolocation & Coordinates */}
          <section className="form-section">
            <div className="section-header">
              <span className="section-number">3</span>
              <div>
                <h2 className="section-title">Location & Geolocation</h2>
                <p className="section-desc">
                  Capture latitude and longitude coordinates using your device, or provide landmark directions.
                </p>
              </div>
            </div>

            <div className="geolocation-box">
              <div className="geo-header">
                <div className="geo-header-text">
                  <h3 className="geo-title">Device Coordinates (Latitude & Longitude)</h3>
                  <p className="geo-note">
                    Captures coordinates only at the moment you click. No continuous background tracking.
                  </p>
                </div>
                <button
                  type="button"
                  className={`btn-geo ${locationState.status === 'loading' ? 'btn-geo-loading' : ''}`}
                  onClick={handleGetLocation}
                  disabled={locationState.status === 'loading'}
                >
                  <MapPin size={18} />
                  <span>
                    {locationState.status === 'loading'
                      ? 'Acquiring...'
                      : locationState.status === 'success'
                      ? 'Refresh Coordinates'
                      : 'Get My Location'}
                  </span>
                </button>
              </div>

              {locationState.status === 'loading' && (
                <div className="geo-loading-indicator">
                  <div className="spinner-small" />
                  <span>Requesting device location from browser...</span>
                </div>
              )}

              {locationState.status === 'success' && (
                <div className="geo-coordinates-result">
                  <div className="coord-grid">
                    <div className="coord-card">
                      <span className="coord-label">Latitude</span>
                      <span className="coord-value">{locationState.latitude}° N</span>
                    </div>
                    <div className="coord-card">
                      <span className="coord-label">Longitude</span>
                      <span className="coord-value">{locationState.longitude}° E</span>
                    </div>
                    <div className="coord-card">
                      <span className="coord-label">Accuracy</span>
                      <span className="coord-value">±{locationState.accuracy} meters</span>
                    </div>
                  </div>
                  <div className="geo-status-badge">
                    <CheckCircle2 size={16} />
                    <span>Real device coordinates attached to complaint</span>
                  </div>
                </div>
              )}

              {locationState.status === 'error' && (
                <div className="geo-error-box">
                  <AlertTriangle size={20} className="geo-error-icon" />
                  <div className="geo-error-content">
                    <strong>Location Error:</strong>
                    <p>{locationState.errorMessage}</p>
                    <p className="geo-error-hint">
                      Please allow browser location permissions, or type specific landmark directions in the field below.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Landmark & Street Notes */}
            <div className="form-group landmark-group">
              <label htmlFor="landmark-input" className="form-label">
                Landmark / Specific Location Notes <span className="label-optional">(Recommended)</span>
              </label>
              <input
                id="landmark-input"
                type="text"
                className="form-input"
                placeholder="e.g. Behind Community Clinic compound, near culvert gate #2"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
              <span className="field-hint">
                Helps sanitation workers identify the exact container or alleyway when dispatched.
              </span>
            </div>
            {errors.location && <p className="field-error">{errors.location}</p>}
          </section>

          {/* SECTION 4: Waste Description */}
          <section className="form-section">
            <div className="section-header">
              <span className="section-number">4</span>
              <div>
                <h2 className="section-title">Waste Description & Risk Notes</h2>
                <p className="section-desc">
                  Provide context on quantity, visible hazard labels, leakage, odors, or immediate risks.
                </p>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description-input" className="form-label">
                Complaint Description <span className="label-required">*</span>
              </label>
              <textarea
                id="description-input"
                className={`form-textarea ${errors.description ? 'input-error' : ''}`}
                rows={4}
                placeholder="Describe what type of hazardous materials are visible, approximate quantity, whether fluids are seeping into drains or soil, and any visible biohazard or chemical markings..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: null }));
                  }
                }}
              />
              <div className="textarea-footer">
                {errors.description ? (
                  <span className="field-error">{errors.description}</span>
                ) : (
                  <span className="field-hint">At least 10 characters required.</span>
                )}
                <span className="char-count">{description.length} chars</span>
              </div>
            </div>
          </section>

          {/* SUBMIT BUTTON */}
          <div className="form-actions">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isSubmitting}
              icon={isSubmitting ? <RefreshCw size={18} className="spin-icon" /> : <FileText size={18} />}
            >
              {isSubmitting ? 'Recording Complaint...' : 'Submit Waste Complaint'}
            </Button>
            <p className="form-legal-note">
              By submitting, you certify that this photographic evidence is genuine and reported in good faith for public safety and environmental remediation.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
