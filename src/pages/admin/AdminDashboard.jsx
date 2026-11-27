import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Clock,
  ShieldCheck,
  UserCheck,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Factory,
  Layers,
  MapPin,
  Calendar,
  RefreshCw,
  PlusCircle,
  Search,
  ExternalLink
} from 'lucide-react';
import AdminNav from '../../components/AdminNav';
import Button from '../../components/Button';
import { api } from '../../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../../utils/formatters';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    verified: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    byCategory: { Biomedical: 0, Industrial: 0, General: 0 }
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, complaintsRes] = await Promise.all([
        api.admin.getDashboard(),
        api.admin.getComplaints({ limit: 5 })
      ]);

      if (dashRes.statistics) {
        setStats({
          total: dashRes.statistics.totalComplaints || 0,
          pending: dashRes.statistics.pendingComplaints || 0,
          verified: dashRes.statistics.verifiedComplaints || 0,
          assigned: dashRes.statistics.assignedComplaints || 0,
          inProgress: dashRes.statistics.inProgressComplaints || 0,
          resolved: dashRes.statistics.resolvedComplaints || 0,
          rejected: dashRes.statistics.rejectedComplaints || 0,
          byCategory: {
            Biomedical: dashRes.statistics.byCategory?.BIOMEDICAL || 0,
            Industrial: dashRes.statistics.byCategory?.INDUSTRIAL || 0,
            General: dashRes.statistics.byCategory?.GENERAL || 0
          }
        });
      }

      setRecentComplaints(complaintsRes.complaints || []);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
      setError(err.message || 'Failed to fetch admin metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <div className="admin-page-root">
      <AdminNav />

      <main className="admin-main">
        <div className="container admin-container">
          {/* Header Banner */}
          <div className="admin-dashboard-header">
            <div className="header-info">
              <span className="admin-section-tag">
                <ShieldAlert size={15} />
                <span>Municipal Control Center</span>
              </span>
              <h1 className="admin-page-title">Authority & Admin Dashboard</h1>
              <p className="admin-page-subtitle">
                Centralized oversight for hazardous biomedical and industrial waste verification, field unit dispatch, and remediation tracking.
              </p>
            </div>

            <div className="admin-header-actions">
              <Button
                to="/admin/complaints"
                variant="primary"
                size="md"
                icon={<ClipboardList size={18} />}
              >
                Manage Complaints
              </Button>
              <button
                type="button"
                className="btn-admin-secondary"
                onClick={refreshData}
                disabled={loading}
                title="Refresh metrics from backend"
              >
                <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
                <span>Refresh Data</span>
              </button>
            </div>
          </div>

          {/* 7 SUMMARY METRIC CARDS */}
          <section className="summary-cards-section" aria-label="Complaint Status Metrics">
            <div className="summary-grid">
              {/* 1. Total Complaints */}
              <div
                className="metric-card metric-total"
                onClick={() => navigate('/admin/complaints')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">Total Filed</span>
                  <div className="metric-icon-box">
                    <ClipboardList size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.total}</div>
                <div className="metric-footer">All logged reports in system</div>
              </div>

              {/* 2. Pending Verification */}
              <div
                className="metric-card metric-pending"
                onClick={() => navigate('/admin/complaints?status=Pending')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">Pending Verification</span>
                  <div className="metric-icon-box">
                    <Clock size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.pending}</div>
                <div className="metric-footer metric-alert-text">Requires authority review</div>
              </div>

              {/* 3. Verified Complaints */}
              <div
                className="metric-card metric-verified"
                onClick={() => navigate('/admin/complaints?status=Verified')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">Verified</span>
                  <div className="metric-icon-box">
                    <ShieldCheck size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.verified}</div>
                <div className="metric-footer">Awaiting worker dispatch</div>
              </div>

              {/* 4. Assigned Complaints */}
              <div
                className="metric-card metric-assigned"
                onClick={() => navigate('/admin/complaints?status=Assigned')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">Assigned</span>
                  <div className="metric-icon-box">
                    <UserCheck size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.assigned}</div>
                <div className="metric-footer">Dispatched to field units</div>
              </div>

              {/* 5. In-Progress Complaints */}
              <div
                className="metric-card metric-progress"
                onClick={() => navigate('/admin/complaints?status=In Progress')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">In Progress</span>
                  <div className="metric-icon-box">
                    <Truck size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.inProgress}</div>
                <div className="metric-footer">Field cleanup active</div>
              </div>

              {/* 6. Resolved Complaints */}
              <div
                className="metric-card metric-resolved"
                onClick={() => navigate('/admin/complaints?status=Resolved')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">Resolved</span>
                  <div className="metric-icon-box">
                    <CheckCircle2 size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.resolved}</div>
                <div className="metric-footer">Remediated & verified</div>
              </div>

              {/* 7. Rejected Complaints */}
              <div
                className="metric-card metric-rejected"
                onClick={() => navigate('/admin/complaints?status=Rejected')}
                role="button"
                tabIndex={0}
              >
                <div className="metric-header">
                  <span className="metric-title">Rejected</span>
                  <div className="metric-icon-box">
                    <XCircle size={20} />
                  </div>
                </div>
                <div className="metric-number">{stats.rejected}</div>
                <div className="metric-footer">With recorded reason</div>
              </div>
            </div>
          </section>

          {/* TWO-COLUMN SECTION: Categories & Priority Overview */}
          <div className="admin-two-col-grid">
            {/* Left: Category Breakdown */}
            <div className="admin-card category-breakdown-card">
              <div className="card-header-row">
                <div>
                  <h2 className="admin-card-title">Complaints by Category</h2>
                  <p className="admin-card-subtitle">Distribution of hazardous and municipal waste types</p>
                </div>
              </div>

              <div className="category-bars-list">
                {/* Biomedical */}
                <div className="cat-stat-row">
                  <div className="cat-stat-info">
                    <div className="cat-stat-label">
                      <div className="cat-badge-dot dot-bio" />
                      <span className="cat-name">Biomedical Waste</span>
                      <span className="cat-tag">High Hazard</span>
                    </div>
                    <span className="cat-count">
                      {stats.byCategory.Biomedical} ({stats.total > 0 ? Math.round((stats.byCategory.Biomedical / stats.total) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill fill-bio"
                      style={{
                        width: `${stats.total > 0 ? (stats.byCategory.Biomedical / stats.total) * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>

                {/* Industrial */}
                <div className="cat-stat-row">
                  <div className="cat-stat-info">
                    <div className="cat-stat-label">
                      <div className="cat-badge-dot dot-industrial" />
                      <span className="cat-name">Industrial Waste</span>
                      <span className="cat-tag">Chemical / Toxic</span>
                    </div>
                    <span className="cat-count">
                      {stats.byCategory.Industrial} ({stats.total > 0 ? Math.round((stats.byCategory.Industrial / stats.total) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill fill-industrial"
                      style={{
                        width: `${stats.total > 0 ? (stats.byCategory.Industrial / stats.total) * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>

                {/* General Overflow */}
                <div className="cat-stat-row">
                  <div className="cat-stat-info">
                    <div className="cat-stat-label">
                      <div className="cat-badge-dot dot-general" />
                      <span className="cat-name">General Waste Overflow</span>
                      <span className="cat-tag">Municipal</span>
                    </div>
                    <span className="cat-count">
                      {stats.byCategory.General} ({stats.total > 0 ? Math.round((stats.byCategory.General / stats.total) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill fill-general"
                      style={{
                        width: `${stats.total > 0 ? (stats.byCategory.General / stats.total) * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Quick Operational Triage Guide */}
            <div className="admin-card operational-guide-card">
              <h2 className="admin-card-title">Operational Workflow Guide</h2>
              <p className="admin-card-subtitle">Authority verification & response standards</p>

              <div className="guide-steps-list">
                <div className="guide-step-item">
                  <span className="guide-step-num">1</span>
                  <div>
                    <strong>Review Photo & Geolocation</strong>
                    <p>Check uploaded image for hazardous markings and confirm captured coordinates.</p>
                  </div>
                </div>

                <div className="guide-step-item">
                  <span className="guide-step-num">2</span>
                  <div>
                    <strong>Verification or Rejection</strong>
                    <p>Mark verified to authorize cleanup, or reject with a documented rationale.</p>
                  </div>
                </div>

                <div className="guide-step-item">
                  <span className="guide-step-num">3</span>
                  <div>
                    <strong>Field Unit Allocation</strong>
                    <p>Assign verified tickets to designated biohazard or chemical response teams.</p>
                  </div>
                </div>
              </div>

              <div className="guide-cta-box">
                <Link to="/admin/complaints?status=Pending" className="guide-cta-link">
                  <span>View Pending Review Queue ({stats.pending})</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          {/* RECENT COMPLAINTS TABLE */}
          <section className="admin-card recent-complaints-section">
            <div className="card-header-row">
              <div>
                <h2 className="admin-card-title">Recent Complaints</h2>
                <p className="admin-card-subtitle">Latest citizen submissions requiring administrative attention</p>
              </div>

              <Link to="/admin/complaints" className="btn-view-all">
                <span>View All Complaints</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="admin-table-container">
              {loading && recentComplaints.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#6b7280' }}>
                  <RefreshCw size={28} className="spin-icon" style={{ color: '#059669', margin: '0 auto 0.5rem' }} />
                  <p>Loading recent complaints...</p>
                </div>
              ) : recentComplaints.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#6b7280' }}>
                  <p>No complaints filed yet in the system.</p>
                </div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Complaint ID</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Reported Date</th>
                      <th>Location Coordinates</th>
                      <th>Current Status</th>
                      <th className="th-action">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentComplaints.map((item) => {
                      const compId = item.complaintId || item._id;
                      const cat = item.category || 'GENERAL';
                      const stat = item.status || 'PENDING';
                      const prio = item.priority || 'MEDIUM';
                      const locText =
                        item.latitude && item.longitude
                          ? `${item.latitude}°, ${item.longitude}°`
                          : item.address || 'Location Given';

                      return (
                        <tr
                          key={item._id || compId}
                          className="admin-row-clickable"
                          onClick={() => navigate(`/admin/complaints/${compId}`)}
                        >
                          <td>
                            <span className="complaint-code">{compId}</span>
                          </td>
                          <td>
                            <span className={`cat-pill cat-${cat.toLowerCase()}`}>
                              {cat.toUpperCase() === 'BIOMEDICAL' && <ShieldAlert size={13} />}
                              {cat.toUpperCase() === 'INDUSTRIAL' && <Factory size={13} />}
                              {cat.toUpperCase() === 'GENERAL' && <Layers size={13} />}
                              <span>{formatCategory(cat)}</span>
                            </span>
                          </td>
                          <td>
                            <span className={`priority-badge priority-${prio.toLowerCase()}`}>
                              {prio}
                            </span>
                          </td>
                          <td>
                            <div className="admin-date-cell">
                              <Calendar size={13} />
                              <span>{formatDateTime(item.createdAt)}</span>
                            </div>
                          </td>
                          <td>
                            <div className="admin-loc-cell">
                              <MapPin size={13} />
                              <span>{locText}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`admin-status-badge status-${stat.toLowerCase().replace(/_/g, '-')}`}>
                              <span className="status-dot" />
                              {formatStatus(stat)}
                            </span>
                          </td>
                          <td className="td-action">
                            <Link
                              to={`/admin/complaints/${compId}`}
                              className="btn-action-view"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Review & Action
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
