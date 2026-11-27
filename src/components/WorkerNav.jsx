import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Recycle,
  LayoutDashboard,
  CheckSquare,
  ExternalLink,
  Truck,
  User,
  Menu,
  X,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './WorkerNav.css';

export default function WorkerNav() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCount, setActiveCount] = useState(0);
  const { user, logout } = useAuth();

  useEffect(() => {
    let isMounted = true;
    const fetchTasks = async () => {
      try {
        const res = await api.worker.getTasks();
        if (isMounted && res?.tasks) {
          const active = res.tasks.filter(
            (t) => t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS'
          ).length;
          setActiveCount(active);
        }
      } catch (err) {
        console.warn('[WorkerNav] Could not load task count:', err.message);
      }
    };
    fetchTasks();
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
    <header className="worker-nav-header">
      <div className="container worker-nav-container">
        {/* Brand Group */}
        <div className="worker-nav-brand-group">
          <Link to="/worker/dashboard" className="worker-brand" onClick={closeMobile}>
            <div className="worker-brand-icon">
              <Truck size={22} />
            </div>
            <span className="worker-brand-name">
              Smart<span className="brand-accent">Waste</span>
            </span>
          </Link>
          <span className="worker-role-badge">
            <ShieldCheck size={14} />
            <span>Field Worker Portal</span>
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="worker-desktop-nav">
          <NavLink
            to="/worker/dashboard"
            className={({ isActive }) => `worker-nav-link ${isActive ? 'worker-nav-link-active' : ''}`}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/worker/tasks"
            className={({ isActive }) => `worker-nav-link ${isActive ? 'worker-nav-link-active' : ''}`}
          >
            <CheckSquare size={16} />
            <span>Assigned Tasks</span>
            {activeCount > 0 && (
              <span className="worker-badge-counter" title="Active pending / in progress tasks">
                {activeCount}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Worker Info & Actions */}
        <div className="worker-desktop-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#166534', background: '#dcfce7', padding: '6px 12px', borderRadius: '20px', fontWeight: '500' }}>
            <User size={14} />
            <span>{user?.name || 'Field Specialist'}</span>
          </div>

          <Link to="/" className="btn-worker-exit" title="Return to Public Website">
            <span>Public Site</span>
            <ExternalLink size={14} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid #cbd5e1', color: '#475569', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
            title="Log out of Worker Portal"
          >
            <LogOut size={13} />
            <span>Logout</span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="worker-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="worker-mobile-overlay" onClick={closeMobile}>
          <div className="worker-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="worker-drawer-header">
              <span className="drawer-title">Worker Field Portal</span>
              <button type="button" className="drawer-close-btn" onClick={closeMobile}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '12px 16px', background: '#f0fdf4', borderBottom: '1px solid #dcfce7', fontSize: '13px', color: '#166534' }}>
              <strong>Logged in as:</strong> {user?.name} ({user?.email})
            </div>

            <nav className="worker-drawer-links">
              <NavLink
                to="/worker/dashboard"
                className={({ isActive }) => `drawer-link ${isActive ? 'drawer-link-active' : ''}`}
                onClick={closeMobile}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard Overview</span>
              </NavLink>
              <NavLink
                to="/worker/tasks"
                className={({ isActive }) => `drawer-link ${isActive ? 'drawer-link-active' : ''}`}
                onClick={closeMobile}
              >
                <CheckSquare size={18} />
                <span>My Assigned Tasks</span>
                {activeCount > 0 && (
                  <span className="worker-badge-counter">{activeCount}</span>
                )}
              </NavLink>
              <Link to="/" className="drawer-link drawer-link-exit" onClick={closeMobile}>
                <ExternalLink size={18} />
                <span>Return to Public Website</span>
              </Link>
              <button
                type="button"
                className="drawer-link"
                onClick={handleLogout}
                style={{ width: '100%', background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                <LogOut size={18} />
                <span>Logout ({user?.name})</span>
              </button>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
