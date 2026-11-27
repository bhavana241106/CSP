import React from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Mail, MapPin, ShieldCheck, Heart } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer-root">
      <div className="container footer-container">
        <div className="footer-grid">
          {/* Brand Info */}
          <div className="footer-col footer-col-brand">
            <Link to="/" className="footer-brand">
              <div className="footer-icon-wrapper">
                <Recycle size={22} />
              </div>
              <span className="footer-brand-name">
                Smart<span className="footer-brand-accent">Waste</span>
              </span>
            </Link>
            <p className="footer-tagline">
              "Technology for cleaner communities."
            </p>
            <p className="footer-summary">
              A civic-technology platform dedicated to prompt, verified remediation of hazardous biomedical and industrial waste through citizen photographic evidence and device geolocation coordinates (latitude & longitude).
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/how-it-works">How It Works</Link>
              </li>
              <li>
                <Link to="/report">Report Waste</Link>
              </li>
              <li>
                <Link to="/track">Track Complaint</Link>
              </li>
              <li>
                <Link to="/dashboard">Citizen Dashboard</Link>
              </li>
            </ul>
          </div>

          {/* Project Features */}
          <div className="footer-col">
            <h4 className="footer-heading">Project Features</h4>
            <ul className="footer-features">
              <li>
                <span className="feature-bullet">•</span> Photo-based reporting
              </li>
              <li>
                <span className="feature-bullet">•</span> Device geolocation (Lat/Long)
              </li>
              <li>
                <span className="feature-bullet">•</span> Complaint tracking
              </li>
              <li>
                <span className="feature-bullet">•</span> Authority communication
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="footer-col">
            <h4 className="footer-heading">Project Contact</h4>
            <div className="footer-contact-item">
              <Mail size={16} className="contact-icon" />
              <a href="mailto:support@smartwaste.demo" className="contact-link">
                support@smartwaste.demo
              </a>
            </div>
            <div className="footer-badge-box">
              <ShieldCheck size={16} className="shield-icon" />
              <span>Municipal Waste Management Initiative</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © 2026 SmartWaste Management System. All rights reserved.
          </p>
          <p className="footer-note">
            Dedicated to safer reporting and remediation of biomedical and industrial waste.
          </p>
        </div>
      </div>
    </footer>
  );
}
