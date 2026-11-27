import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Recycle,
  LayoutDashboard,
  ClipboardList,
  ExternalLink,
  ShieldAlert,
  Menu,
  X,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './AdminNav.css';

export default function AdminNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const fetchPending = async () => {
      try {
        const res = await api.admin.getDashboard();
        if (isMounted && res?.statistics) {
          setPendingCount(res.statistics.pendingComplaints || 0);
        }
      } catch (err) {
        console.warn('[AdminNav] Could not load pending complaints counter:', err.message);
      }
    };
    fetchPending();
    return () => {
      isMounted = false;
    };
  }, []);

  const closeMobile = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="admin-nav-header">
      <div className="container admin-nav-container">
        {/* Brand with Admin Authority Pill */}
        <div className="admin-nav-brand-group">
          <Link to="/admin/dashboard" className="admin-brand" onClick={closeMobile}>
            <div className="admin-brand-icon">
              <Recycle size={22} />
            </div>
            <span className="admin-brand-name">
              Smart<span className="brand-accent">Waste</span>
            </span>
          </Link>
          <span className="admin-role-badge">
            <ShieldAlert size={14} />
            <span>Authority Portal</span>
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="admin-desktop-nav">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => `admin-nav-link ${isActive ? 'admin-nav-link-active' : ''}`}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/admin/complaints"
            className={({ isActive }) => `admin-nav-link ${isActive ? 'admin-nav-link-active' : ''}`}
          >
            <ClipboardList size={16} />
            <span>Complaints Management</span>
            {pendingCount > 0 && (
              <span className="admin-pending-badge" title={`${pendingCount} complaints awaiting review`}>
                {pendingCount}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Right side actions */}
        <div className="admin-desktop-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#94a3b8' }}>
            <User size={14} />
            <span>{user?.name || 'Administrator'}</span>
          </div>

          <Link to="/" className="btn-return-public" title="Switch to Public Website">
            <span>Public Website</span>
            <ExternalLink size={14} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid #334155', color: '#cbd5e1', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
            title="Log out of Admin Portal"
          >
            <LogOut size={13} />
            <span>Logout</span>
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="admin-mobile-overlay" onClick={closeMobile}>
          <div className="admin-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer-header">
              <span className="drawer-title">Authority Portal Navigation</span>
              <button type="button" className="drawer-close-btn" onClick={closeMobile}>
                <X size={18} />
              </button>
            </div>
            <nav className="admin-drawer-links">
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) => `drawer-link ${isActive ? 'drawer-link-active' : ''}`}
                onClick={closeMobile}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard Overview</span>
              </NavLink>
              <NavLink
                to="/admin/complaints"
                className={({ isActive }) => `drawer-link ${isActive ? 'drawer-link-active' : ''}`}
                onClick={closeMobile}
              >
                <ClipboardList size={18} />
                <span>Complaints Management</span>
                {pendingCount > 0 && (
                  <span className="admin-pending-badge">{pendingCount}</span>
                )}
              </NavLink>
              <Link to="/" className="drawer-link drawer-link-exit" onClick={closeMobile}>
                <ExternalLink size={18} />
                <span>Return to Public Site</span>
              </Link>
              <button
                type="button"
                className="drawer-link"
                onClick={handleLogout}
                style={{ width: '100%', background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                <LogOut size={18} />
                <span>Logout ({user?.name || 'Admin'})</span>
              </button>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
