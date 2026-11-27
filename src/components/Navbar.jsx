import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, Recycle, LogOut, User, Shield } from 'lucide-react';
import Button from './Button';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar({ onOpenComingSoon }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/login');
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
          <div className="brand-icon-wrapper">
            <Recycle className="brand-icon" size={24} />
          </div>
          <span className="brand-name">
            Smart<span className="brand-accent">Waste</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="navbar-nav desktop-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/how-it-works"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            How It Works
          </NavLink>
          <NavLink
            to="/report"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            Report Waste
          </NavLink>
          <NavLink
            to="/track"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            Track Complaint
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            Dashboard
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Admin
            </NavLink>
          )}
          {user?.role === 'WORKER' && (
            <NavLink
              to="/worker/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              Worker
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="navbar-actions desktop-actions">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#166534', background: '#dcfce7', padding: '6px 12px', borderRadius: '20px', fontWeight: '500' }}>
                <User size={14} />
                <span>{user?.name?.split(' ')[0] || user?.name}</span>
                <span style={{ fontSize: '11px', background: '#16a34a', color: '#fff', padding: '1px 6px', borderRadius: '10px', textTransform: 'capitalize' }}>
                  {user?.role?.toLowerCase()}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', color: '#64748b' }}
                title="Log out of your account"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <>
              <Button to="/login" variant="outline" size="sm">
                Login
              </Button>
              <Button to="/register" variant="primary" size="sm">
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          type="button"
          className="mobile-toggle-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={closeMobileMenu}>
          <div className="mobile-menu-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-menu-header">
              <span className="mobile-menu-title">Navigation</span>
              <button
                type="button"
                className="mobile-close-btn"
                onClick={closeMobileMenu}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="mobile-nav-list">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                onClick={closeMobileMenu}
              >
                Home
              </NavLink>
              <NavLink
                to="/how-it-works"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                onClick={closeMobileMenu}
              >
                How It Works
              </NavLink>
              <NavLink
                to="/report"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                onClick={closeMobileMenu}
              >
                Report Waste
              </NavLink>
              <NavLink
                to="/track"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                onClick={closeMobileMenu}
              >
                Track Complaint
              </NavLink>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                onClick={closeMobileMenu}
              >
                Dashboard
              </NavLink>
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin/dashboard"
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  Admin Portal
                </NavLink>
              )}
              {user?.role === 'WORKER' && (
                <NavLink
                  to="/worker/dashboard"
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  Worker Portal
                </NavLink>
              )}
            </nav>

            <div className="mobile-menu-auth">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '6px', color: '#991b1b', fontWeight: '500', cursor: 'pointer' }}
                >
                  <LogOut size={16} />
                  <span>Logout ({user?.name})</span>
                </button>
              ) : (
                <>
                  <Button to="/login" variant="outline" fullWidth onClick={closeMobileMenu}>
                    Login
                  </Button>
                  <Button to="/register" variant="primary" fullWidth onClick={closeMobileMenu}>
                    Register
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
