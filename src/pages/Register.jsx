import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import Button from '../components/Button';
import { api } from '../services/api';
import './Register.css';

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    areaLocation: '',
    password: '',
    confirmPassword: '',
    role: 'Citizen'
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const validate = () => {
    const errs = {};

    if (!formData.fullName.trim()) {
      errs.fullName = 'Full Name is required.';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please provide a valid email format (e.g., name@domain.com).';
    }

    const cleanMobile = formData.mobileNumber.replace(/[\s-]/g, '');
    if (!formData.mobileNumber.trim()) {
      errs.mobileNumber = 'Mobile number is required.';
    } else if (!/^\d{10,12}$/.test(cleanMobile)) {
      errs.mobileNumber = 'Please enter a valid 10-digit mobile number.';
    }

    if (!formData.areaLocation.trim()) {
      errs.areaLocation = 'Area or locality name is required for civic dispatch.';
    }

    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirmation password is required.';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (generalError) setGeneralError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.auth.register({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.mobileNumber.trim(),
        password: formData.password
      });

      if (res && res.success) {
        setIsSuccess(true);
      }
    } catch (err) {
      if (err.status === 409 || err.message?.includes('already exists')) {
        setErrors((prev) => ({
          ...prev,
          email: 'An account with this email address already exists. Please log in.'
        }));
      } else {
        setGeneralError(err.message || 'Registration failed. Please check your details and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="container register-container">
        <div className="register-card">
          {!isSuccess ? (
            <>
              <div className="register-header">
                <span className="section-badge">Citizen Community Registration</span>
                <h1 className="register-title">Create Your SmartWaste Account</h1>
                <p className="register-subtitle">
                  Join the community and help make waste reporting smarter.
                </p>
              </div>

              {generalError && (
                <div style={{ background: '#fef2f2', border: '1px solid #f87171', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <AlertCircle size={20} style={{ color: '#dc2626', flexShrink: 0 }} />
                  <span style={{ fontSize: '14px' }}>{generalError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="register-form" noValidate>
                <div className="form-grid">
                  {/* Full Name */}
                  <div className="form-group">
                    <label htmlFor="reg-fullname" className="form-label">
                      Full Name <span className="req-star">*</span>
                    </label>
                    <div className="input-wrapper">
                      <User size={18} className="input-icon" />
                      <input
                        id="reg-fullname"
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="e.g. Aditi Sharma"
                        className={`form-input ${errors.fullName ? 'input-error' : ''}`}
                      />
                    </div>
                    {errors.fullName && <span className="error-msg">{errors.fullName}</span>}
                  </div>

                  {/* Email */}
                  <div className="form-group">
                    <label htmlFor="reg-email" className="form-label">
                      Email Address <span className="req-star">*</span>
                    </label>
                    <div className="input-wrapper">
                      <Mail size={18} className="input-icon" />
                      <input
                        id="reg-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="e.g. aditi@gmail.com"
                        className={`form-input ${errors.email ? 'input-error' : ''}`}
                      />
                    </div>
                    {errors.email && <span className="error-msg">{errors.email}</span>}
                  </div>

                  {/* Mobile Number */}
                  <div className="form-group">
                    <label htmlFor="reg-mobile" className="form-label">
                      Mobile Number <span className="req-star">*</span>
                    </label>
                    <div className="input-wrapper">
                      <Phone size={18} className="input-icon" />
                      <input
                        id="reg-mobile"
                        type="tel"
                        name="mobileNumber"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        placeholder="10-digit number (e.g. 9876543210)"
                        className={`form-input ${errors.mobileNumber ? 'input-error' : ''}`}
                      />
                    </div>
                    {errors.mobileNumber && (
                      <span className="error-msg">{errors.mobileNumber}</span>
                    )}
                  </div>

                  {/* Area / Location */}
                  <div className="form-group">
                    <label htmlFor="reg-area" className="form-label">
                      Area / Location <span className="req-star">*</span>
                    </label>
                    <div className="input-wrapper">
                      <MapPin size={18} className="input-icon" />
                      <input
                        id="reg-area"
                        type="text"
                        name="areaLocation"
                        value={formData.areaLocation}
                        onChange={handleChange}
                        placeholder="e.g. Ward 12, Industrial Sector B"
                        className={`form-input ${errors.areaLocation ? 'input-error' : ''}`}
                      />
                    </div>
                    {errors.areaLocation && (
                      <span className="error-msg">{errors.areaLocation}</span>
                    )}
                  </div>

                  {/* Password */}
                  <div className="form-group">
                    <label htmlFor="reg-password" className="form-label">
                      Password <span className="req-star">*</span>
                    </label>
                    <div className="input-wrapper">
                      <Lock size={18} className="input-icon" />
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Minimum 6 characters"
                        className={`form-input ${errors.password ? 'input-error' : ''}`}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.password && <span className="error-msg">{errors.password}</span>}
                  </div>

                  {/* Confirm Password */}
                  <div className="form-group">
                    <label htmlFor="reg-confirm-password" className="form-label">
                      Confirm Password <span className="req-star">*</span>
                    </label>
                    <div className="input-wrapper">
                      <Lock size={18} className="input-icon" />
                      <input
                        id="reg-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Repeat your password"
                        className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <span className="error-msg">{errors.confirmPassword}</span>
                    )}
                  </div>
                </div>

                {/* Role selection */}
                <div className="form-group role-selection-group">
                  <label htmlFor="reg-role" className="form-label">
                    Account Role
                  </label>
                  <select
                    id="reg-role"
                    name="role"
                    value="Citizen"
                    disabled
                    className="form-select"
                  >
                    <option value="Citizen">Citizen (Public Community Member)</option>
                  </select>
                  <p className="role-note">
                    <strong>Note:</strong> Municipal Authority, Admin, and Field Worker accounts are provisioned directly by municipal sanitation administration and cannot be registered publicly.
                  </p>
                </div>

                <div className="register-submit-box">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={submitting}
                    icon={<ArrowRight size={18} />}
                    iconPosition="right"
                  >
                    {submitting ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </div>
              </form>

              <div className="register-footer">
                <p>
                  Already have an account?{' '}
                  <Link to="/login" className="auth-switch-link">
                    Sign in here
                  </Link>
                </p>
              </div>
            </>
          ) : (
            /* Successful Registration State */
            <div className="register-success-view">
              <div className="success-icon-badge">
                <CheckCircle2 size={52} />
              </div>
              <h2 className="success-title">✓ Account created successfully!</h2>
              <p className="success-message">
                Welcome to SmartWaste, <strong>{formData.fullName}</strong>. Your community profile has been registered for <strong>{formData.areaLocation}</strong> with the role of <strong>{formData.role}</strong>.
              </p>

              <div className="success-details-card">
                <div className="detail-line">
                  <span className="detail-label">Registered Email:</span>
                  <span className="detail-value">{formData.email}</span>
                </div>
                <div className="detail-line">
                  <span className="detail-label">Mobile Contact:</span>
                  <span className="detail-value">{formData.mobileNumber}</span>
                </div>
                <div className="detail-line">
                  <span className="detail-label">Locality:</span>
                  <span className="detail-value">{formData.areaLocation}</span>
                </div>
              </div>

              <div className="success-actions">
                <Button
                  to="/login"
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight size={18} />}
                  iconPosition="right"
                >
                  Continue to Login
                </Button>
                <Button to="/" variant="outline" size="md">
                  Back to Home
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
