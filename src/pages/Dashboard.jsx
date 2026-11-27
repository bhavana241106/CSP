import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Clock,
  Truck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Search,
  MapPin,
  Calendar,
  ArrowRight,
  Filter,
  RefreshCw,
  Trash2,
  ShieldAlert,
  Factory,
  Layers,
  ExternalLink
} from 'lucide-react';
import Button from '../components/Button';
import { api } from '../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../utils/formatters';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Load complaints from backend API
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.complaints.getMy();
      setComplaints(res.complaints || []);
    } catch (err) {
      console.error('Failed to load complaints:', err);
      setError(err.message || 'Failed to fetch complaints from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute metric counts
  const totalCount = complaints.length;
  const pendingCount = complaints.filter(
    (c) => String(c.status).toUpperCase() === 'PENDING'
  ).length;
  const inProgressCount = complaints.filter((c) => {
    const s = String(c.status).toUpperCase();
    return s === 'IN_PROGRESS' || s === 'ASSIGNED' || s === 'VERIFIED';
  }).length;
  const resolvedCount = complaints.filter(
    (c) => String(c.status).toUpperCase() === 'RESOLVED'
  ).length;

  // Filter complaints list
  const filteredComplaints = complaints.filter((c) => {
    const cat = String(c.category || '').toUpperCase();
    const stat = String(c.status || '').toUpperCase();

    const matchesCat =
      filterCategory === 'All' || cat === filterCategory.toUpperCase();

    let matchesStatus = filterStatus === 'All';
    if (filterStatus === 'Pending') matchesStatus = stat === 'PENDING';
    if (filterStatus === 'Verified') matchesStatus = stat === 'VERIFIED';
    if (filterStatus === 'Assigned') matchesStatus = stat === 'ASSIGNED';
    if (filterStatus === 'In Progress') matchesStatus = stat === 'IN_PROGRESS' || stat === 'ASSIGNED' || stat === 'VERIFIED';
    if (filterStatus === 'Resolved') matchesStatus = stat === 'RESOLVED';
    if (filterStatus === 'Rejected') matchesStatus = stat === 'REJECTED';

    return matchesCat && matchesStatus;
  });

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">
        {/* Top Header & Actions */}
        <div className="dashboard-header">
          <div className="header-left">
            <div className="dashboard-badge">
              <LayoutDashboard size={16} />
              <span>Citizen Portal</span>
            </div>
            <h1 className="dashboard-title">Citizen Waste Dashboard</h1>
            <p className="dashboard-subtitle">
              Monitor your filed waste complaints, review authority verification, and track remediation progress in real time.
            </p>
          </div>

          <div className="header-actions">
            <Button
              to="/report"
              variant="primary"
              size="md"
              icon={<Plus size={18} />}
            >
              Report Waste
            </Button>
            <Button
              to="/track"
              variant="outline"
              size="md"
              icon={<Search size={16} />}
            >
              Track Complaint
            </Button>
          </div>
        </div>

        {/* METRIC STATS CARDS */}
        <div className="stats-grid">
          {/* Metric 1: Total */}
          <div className="stat-card stat-total">
            <div className="stat-icon-wrapper icon-total">
              <FileText size={22} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{totalCount}</span>
              <span className="stat-label">Total Complaints</span>
            </div>
          </div>

          {/* Metric 2: Pending */}
          <div className="stat-card stat-pending">
            <div className="stat-icon-wrapper icon-pending">
              <Clock size={22} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{pendingCount}</span>
              <span className="stat-label">Pending Verification</span>
            </div>
          </div>

          {/* Metric 3: In Progress / Assigned */}
          <div className="stat-card stat-progress">
            <div className="stat-icon-wrapper icon-progress">
              <Truck size={22} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{inProgressCount}</span>
              <span className="stat-label">In Progress / Assigned</span>
            </div>
          </div>

          {/* Metric 4: Resolved */}
          <div className="stat-card stat-resolved">
            <div className="stat-icon-wrapper icon-resolved">
              <CheckCircle2 size={22} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{resolvedCount}</span>
              <span className="stat-label">Remediated & Resolved</span>
            </div>
          </div>
        </div>

        {/* COMPLAINTS SECTION */}
        <div className="complaints-section-card">
          <div className="section-toolbar">
            <div className="toolbar-title-box">
              <h2 className="toolbar-title">Your Filed Complaints</h2>
              <span className="toolbar-counter">
                Showing {filteredComplaints.length} of {totalCount} records
              </span>
            </div>

            <div className="toolbar-filters">
              {/* Filter by Category */}
              <div className="filter-item">
                <label htmlFor="filter-cat" className="filter-label">
                  Category:
                </label>
                <select
                  id="filter-cat"
                  className="filter-select"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Biomedical">Biomedical</option>
                  <option value="Industrial">Industrial</option>
                  <option value="General">General</option>
                </select>
              </div>

              {/* Filter by Status */}
              <div className="filter-item">
                <label htmlFor="filter-status" className="filter-label">
                  Status:
                </label>
                <select
                  id="filter-status"
                  className="filter-select"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Verified">Verified</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Refresh from API button */}
              <button
                type="button"
                className="btn-toolbar-tool"
                onClick={loadData}
                disabled={loading}
                title="Refresh complaints from server"
              >
                <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="dashboard-alert alert-danger" style={{ margin: '1rem 1.5rem', padding: '0.75rem 1rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* EMPTY OR LOADING STATE */}
          {loading && complaints.length === 0 ? (
            <div className="dashboard-empty-state">
              <RefreshCw size={36} className="spin-icon" style={{ color: 'var(--color-primary, #059669)', margin: '0 auto 1rem' }} />
              <h3 className="empty-title">Loading Complaints...</h3>
              <p className="empty-subtitle">Fetching your filed waste complaints from the server.</p>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="dashboard-empty-state">
              <div className="empty-icon-wrapper">
                <FileText size={48} className="empty-icon" />
              </div>
              <h3 className="empty-title">
                {totalCount === 0 ? 'No Waste Complaints Saved' : 'No Complaints Match Filters'}
              </h3>
              <p className="empty-subtitle">
                {totalCount === 0
                  ? "You haven't filed any waste complaints yet. If you spot improperly disposed biomedical or toxic industrial waste, file a report with your device geolocation to alert authorities."
                  : 'Try selecting "All Categories" and "All Statuses" to view your saved records.'}
              </p>
              <div className="empty-actions">
                <Button to="/report" variant="primary" size="md" icon={<Plus size={16} />}>
                  Report Waste Now
                </Button>
                {totalCount > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setFilterCategory('All');
                      setFilterStatus('All');
                    }}
                  >
                    Reset Filters
                  </Button>
                )}
              </div>
            </div>
          ) : (
            /* COMPLAINTS LIST / TABLE */
            <div className="complaints-table-container">
              <table className="complaints-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Waste Category</th>
                    <th>Reported Location</th>
                    <th>Date Filed</th>
                    <th>Current Status</th>
                    <th className="th-action">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((item) => {
                    const compId = item.complaintId || item._id;
                    const cat = item.category || 'GENERAL';
                    const stat = item.status || 'PENDING';
                    const locText =
                      item.latitude && item.longitude
                        ? `${item.latitude}°, ${item.longitude}°`
                        : item.address || 'Location Provided';

                    return (
                      <tr
                        key={item._id || compId}
                        className="table-row-clickable"
                        onClick={() => navigate(`/track?id=${compId}`)}
                        title={`Click to track ${compId}`}
                      >
                        {/* ID */}
                        <td>
                          <div className="id-cell">
                            <span className="id-text">{compId}</span>
                          </div>
                        </td>

                        {/* Category */}
                        <td>
                          <span className={`cat-pill cat-${cat.toLowerCase()}`}>
                            {cat.toUpperCase() === 'BIOMEDICAL' && <ShieldAlert size={14} />}
                            {cat.toUpperCase() === 'INDUSTRIAL' && <Factory size={14} />}
                            {cat.toUpperCase() === 'GENERAL' && <Layers size={14} />}
                            <span>{formatCategory(cat)}</span>
                          </span>
                        </td>

                        {/* Location */}
                        <td>
                          <div className="location-cell">
                            <MapPin size={14} className="cell-icon-pin" />
                            <span className="location-text">{locText}</span>
                          </div>
                        </td>

                        {/* Date */}
                        <td>
                          <div className="date-cell">
                            <Calendar size={14} className="cell-icon-calendar" />
                            <span>{formatDateTime(item.createdAt)}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`status-badge status-${stat.toLowerCase().replace(/_/g, '-')}`}>
                            <span className="badge-dot" />
                            {formatStatus(stat)}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="td-action">
                          <Link
                            to={`/track?id=${compId}`}
                            className="link-track"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span>Track</span>
                            <ArrowRight size={14} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mobile View: Stacked Cards */}
              <div className="mobile-cards-list">
                {filteredComplaints.map((item) => {
                  const compId = item.complaintId || item._id;
                  const cat = item.category || 'GENERAL';
                  const stat = item.status || 'PENDING';
                  const locText =
                    item.latitude && item.longitude
                      ? `${item.latitude}°, ${item.longitude}°`
                      : item.address || 'Location Provided';

                  return (
                    <div
                      key={item._id || compId}
                      className="mobile-complaint-card"
                      onClick={() => navigate(`/track?id=${compId}`)}
                    >
                      <div className="card-top-row">
                        <div className="id-cell">
                          <span className="id-text">{compId}</span>
                        </div>
                        <span className={`status-badge status-${stat.toLowerCase().replace(/_/g, '-')}`}>
                          <span className="badge-dot" />
                          {formatStatus(stat)}
                        </span>
                      </div>

                      <div className="card-mid-row">
                        <span className={`cat-pill cat-${cat.toLowerCase()}`}>
                          <span>{formatCategory(cat)} Waste</span>
                        </span>
                        <span className="card-date">{formatDateTime(item.createdAt)}</span>
                      </div>

                      <p className="card-desc-snippet">{item.description}</p>

                      <div className="card-bottom-row">
                        <div className="location-cell">
                          <MapPin size={14} className="cell-icon-pin" />
                          <span className="location-text">{locText}</span>
                        </div>
                        <Link
                          to={`/track?id=${compId}`}
                          className="link-track"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>Track</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
