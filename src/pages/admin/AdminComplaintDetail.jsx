import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Truck,
  MapPin,
  Calendar,
  AlertTriangle,
  FileText,
  ExternalLink,
  User,
  Phone,
  Layers,
  Factory,
  Copy,
  Check,
  Info
} from 'lucide-react';
import AdminNav from '../../components/AdminNav';
import Button from '../../components/Button';
import { api, getImageUrl } from '../../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../../utils/formatters';
import './AdminComplaintDetail.css';

export default function AdminComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: '' }
  const [copied, setCopied] = useState(false);

  // Verification form state
  const [verifyNotes, setVerifyNotes] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Rejection modal / form state
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  // Worker assignment state
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Priority update state
  const [updatingPriority, setUpdatingPriority] = useState(false);

  // Load complaint data & workers from backend API
  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [compRes, workersRes] = await Promise.all([
        api.admin.getComplaintById(id),
        api.admin.getWorkers().catch(() => ({ workers: [] }))
      ]);

      setComplaint(compRes.complaint || null);
      const workerList = workersRes.workers || [];
      setWorkers(workerList);
      if (workerList.length > 0 && !selectedWorkerId) {
        setSelectedWorkerId(workerList[0]._id);
      }
    } catch (err) {
      console.error('Failed to load complaint detail:', err);
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleCopyId = () => {
    const compId = complaint?.complaintId || complaint?._id || complaint?.id;
    if (compId) {
      navigator.clipboard.writeText(compId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // 1. Verify Action Handler
  const handleVerify = async () => {
    if (!complaint) return;
    setIsVerifying(true);
    setFeedback(null);

    const compId = complaint.complaintId || complaint._id;
    try {
      const res = await api.admin.verifyComplaint(compId);
      setComplaint(res.complaint);
      setFeedback({
        type: 'success',
        message: `Complaint ${compId} has been verified successfully. Status changed to VERIFIED.`
      });
      setVerifyNotes('');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to verify complaint.'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // 2. Reject Action Handler
  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      setRejectError('Please provide a mandatory reason for rejecting this complaint.');
      return;
    }

    setIsRejecting(true);
    setRejectError('');
    setFeedback(null);

    const compId = complaint.complaintId || complaint._id;
    try {
      const res = await api.admin.rejectComplaint(compId, rejectReason.trim());
      setComplaint(res.complaint);
      setShowRejectModal(false);
      setRejectReason('');
      setFeedback({
        type: 'success',
        message: `Complaint ${compId} has been rejected with documented reason.`
      });
    } catch (err) {
      setRejectError(err.message || 'Failed to reject complaint.');
    } finally {
      setIsRejecting(false);
    }
  };

  // 3. Assign Worker Action Handler
  const handleAssignWorker = async (e) => {
    e.preventDefault();
    if (!selectedWorkerId) {
      setFeedback({
        type: 'error',
        message: 'Please select a field sanitation worker.'
      });
      return;
    }

    setIsAssigning(true);
    setFeedback(null);

    const compId = complaint.complaintId || complaint._id;
    try {
      const res = await api.admin.assignWorker(compId, selectedWorkerId);
      setComplaint(res.complaint);
      setAssignNotes('');
      const worker = workers.find((w) => w._id === selectedWorkerId);
      setFeedback({
        type: 'success',
        message: `Complaint assigned to ${worker?.name || 'worker'}. Status changed to ASSIGNED.`
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to assign worker.'
      });
    } finally {
      setIsAssigning(false);
    }
  };

  // 4. Update Priority Handler
  const handlePriorityChange = async (newPriority) => {
    if (!complaint) return;
    const compId = complaint.complaintId || complaint._id;
    setUpdatingPriority(true);
    try {
      const res = await api.admin.updatePriority(compId, newPriority);
      setComplaint(res.complaint);
      setFeedback({
        type: 'success',
        message: `Priority updated to ${newPriority}.`
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to update priority.'
      });
    } finally {
      setUpdatingPriority(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-page-root">
        <AdminNav />
        <div className="container admin-container admin-loading-box">
          <div className="spinner-medium" />
          <p>Loading complaint details...</p>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="admin-page-root">
        <AdminNav />
        <div className="container admin-container">
          <div className="admin-card not-found-card">
            <AlertTriangle size={48} className="not-found-icon" />
            <h2>Complaint Record Not Found</h2>
            <p>No complaint with ID <strong>"{id}"</strong> was found in local storage records.</p>
            <Button to="/admin/complaints" variant="primary" size="md">
              Return to Complaints List
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const statusUpper = String(complaint.status || '').toUpperCase();
  const isPending = statusUpper === 'PENDING';
  const isVerified = statusUpper === 'VERIFIED';
  const isAssigned = statusUpper === 'ASSIGNED';
  const isResolved = statusUpper === 'RESOLVED';
  const isRejected = statusUpper === 'REJECTED';
  const compId = complaint.complaintId || complaint._id || complaint.id;

  return (
    <div className="admin-page-root">
      <AdminNav />

      <main className="admin-main">
        <div className="container admin-container">
          {/* Breadcrumbs & Navigation */}
          <div className="detail-top-nav">
            <Link to="/admin/complaints" className="btn-back-link">
              <ArrowLeft size={16} />
              <span>Back to Complaints</span>
            </Link>

            <div className="top-right-tools">
              <Link
                to={`/track?id=${compId}`}
                target="_blank"
                rel="noreferrer"
                className="btn-citizen-preview"
                title="Preview how citizen sees this complaint on the Public Track page"
              >
                <span>Citizen View</span>
                <ExternalLink size={14} />
              </Link>
            </div>
          </div>

          {/* Feedback Alert Toast */}
          {feedback && (
            <div className={`feedback-alert alert-${feedback.type}`} role="alert">
              {feedback.type === 'success' ? (
                <CheckCircle2 size={20} className="feedback-icon" />
              ) : (
                <AlertTriangle size={20} className="feedback-icon" />
              )}
              <span>{feedback.message}</span>
              <button
                type="button"
                className="feedback-dismiss-btn"
                onClick={() => setFeedback(null)}
              >
                &times;
              </button>
            </div>
          )}

          {/* Main Complaint Header Card */}
          <div className="admin-card detail-header-card">
            <div className="detail-header-left">
              <div className="detail-id-row">
                <h1 className="detail-id-code">{compId}</h1>
                <button
                  type="button"
                  className="btn-id-copy"
                  onClick={handleCopyId}
                  title="Copy Complaint ID"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="detail-badges-row">
                <span className={`cat-pill cat-${String(complaint.category || '').toLowerCase()}`}>
                  {String(complaint.category).toUpperCase() === 'BIOMEDICAL' && <ShieldAlert size={14} />}
                  {String(complaint.category).toUpperCase() === 'INDUSTRIAL' && <Factory size={14} />}
                  {String(complaint.category).toUpperCase() === 'GENERAL' && <Layers size={14} />}
                  <span>{formatCategory(complaint.category)} Waste</span>
                </span>

                <div className="priority-select-wrap">
                  <select
                    className={`priority-badge priority-${String(complaint.priority || 'Medium').toLowerCase()}`}
                    value={String(complaint.priority || 'MEDIUM').toUpperCase()}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    disabled={updatingPriority || isResolved || isRejected}
                    title="Change Complaint Priority"
                    style={{ cursor: isResolved || isRejected ? 'default' : 'pointer', border: 'none', outline: 'none' }}
                  >
                    <option value="LOW">Priority: LOW</option>
                    <option value="MEDIUM">Priority: MEDIUM</option>
                    <option value="HIGH">Priority: HIGH</option>
                  </select>
                </div>

                <span className="detail-meta-text">
                  <Calendar size={14} />
                  <span>Submitted: {formatDateTime(complaint.createdAt)}</span>
                </span>
              </div>
            </div>

            <div className="detail-header-right">
              <span className="current-status-tag">Current Lifecycle Stage</span>
              <span className={`status-pill status-pill-${statusUpper.toLowerCase().replace(/_/g, '-')}`}>
                <span className="status-dot" />
                {formatStatus(complaint.status)}
              </span>
            </div>
          </div>

          {/* Citizen Reporter Info Box */}
          {complaint.citizen && (
            <div className="admin-card citizen-info-card" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569' }}>
                <User size={18} />
                <span>Citizen Reporter: <strong>{complaint.citizen.name || 'Registered Citizen'}</strong></span>
              </div>
              {complaint.citizen.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569' }}>
                  <Phone size={16} />
                  <span>Contact: <strong>{complaint.citizen.phone}</strong></span>
                </div>
              )}
              {complaint.citizen.email && (
                <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
                  Email: {complaint.citizen.email}
                </div>
              )}
            </div>
          )}

          {/* ACTION PANELS: Verification or Worker Assignment */}
          {isPending && (
            <div className="admin-card action-panel verification-action-panel">
              <div className="action-panel-header">
                <div className="action-panel-icon icon-verify-stage">
                  <Clock size={24} />
                </div>
                <div>
                  <h2 className="action-panel-title">Authority Verification Required</h2>
                  <p className="action-panel-subtitle">
                    Examine the evidence photo and location data below. You can verify this ticket to approve it for worker dispatch, or reject it with a reason.
                  </p>
                </div>
              </div>

              <div className="action-panel-body">
                <div className="form-group">
                  <label htmlFor="verify-notes" className="action-form-label">
                    Verification Assessment Notes (Optional):
                  </label>
                  <input
                    id="verify-notes"
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Biohazard Severity Grade II vetted. Requires PPE Level 2 disposal unit."
                    value={verifyNotes}
                    onChange={(e) => setVerifyNotes(e.target.value)}
                  />
                </div>

                <div className="action-buttons-row">
                  <button
                    type="button"
                    className="btn-action-primary btn-verify"
                    onClick={handleVerify}
                    disabled={isVerifying}
                  >
                    <ShieldCheck size={18} />
                    <span>{isVerifying ? 'Verifying...' : 'Verify Complaint'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn-action-danger btn-reject"
                    onClick={() => setShowRejectModal(true)}
                  >
                    <XCircle size={18} />
                    <span>Reject Complaint</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {(isVerified || isAssigned) && (
            <div className="admin-card action-panel assignment-action-panel">
              <div className="action-panel-header">
                <div className="action-panel-icon icon-assign-stage">
                  <UserCheck size={24} />
                </div>
                <div>
                  <h2 className="action-panel-title">
                    {isAssigned ? 'Reassign / Manage Field Worker' : 'Assign to Sanitation Field Worker'}
                  </h2>
                  <p className="action-panel-subtitle">
                    Select a municipal field response worker to contain and remediate this waste site.
                  </p>
                </div>
              </div>

              {complaint.assignedWorker && (
                <div className="current-worker-callout">
                  <div className="callout-worker-icon">
                    <UserCheck size={20} />
                  </div>
                  <div>
                    <strong>Currently Assigned: {complaint.assignedWorker.name}</strong>
                    <p>Contact: {complaint.assignedWorker.phone || complaint.assignedWorker.email || 'Municipal Field Worker'}</p>
                    {complaint.assignedWorker.assignedAt && (
                      <span className="callout-timestamp">Assigned on: {formatDateTime(complaint.assignedWorker.assignedAt)}</span>
                    )}
                  </div>
                </div>
              )}

              <form className="action-panel-body" onSubmit={handleAssignWorker}>
                <div className="worker-select-grid">
                  <div className="form-group">
                    <label htmlFor="worker-select" className="action-form-label">
                      Select Available Field Worker:
                    </label>
                    <select
                      id="worker-select"
                      className="admin-form-input"
                      value={selectedWorkerId}
                      onChange={(e) => setSelectedWorkerId(e.target.value)}
                    >
                      {workers.length === 0 ? (
                        <option value="">No workers found in system</option>
                      ) : (
                        workers.map((w) => (
                          <option key={w._id} value={w._id}>
                            {w.name} — {w.email} ({w.phone || 'Field Worker'})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="assign-notes" className="action-form-label">
                      Dispatch Instructions / Notes (Optional):
                    </label>
                    <input
                      id="assign-notes"
                      type="text"
                      className="admin-form-input"
                      placeholder="e.g. Bring biohazard sharps container and secure transport vehicle."
                      value={assignNotes}
                      onChange={(e) => setAssignNotes(e.target.value)}
                    />
                  </div>
                </div>

                <div className="action-buttons-row">
                  <button
                    type="submit"
                    className="btn-action-primary btn-assign"
                    disabled={isAssigning || workers.length === 0}
                  >
                    <Truck size={18} />
                    <span>{isAssigning ? 'Assigning...' : isAssigned ? 'Reassign Worker' : 'Assign Worker'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {isRejected && (
            <div className="admin-card rejection-banner-card">
              <div className="rejection-banner-header">
                <XCircle size={24} className="rejection-banner-icon" />
                <div>
                  <h2 className="rejection-banner-title">Complaint Rejected by Authority</h2>
                  <p className="rejection-banner-text">
                    This complaint was reviewed and closed as rejected. Status transitions are locked.
                  </p>
                </div>
              </div>
              <div className="rejection-reason-box">
                <span className="reason-label">Documented Rejection Reason:</span>
                <p className="reason-content">{complaint.rejectionReason || 'No detailed reason specified.'}</p>
              </div>
            </div>
          )}

          {isResolved && (
            <div className="admin-card resolved-banner-card">
              <div className="resolved-header-row">
                <CheckCircle2 size={24} className="resolved-banner-icon" />
                <div>
                  <h2 className="resolved-banner-title">Waste Remediated & Resolved</h2>
                  <p className="resolved-banner-text">
                    This waste report has been remediated by field teams and verified in the municipal registry.
                  </p>
                </div>
              </div>

              {(complaint.completionImage || complaint.resolutionNote) && (
                <div className="admin-resolved-evidence-box">
                  <div className="evidence-header-tag">
                    <span>Field Remediation Evidence & Certification</span>
                  </div>
                  <div className="evidence-body-grid">
                    {complaint.completionImage && (
                      <div className="evidence-photo-col">
                        <img
                          src={getImageUrl(complaint.completionImage)}
                          alt="Remediation completion evidence"
                          className="evidence-cleanup-img"
                        />
                        <span className="photo-tag-cleaned">Cleanup Evidence</span>
                      </div>
                    )}
                    <div className="evidence-meta-col">
                      <div className="evidence-meta-item">
                        <span className="evidence-meta-label">Resolved By:</span>
                        <strong className="evidence-meta-val">
                          {complaint.assignedWorker?.name || 'Assigned Field Worker'}
                        </strong>
                      </div>
                      <div className="evidence-meta-item">
                        <span className="evidence-meta-label">Resolution Timestamp:</span>
                        <span className="evidence-meta-val">
                          {formatDateTime(complaint.completedAt || complaint.updatedAt)}
                        </span>
                      </div>
                      {complaint.resolutionNote && (
                        <div className="evidence-meta-item">
                          <span className="evidence-meta-label">Remediation Action Note:</span>
                          <p className="evidence-note-text">
                            "{complaint.resolutionNote}"
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TWO-COLUMN DETAIL GRID */}
          <div className="detail-content-grid">
            {/* Left: Photographic Proof */}
            <div className="admin-card detail-subcard">
              <h2 className="subcard-title">Photographic Evidence</h2>

              {complaint.image || complaint.photoUrl ? (
                <div className="photo-container">
                  <img
                    src={getImageUrl(complaint.image || complaint.photoUrl)}
                    alt={`Evidence photograph for complaint ${compId}`}
                    className="detail-photo-img"
                  />
                  <div className="photo-meta-bar">
                    <span className="photo-filename">{compId}</span>
                    <span className="photo-badge-attached">Original Citizen Evidence</span>
                  </div>
                </div>
              ) : (
                <div className="no-photo-card">
                  <FileText size={36} className="no-photo-icon" />
                  <p>No photograph was attached with this submission.</p>
                </div>
              )}
            </div>

            {/* Right: Geolocation & Description */}
            <div className="admin-card detail-subcard">
              <h2 className="subcard-title">Location & Hazard Details</h2>

              <div className="detail-meta-section">
                <span className="meta-section-heading">Device Geolocation (Coordinates)</span>
                {complaint.latitude && complaint.longitude ? (
                  <div className="geo-details-box">
                    <div className="coords-row">
                      <span className="coord-chip">Lat: {complaint.latitude}° N</span>
                      <span className="coord-chip">Lng: {complaint.longitude}° E</span>
                    </div>
                    <span className="coord-time-note">
                      Acquired via device GPS upon citizen submission.
                    </span>
                    <a
                      href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-maps-link"
                    >
                      <MapPin size={14} />
                      <span>View Coordinates on Google Maps</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                ) : (
                  <div className="no-geo-box">
                    <p>No GPS coordinates were captured for this complaint.</p>
                  </div>
                )}
              </div>

              {(complaint.address || complaint.landmark) && (
                <div className="detail-meta-section">
                  <span className="meta-section-heading">Landmark & Directions</span>
                  <div className="landmark-box">
                    <p>{complaint.address || complaint.landmark}</p>
                  </div>
                </div>
              )}

              <div className="detail-meta-section">
                <span className="meta-section-heading">Citizen Hazard Description</span>
                <div className="description-box">
                  <p>{complaint.description}</p>
                </div>
              </div>
            </div>
          </div>

          {/* AUDIT TRAIL / TIMELINE CARD */}
          <div className="admin-card timeline-history-card">
            <h2 className="subcard-title">Complaint Audit History</h2>
            <p className="admin-card-subtitle">Chronological record of status changes and authority actions</p>

            <div className="admin-timeline-list">
              {complaint.timeline && complaint.timeline.length > 0 ? (
                complaint.timeline.map((event, idx) => (
                  <div key={idx} className="timeline-event-item">
                    <div className="event-bullet-col">
                      <div className={`event-dot event-dot-${String(event.status || '').toLowerCase().replace(/_/g, '-')}`} />
                      {idx < complaint.timeline.length - 1 && <div className="event-line" />}
                    </div>

                    <div className="event-body">
                      <div className="event-header">
                        <span className="event-label">{event.label}</span>
                        <span className="event-time">{event.timestamp}</span>
                      </div>
                      <p className="event-desc">{event.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="timeline-event-item">
                  <div className="event-bullet-col">
                    <div className="event-dot event-dot-pending" />
                  </div>
                  <div className="event-body">
                    <div className="event-header">
                      <span className="event-label">Report Submitted</span>
                      <span className="event-time">{formatDateTime(complaint.createdAt)}</span>
                    </div>
                    <p className="event-desc">Complaint was officially recorded in the municipal registry.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* REJECTION REASON MODAL DIALOG */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <XCircle size={22} className="modal-danger-icon" />
                <h3 className="modal-title">Reject Complaint {compId}</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowRejectModal(false)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleReject}>
              <div className="modal-body">
                <p className="modal-explainer">
                  Please specify the rationale for rejecting this complaint. This reason is required and will be permanently recorded in the complaint record.
                </p>

                <div className="form-group">
                  <label htmlFor="reject-reason-input" className="action-form-label">
                    Mandatory Rejection Reason: <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="reject-reason-input"
                    className={`admin-form-textarea ${rejectError ? 'input-error' : ''}`}
                    rows={4}
                    placeholder="e.g. Non-hazardous commercial cardboard recycling; out-of-boundary jurisdiction; or duplicate submission of SW-2026-XXXX..."
                    value={rejectReason}
                    onChange={(e) => {
                      setRejectReason(e.target.value);
                      if (rejectError) setRejectError('');
                    }}
                    autoFocus
                  />
                  {rejectError && <p className="modal-field-error">{rejectError}</p>}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-admin-secondary"
                  onClick={() => setShowRejectModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-action-danger"
                  disabled={isRejecting}
                >
                  {isRejecting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
