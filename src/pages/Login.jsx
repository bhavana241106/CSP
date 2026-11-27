import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Recycle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Building2,
  Users,
  Truck
} from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './Login.css';

export default function Login({ onOpenComingSoon }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Demo accounts for rapid autofill
  const demoAccounts = [
    {
      role: 'citizen',
      label: 'Citizen Demo',
      email: 'citizen@smartwaste.demo',
      password: 'password123',
      route: '/citizen/dashboard',
      icon: <Users size={16} />
    },
    {
      role: 'admin',
      label: 'Admin Demo',
      email: 'admin@smartwaste.demo',
      password: 'password123',
      route: '/admin/dashboard',
      icon: <Building2 size={16} />
    },
    {
      role: 'worker',
      label: 'Worker Demo',
      email: 'worker@smartwaste.demo',
      password: 'password123',
      route: '/worker/dashboard',
      icon: <Truck size={16} />
    }
  ];

  const handleSelectDemo = (acc) => {
    setFormData({
      email: acc.email,
      password: acc.password,
      rememberMe: true
    });
    setSelectedRole(acc.role);
    setErrorMessage('');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.email || !formData.password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.auth.login({
        email: formData.email.trim(),
        password: formData.password
      });

      if (res && res.token && res.user) {
        login(res.token, res.user);

        // Redirect based on validated role from backend
        if (res.user.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else if (res.user.role === 'WORKER') {
          navigate('/worker/dashboard', { replace: true });
        } else {
          navigate('/citizen/dashboard', { replace: true });
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="container login-container">
        <div className="login-card-wrapper">
          {/* Left Branding Column */}
          <div className="login-brand-panel">
            <div className="login-brand-header">
              <div className="brand-logo-circle">
                <Recycle size={28} />
              </div>
              <span className="brand-title">SmartWaste</span>
            </div>

            <div className="login-brand-body">
              <span className="platform-tag">SmartWaste Platform</span>
              <h2>Digital Platform for Hazardous Waste Remediation</h2>
              <p>
                Secure access for residents, pollution control municipal officers, and field sanitation operatives.
              </p>

              <div className="login-brand-highlights">
                <div className="highlight-row">
                  <CheckCircle size={18} className="highlight-icon" />
                  <span>Device geolocation complaint verification</span>
                </div>
                <div className="highlight-row">
                  <CheckCircle size={18} className="highlight-icon" />
                  <span>Biomedical and chemical waste tracking</span>
                </div>
                <div className="highlight-row">
                  <CheckCircle size={18} className="highlight-icon" />
                  <span>Photographic chain-of-custody resolution</span>
                </div>
              </div>
            </div>

            <div className="login-brand-footer">
              <span>Smart Waste Management System © 2026</span>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="login-form-panel">
            <div className="login-form-header">
              <h1 className="login-title">Welcome Back</h1>
              <p className="login-subtitle">Sign in to access SmartWaste.</p>
            </div>

            {/* Error Alert Banner */}
            {errorMessage && (
              <div className="login-alert-banner" style={{ background: '#fef2f2', borderColor: '#fca5a5', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #f87171' }}>
                <AlertCircle size={20} className="alert-icon" style={{ flexShrink: 0, color: '#dc2626' }} />
                <div className="alert-text">
                  <strong style={{ display: 'block', fontSize: '14px', marginBottom: '2px' }}>Authentication Error</strong>
                  <p style={{ margin: 0, fontSize: '13px' }}>{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Quick Demo Accounts Selection */}
            <div className="demo-accounts-box">
              <div className="demo-accounts-header">
                <span className="demo-label">Demo Accounts (Click to Autofill):</span>
              </div>
              <div className="demo-pill-group">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    className={`demo-btn ${formData.email === acc.email ? 'demo-btn-active' : ''}`}
                    onClick={() => handleSelectDemo(acc)}
                  >
                    {acc.icon}
                    <span>{acc.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. citizen@smartwaste.demo"
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="label-with-link">
                  <label htmlFor="login-password" className="form-label">
                    Password
                  </label>
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Password reset instructions have been dispatched to your email.');
                    }}
                    className="forgot-link"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="form-input"
                    required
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
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="checkbox-input"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={submitting}
                icon={<ArrowRight size={18} />}
                iconPosition="right"
              >
                {submitting ? 'Signing in...' : 'Login'}
              </Button>
            </form>

            <div className="login-footer-nav">
              <p>
                Don't have an account?{' '}
                <Link to="/register" className="auth-switch-link">
                  Register
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
