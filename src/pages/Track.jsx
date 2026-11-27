import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Tag,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Truck,
  Sparkles,
  FileText,
  RotateCcw,
  LayoutDashboard,
  ExternalLink
} from 'lucide-react';
import Button from '../components/Button';
import { api, getImageUrl } from '../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../utils/formatters';
import './Track.css';

// 5-Stage Lifecycle Definition
const STAGES = [
  { key: 'PENDING', label: 'Report Submitted', icon: Clock, desc: 'Awaiting authority review' },
  { key: 'VERIFIED', label: 'Authority Verified', icon: ShieldCheck, desc: 'Hazard vetted & categorized' },
  { key: 'ASSIGNED', label: 'Worker Assigned', icon: UserCheck, desc: 'Sanitation team dispatched' },
  { key: 'IN_PROGRESS', label: 'In Progress', icon: Truck, desc: 'On-site cleanup & containment' },
  { key: 'RESOLVED', label: 'Waste Resolved', icon: Sparkles, desc: 'Remediated & site verified' }
];

export default function Track() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryId = searchParams.get('id') || '';

  const [searchId, setSearchId] = useState(queryId);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  // Load complaints list for quick suggestion chips
  useEffect(() => {
    let isMounted = true;
    api.complaints
      .getMy()
      .then((res) => {
        if (isMounted && res.complaints) {
          setRecentComplaints(res.complaints.slice(0, 4));
        }
      })
      .catch(() => {
        // Unauthenticated or error - ignore
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchComplaint = async (idToSearch) => {
    if (!idToSearch || !idToSearch.trim()) return;
    const cleanId = idToSearch.trim();
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await api.complaints.getById(cleanId);
      setComplaint(res.complaint || null);
      setHasSearched(true);
    } catch (err) {
      console.warn('Complaint lookup error:', err);
      setComplaint(null);
      setHasSearched(true);
      setErrorMessage(err.message || `No complaint found with ID "${cleanId}".`);
    } finally {
      setLoading(false);
    }
  };

  // When query param changes or on mount, search for complaint
  useEffect(() => {
    if (queryId.trim()) {
      setSearchId(queryId.trim());
      fetchComplaint(queryId.trim());
    }
  }, [queryId]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!searchId.trim()) return;

    const trimmed = searchId.trim();
    setSearchParams({ id: trimmed });
    fetchComplaint(trimmed);
  };

  const handleSelectQuickId = (id) => {
    setSearchId(id);
    setSearchParams({ id });
    fetchComplaint(id);
  };

  const handleClear = () => {
    setSearchId('');
    setComplaint(null);
    setHasSearched(false);
    setErrorMessage('');
    setSearchParams({});
  };

  // Determine stage index in the 5-step progression
  const statusUpper = complaint ? String(complaint.status || '').toUpperCase() : '';
  const currentStageIndex = complaint
    ? STAGES.findIndex((s) => s.key === statusUpper)
    : -1;

  return (
    <div className="track-page">
      <div className="container track-container">
        {/* Page Header */}
        <div className="track-header">
          <div className="track-badge">
            <Search size={16} />
            <span>Real-Time Status Tracking</span>
          </div>
          <h1 className="track-title">Track Complaint Progress</h1>
          <p className="track-subtitle">
            Enter your official Complaint ID to view the live remediation timeline, authority verification status, and recorded location details.
          </p>
        </div>

        {/* Search Bar Card */}
        <div className="track-search-card">
          <form className="track-search-form" onSubmit={handleSearch}>
            <div className="search-input-wrapper">
              <Search size={20} className="search-input-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Enter Complaint ID (e.g. SW-2026-1042)"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                aria-label="Complaint ID Search"
              />
              {searchId && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={handleClear}
                  title="Clear search"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
            <Button type="submit" variant="primary" size="md">
              Track Status
            </Button>
          </form>

          {/* Quick-test suggestion chips */}
          {recentComplaints.length > 0 && (
            <div className="quick-chips-box">
              <span className="chips-label">Your Recent Reports:</span>
              <div className="chips-list">
                {recentComplaints.map((c) => {
                  const compId = c.complaintId || c._id;
                  const stat = c.status || 'PENDING';
                  return (
                    <button
                      key={c._id || compId}
                      type="button"
                      className={`chip-btn ${complaint?.complaintId === compId || complaint?._id === compId ? 'chip-btn-active' : ''}`}
                      onClick={() => handleSelectQuickId(compId)}
                    >
                      <span className="chip-id">{compId}</span>
                      <span className={`chip-status chip-status-${stat.toLowerCase().replace(/_/g, '-')}`}>
                        {formatStatus(stat)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="track-loading-card" style={{ textAlign: 'center', padding: '3rem 1rem', background: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb', margin: '1.5rem 0' }}>
            <RotateCcw size={36} className="spin-icon" style={{ color: 'var(--color-primary, #059669)', margin: '0 auto 1rem', display: 'block' }} />
            <h3 style={{ color: 'var(--color-neutral-800, #1f2937)', marginBottom: '0.25rem' }}>Looking Up Complaint...</h3>
            <p style={{ color: 'var(--color-neutral-500, #6b7280)' }}>Querying the municipal database for real-time status.</p>
          </div>
        )}

        {/* NOT FOUND STATE */}
        {hasSearched && !loading && !complaint && (
          <div className="track-not-found-card" role="alert">
            <div className="not-found-icon-wrapper">
              <AlertTriangle size={36} className="not-found-icon" />
            </div>
            <h2 className="not-found-title">No Complaint Found</h2>
            <p className="not-found-message">
              {errorMessage || `No complaint matched the ID "${searchId}" in the database.`}
            </p>
            <div className="not-found-suggestions">
              <p>• Make sure the format matches <strong>SW-2026-XXXX</strong> or an official ID.</p>
              <p>• If you filed a new report recently, check your <strong>Citizen Dashboard</strong> for your reports.</p>
            </div>
            <div className="not-found-actions">
              <Button to="/citizen/dashboard" variant="outline" size="md" icon={<LayoutDashboard size={16} />}>
                Go to Citizen Dashboard
              </Button>
              <Button to="/report" variant="primary" size="md" icon={<FileText size={16} />}>
                Report a Waste Site
              </Button>
              <Button type="button" variant="text" size="md" onClick={handleClear}>
                Try Another ID
              </Button>
            </div>
          </div>
        )}

        {/* FOUND COMPLAINT DETAILS */}
        {!loading && complaint && (
          <div className="track-result-wrapper">
            {/* Top Complaint Info Banner */}
            <div className="complaint-banner-card">
              <div className="banner-left">
                <div className="banner-id-row">
                  <span className="banner-id-code">{complaint.complaintId || complaint._id}</span>
                  <span className={`badge-category badge-cat-${String(complaint.category || '').toLowerCase()}`}>
                    {formatCategory(complaint.category)} Waste
                  </span>
                  {complaint.priority && (
                    <span className="badge-demo-sample" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>
                      Priority: {complaint.priority}
                    </span>
                  )}
                </div>
                <div className="banner-meta-row">
                  <span className="banner-meta-item">
                    <Calendar size={14} />
                    <span>Reported: {formatDateTime(complaint.createdAt)}</span>
                  </span>
                  <span className="banner-meta-item">
                    <MapPin size={14} />
                    <span>
                      {complaint.latitude && complaint.longitude
                        ? `${complaint.latitude}°, ${complaint.longitude}°`
                        : complaint.address || complaint.landmark || 'Location specified'}
                    </span>
                  </span>
                </div>
              </div>

              <div className="banner-right">
                <span className="current-status-label">Current Status:</span>
                <span className={`status-pill status-pill-${String(complaint.status || '').toLowerCase().replace(/_/g, '-')}`}>
                  <span className="status-dot" />
                  {formatStatus(complaint.status)}
                </span>
              </div>
            </div>

            {/* PROGRESS TIMELINE CARD */}
            <div className="timeline-card">
              <h2 className="timeline-card-title">Remediation Progress Timeline</h2>
              <p className="timeline-card-subtitle">
                Official 5-stage civic workflow: Report → Locate → Verify → Track → Resolve
              </p>

              <div className="stepper-horizontal">
                {STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  const isCompleted = idx < currentStageIndex;
                  const isCurrent = idx === currentStageIndex;

                  let stepClass = 'step-pending';
                  if (isCompleted) stepClass = 'step-completed';
                  if (isCurrent) stepClass = 'step-current';

                  return (
                    <div key={stage.key} className={`stepper-node ${stepClass}`}>
                      {/* Connector Line */}
                      {idx > 0 && <div className="step-connector-line" />}

                      <div className="step-circle" title={stage.label}>
                        {isCompleted ? (
                          <CheckCircle2 size={22} className="step-icon-check" />
                        ) : (
                          <Icon size={20} className="step-icon" />
                        )}
                      </div>

                      <div className="step-text-wrapper">
                        <span className="step-number">Step {idx + 1}</span>
                        <span className="step-label">{stage.label}</span>
                        <span className="step-desc">{stage.desc}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {String(complaint.status).toUpperCase() === 'REJECTED' && (
                <div className="rejected-notice-banner" role="alert">
                  <AlertTriangle size={20} className="rejected-notice-icon" />
                  <div>
                    <strong>Complaint Rejected by Municipal Authority:</strong>
                    <p>{complaint.rejectionReason || 'This complaint did not meet municipal action criteria or was identified as an out-of-jurisdiction report.'}</p>
                  </div>
                </div>
              )}

              {String(complaint.status).toUpperCase() === 'PENDING' && (
                <div className="pending-notice-banner">
                  <Clock size={18} className="pending-notice-icon" />
                  <p>
                    <strong>Awaiting Municipal Verification:</strong> Your submitted report is currently in queue. Municipal health inspectors vet photographic evidence and coordinates before deploying cleanup units.
                  </p>
                </div>
              )}
            </div>

            {/* DETAILS GRID: Photo & Location Details */}
            <div className="details-two-col-grid">
              {/* Column 1: Evidence Photo */}
              <div className="detail-card">
                <h3 className="detail-card-title">Photographic Evidence</h3>
                {complaint.image || complaint.photoUrl ? (
                  <div className="evidence-photo-box">
                    <img
                      src={getImageUrl(complaint.image || complaint.photoUrl)}
                      alt={`Visual evidence for complaint ${complaint.complaintId || complaint._id}`}
                      className="evidence-photo"
                    />
                    <div className="photo-caption">
                      <span className="caption-filename">{complaint.complaintId || 'waste_photo.jpg'}</span>
                      <span className="caption-verified">Visual Proof Uploaded</span>
                    </div>
                  </div>
                ) : (
                  <div className="no-photo-box">
                    <p>No photograph attached with this report.</p>
                  </div>
                )}
              </div>

              {/* Column 2: Location & Description */}
              <div className="detail-card">
                <h3 className="detail-card-title">Report Details</h3>

                <div className="detail-section">
                  <span className="detail-label">Waste Site Location</span>
                  {complaint.latitude && complaint.longitude ? (
                    <div className="detail-geo-box">
                      <div className="geo-coord-row">
                        <span className="coord-chip">Lat: {complaint.latitude}° N</span>
                        <span className="coord-chip">Lng: {complaint.longitude}° E</span>
                      </div>
                      <span className="geo-captured-time">
                        Coordinates captured via GPS geolocation upon report submission.
                      </span>
                    </div>
                  ) : (
                    <p className="detail-text-empty">No GPS coordinates recorded.</p>
                  )}

                  {(complaint.address || complaint.landmark) && (
                    <div className="landmark-note-box">
                      <span className="landmark-label">Landmark / Directions:</span>
                      <p className="landmark-text">{complaint.address || complaint.landmark}</p>
                    </div>
                  )}
                </div>

                <div className="detail-section">
                  <span className="detail-label">Citizen Description</span>
                  <p className="detail-description-text">{complaint.description}</p>
                </div>

                {complaint.assignedWorker && (
                  <div className="detail-section">
                    <span className="detail-label">Assigned Field Unit</span>
                    <div className="assigned-worker-badge-box">
                      <UserCheck size={18} className="worker-icon" />
                      <div>
                        <strong>{complaint.assignedWorker.name || 'Sanitation Worker'}</strong>
                        <p>{complaint.assignedWorker.phone ? `Contact: ${complaint.assignedWorker.phone}` : 'Municipal Sanitation Unit'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {(String(complaint.status).toUpperCase() === 'RESOLVED' || complaint.completionImage || complaint.resolutionNote) && (
                  <div className="detail-section resolved-completion-section">
                    <span className="detail-label text-success">Remediation Completion Evidence</span>
                    <div className="citizen-resolved-box">
                      {(complaint.completionImage || complaint.completionEvidence?.photoUrl) && (
                        <div className="citizen-resolved-photo-wrap">
                          <img
                            src={getImageUrl(complaint.completionImage || complaint.completionEvidence?.photoUrl)}
                            alt="Site remediation evidence"
                            className="citizen-resolved-img"
                          />
                          <span className="resolved-photo-chip">Remediated &amp; Cleared</span>
                        </div>
                      )}
                      <div className="citizen-resolved-info">
                        <div className="resolved-by-line">
                          <span>Remediated by <strong>{complaint.assignedWorker?.name || complaint.completionEvidence?.resolvedBy || 'Field Unit'}</strong></span>
                          <span className="resolved-date">{formatDateTime(complaint.completedAt || complaint.updatedAt)}</span>
                        </div>
                        {complaint.resolutionNote && (
                          <p className="resolved-action-note">
                            "{complaint.resolutionNote}"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Navigation Actions */}
            <div className="track-bottom-actions">
              <Button to="/citizen/dashboard" variant="outline" size="md" icon={<LayoutDashboard size={16} />}>
                Back to Dashboard
              </Button>
              <Button to="/report" variant="primary" size="md" icon={<FileText size={16} />}>
                Report Another Waste Site
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
