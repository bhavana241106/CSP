import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Truck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldAlert,
  Factory,
  Layers,
  Camera,
  Upload,
  UserCheck,
  User,
  ShieldCheck,
  FileText,
  Sparkles,
  Phone,
  RefreshCw,
  Info
} from 'lucide-react';
import WorkerNav from '../../components/WorkerNav';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { api, getImageUrl } from '../../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../../utils/formatters';
import './WorkerTaskDetail.css';

export default function WorkerTaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: '' }

  // Start task form state
  const [startNote, setStartNote] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  // Resolve task form state
  const [resolutionNote, setResolutionNote] = useState('');
  const [completionPhotoFile, setCompletionPhotoFile] = useState(null);
  const [completionPhotoUrl, setCompletionPhotoUrl] = useState('');
  const [completionPhotoName, setCompletionPhotoName] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [noteError, setNoteError] = useState('');
  const [isResolving, setIsResolving] = useState(false);

  // Load task data from backend API
  const loadTask = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await api.worker.getTaskById(id);
      setTask(res.task || null);
    } catch (err) {
      console.error('Failed to load task details:', err);
      setTask(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTask();
  }, [id]);

  // Photo file upload handler
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    setPhotoError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Image size exceeds 5MB limit. Please upload a smaller photo.');
      return;
    }

    setCompletionPhotoFile(file);
    setCompletionPhotoName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      setCompletionPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Generate demo cleaned photo for convenient testing
  const handleUseSamplePhoto = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, 0, 400, 300);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Remediated & Cleared Site', 200, 150);

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'demo_remediated_evidence.jpg', { type: 'image/jpeg' });
          setCompletionPhotoFile(file);
          setCompletionPhotoUrl(canvas.toDataURL('image/jpeg'));
          setCompletionPhotoName('demo_remediated_evidence.jpg');
          setPhotoError('');
        }
      }, 'image/jpeg');
    } catch (err) {
      console.warn('Canvas sample error:', err);
    }
  };

  // Handler: Start work (Assigned -> In Progress)
  const handleStartWork = async (e) => {
    e.preventDefault();
    if (!task) return;
    setFeedback(null);
    setIsStarting(true);

    const compId = task.complaintId || task._id;
    try {
      const res = await api.worker.startTask(compId);
      setTask(res.task);
      setFeedback({
        type: 'success',
        message: `Work on task ${compId} has officially started! Status changed to IN_PROGRESS.`
      });
      setStartNote('');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to start task.'
      });
    } finally {
      setIsStarting(false);
    }
  };

  // Handler: Resolve work (In Progress -> Resolved)
  const handleResolveTask = async (e) => {
    e.preventDefault();
    if (!task) return;
    setFeedback(null);
    setPhotoError('');
    setNoteError('');

    let valid = true;

    if (!completionPhotoFile && !completionPhotoUrl) {
      setPhotoError('A cleanup photograph is strictly required before resolving this task.');
      valid = false;
    }

    if (!resolutionNote.trim()) {
      setNoteError('Please provide a detailed resolution note describing the remediation.');
      valid = false;
    } else if (resolutionNote.trim().length < 10) {
      setNoteError('Resolution note must be at least 10 characters long.');
      valid = false;
    }

    if (!valid) return;

    setIsResolving(true);
    const compId = task.complaintId || task._id;
    try {
      const formData = new FormData();
      formData.append('resolutionNote', resolutionNote.trim());
      if (completionPhotoFile) {
        formData.append('image', completionPhotoFile);
      }

      const res = await api.worker.resolveTask(compId, formData);
      setTask(res.task);
      setFeedback({
        type: 'success',
        message: `Task ${compId} successfully resolved and certified! Remediation evidence recorded.`
      });
      setResolutionNote('');
      setCompletionPhotoFile(null);
      setCompletionPhotoUrl('');
      setCompletionPhotoName('');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to resolve task.'
      });
    } finally {
      setIsResolving(false);
    }
  };

  if (loading) {
    return (
      <div className="worker-task-page">
        <WorkerNav />
        <div className="container py-5 text-center">
          <p>Loading task details...</p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="worker-task-page">
        <WorkerNav />
        <main className="container worker-detail-container">
          <div className="task-not-found-card">
            <AlertTriangle size={36} className="text-warning mb-3" />
            <h2>Task Not Found</h2>
            <p>No complaint found with ID "{id}". It may have been cleared or does not exist.</p>
            <Button to="/worker/tasks" variant="primary" size="sm">
              <ArrowLeft size={14} /> Back to Assigned Tasks
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const compId = task.complaintId || task._id;
  const isAssignedToCurrentWorker = true;
  const currentStatus = (task.status || '').toUpperCase();
  const lat = task.latitude ?? task.location?.latitude;
  const lng = task.longitude ?? task.location?.longitude;
  const photoSrc = getImageUrl(task.image || task.photoUrl);
  const completionPhotoSrc = getImageUrl(task.completionImage || task.completionEvidence?.photoUrl);

  // Category Icon Helper
  const renderCategoryIcon = (category) => {
    const cat = (category || '').toUpperCase();
    switch (cat) {
      case 'BIOMEDICAL':
        return <ShieldAlert size={15} className="cat-icon bio" />;
      case 'INDUSTRIAL':
        return <Factory size={15} className="cat-icon ind" />;
      default:
        return <Layers size={15} className="cat-icon gen" />;
    }
  };

  // Priority Pill Helper
  const renderPriorityBadge = (priority) => {
    const p = (priority || 'MEDIUM').toLowerCase();
    return <span className={`priority-pill priority-${p}`}>{priority || 'MEDIUM'}</span>;
  };

  // Status Badge Helper
  const renderStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'ASSIGNED') {
      return (
        <span className="status-pill status-assigned">
          <Clock size={12} />
          Pending Start
        </span>
      );
    }
    if (s === 'IN_PROGRESS') {
      return (
        <span className="status-pill status-in-progress">
          <Truck size={12} />
          In Progress
        </span>
      );
    }
    if (s === 'RESOLVED') {
      return (
        <span className="status-pill status-resolved">
          <CheckCircle2 size={12} />
          Resolved
        </span>
      );
    }
    return <span className="status-pill status-default">{formatStatus(status)}</span>;
  };

  return (
    <div className="worker-task-page">
      <WorkerNav />

      <main className="container worker-detail-container">
        {/* Breadcrumb & Navigation */}
        <div className="detail-top-nav">
          <Link to="/worker/tasks" className="btn-back-link">
            <ArrowLeft size={16} />
            <span>Back to Assigned Tasks</span>
          </Link>
          <div className="top-nav-meta">
            <span className="badge-complaint-id">{compId}</span>
            {renderStatusBadge(task.status)}
            {renderPriorityBadge(task.priority)}
          </div>
        </div>

        {/* Global Feedback Banner */}
        {feedback && (
          <div className={`feedback-alert alert-${feedback.type}`}>
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} className="alert-icon" />
            ) : (
              <AlertTriangle size={18} className="alert-icon" />
            )}
            <div className="alert-text">{feedback.message}</div>
            <button
              type="button"
              className="btn-dismiss-alert"
              onClick={() => setFeedback(null)}
            >
              &times;
            </button>
          </div>
        )}

        {/* Main Grid: Left Details (2 cols) & Right Action Column (1 col) */}
        <div className="detail-layout-grid">
          {/* Left Column: Complaint Details & Timeline */}
          <div className="detail-main-col">
            {/* Complaint Header Card */}
            <div className="detail-card">
              <div className="card-header-row">
                <div>
                  <div className="category-tag-row">
                    <span className="category-tag">
                      {renderCategoryIcon(task.category)}
                      <span>{formatCategory(task.category)} Waste Report</span>
                    </span>
                  </div>
                  <h1 className="task-title">Complaint #{compId}</h1>
                  <span className="task-timestamp">
                    <Calendar size={13} className="inline-icon" /> Submitted on {formatDateTime(task.createdAt)}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="detail-section">
                <h3 className="section-heading">
                  <FileText size={16} />
                  <span>Report Description</span>
                </h3>
                <p className="description-content">{task.description}</p>
              </div>

              {/* Location & Coordinates */}
              <div className="detail-section">
                <h3 className="section-heading">
                  <MapPin size={16} />
                  <span>Waste Location & Geolocation Coordinates</span>
                </h3>

                <div className="location-info-box">
                  <div className="location-meta-grid">
                    <div className="loc-item">
                      <span className="loc-label">Address / Landmark</span>
                      <span className="loc-value">{task.address || task.landmark || 'No address specified'}</span>
                    </div>

                    <div className="loc-item">
                      <span className="loc-label">Latitude</span>
                      <span className="loc-value mono-val">
                        {lat !== undefined && lat !== null ? `${Number(lat).toFixed(6)}° N` : 'Not recorded'}
                      </span>
                    </div>

                    <div className="loc-item">
                      <span className="loc-label">Longitude</span>
                      <span className="loc-value mono-val">
                        {lng !== undefined && lng !== null ? `${Number(lng).toFixed(6)}° E` : 'Not recorded'}
                      </span>
                    </div>

                    <div className="loc-item">
                      <span className="loc-label">Status</span>
                      <span className="loc-value">{formatStatus(task.status)}</span>
                    </div>
                  </div>

                  {/* Mapping Website Link */}
                  {lat && lng ? (
                    <div className="maps-action-bar">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-open-maps"
                      >
                        <MapPin size={15} />
                        <span>Open Waste Coordinates in Google Maps</span>
                        <ExternalLink size={14} />
                      </a>
                      <span className="maps-hint">
                        Opens live turn-by-turn navigation in a new tab.
                      </span>
                    </div>
                  ) : (
                    <div className="no-coords-notice">
                      <Info size={15} />
                      <span>Device geolocation coordinates were not recorded at submission time for this report.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Citizen Waste Photograph */}
              <div className="detail-section">
                <h3 className="section-heading">
                  <Camera size={16} />
                  <span>Citizen Waste Photograph Evidence</span>
                </h3>

                {photoSrc ? (
                  <div className="waste-photo-card">
                    <div className="photo-container">
                      <img
                        src={photoSrc}
                        alt={`Citizen evidence for ${compId}`}
                        className="waste-full-image"
                      />
                    </div>
                    <div className="photo-caption">
                      <span><strong>Evidence File:</strong> {task.image ? task.image.split(/[\\/]/).pop() : 'waste_photo.jpg'}</span>
                      <a
                        href={photoSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-view-orig"
                      >
                        <span>View Full Image</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="no-photo-box">
                    <Camera size={28} className="text-muted" />
                    <p>No photograph was attached by the citizen with this complaint.</p>
                  </div>
                )}
              </div>

              {/* Completion Evidence (if Resolved) */}
              {(currentStatus === 'RESOLVED') && (task.completionImage || task.resolutionNote || task.completionEvidence) && (
                <div className="detail-section completion-evidence-section">
                  <div className="completion-card-header">
                    <CheckCircle2 size={20} className="text-success" />
                    <div>
                      <h3 className="section-heading success-heading">
                        Field Resolution & Completion Evidence
                      </h3>
                      <span className="completion-meta">
                        Remediated by {task.assignedWorker?.name || user?.name || 'Assigned Worker'} on {formatDateTime(task.completedAt || task.updatedAt)}
                      </span>
                    </div>
                  </div>

                  {completionPhotoSrc && (
                    <div className="completion-photo-wrapper">
                      <img
                        src={completionPhotoSrc}
                        alt="Cleaned site evidence"
                        className="completion-img"
                      />
                      <span className="completion-badge">Site Decontaminated & Cleared</span>
                    </div>
                  )}

                  {(task.resolutionNote || task.completionEvidence?.resolutionNote) && (
                    <div className="completion-notes-box">
                      <strong>Remediation Note:</strong>
                      <p>{task.resolutionNote || task.completionEvidence?.resolutionNote}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Status History & Audit Timeline Card */}
            <div className="detail-card timeline-card">
              <h3 className="section-heading">
                <Clock size={16} />
                <span>Status History & Audit Timeline</span>
              </h3>

              <div className="task-timeline-container">
                <div className="timeline-node">
                  <div className="node-marker">
                    <div className="marker-dot" />
                    <div className="marker-line" />
                  </div>
                  <div className="node-content">
                    <div className="node-header">
                      <strong className="node-label">Reported by Citizen</strong>
                      <span className="node-timestamp">{formatDateTime(task.createdAt)}</span>
                    </div>
                    <p className="node-desc">Waste incident logged into SmartWaste system.</p>
                  </div>
                </div>

                {task.verifiedBy && (
                  <div className="timeline-node">
                    <div className="node-marker">
                      <div className="marker-dot" />
                      <div className="marker-line" />
                    </div>
                    <div className="node-content">
                      <div className="node-header">
                        <strong className="node-label">Verified by Admin</strong>
                        <span className="node-timestamp">{formatDateTime(task.updatedAt)}</span>
                      </div>
                      <p className="node-desc">Complaint verified by {task.verifiedBy.name || 'Municipal Admin'}.</p>
                    </div>
                  </div>
                )}

                {task.assignedWorker && (
                  <div className="timeline-node">
                    <div className="node-marker">
                      <div className="marker-dot" />
                      {task.completedAt ? <div className="marker-line" /> : null}
                    </div>
                    <div className="node-content">
                      <div className="node-header">
                        <strong className="node-label">Assigned to Worker</strong>
                        <span className="node-timestamp">{formatDateTime(task.updatedAt)}</span>
                      </div>
                      <p className="node-desc">Assigned to {task.assignedWorker.name || 'Worker'} for field cleanup.</p>
                    </div>
                  </div>
                )}

                {task.completedAt && (
                  <div className="timeline-node">
                    <div className="node-marker">
                      <div className="marker-dot" />
                    </div>
                    <div className="node-content">
                      <div className="node-header">
                        <strong className="node-label">Task Resolved & Certified</strong>
                        <span className="node-timestamp">{formatDateTime(task.completedAt)}</span>
                      </div>
                      <p className="node-desc">Hazardous waste cleared and certified with photographic evidence.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Assigned Worker Info & Work Actions */}
          <div className="detail-sidebar-col">
            {/* Assigned Worker Profile Card */}
            <div className="sidebar-card worker-profile-card">
              <div className="worker-header">
                <div className="worker-avatar-small">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h4 className="worker-box-name">{task.assignedWorker?.name || user?.name || 'Assigned Specialist'}</h4>
                  <span className="worker-box-id">{task.assignedWorker?.email || user?.email || 'N/A'}</span>
                </div>
              </div>

              <div className="worker-details-list">
                <div className="worker-detail-item">
                  <span className="detail-label">Specialist Role:</span>
                  <span className="detail-val">{task.assignedWorker?.role || user?.role || 'WORKER'}</span>
                </div>
                <div className="worker-detail-item">
                  <span className="detail-label">Phone:</span>
                  <span className="detail-val">{task.assignedWorker?.phone || user?.phone || 'Not recorded'}</span>
                </div>
                <div className="worker-detail-item">
                  <span className="detail-label">Status:</span>
                  <span className="detail-val">{formatStatus(task.status)}</span>
                </div>
              </div>
            </div>

            {/* WORKER ACTION PANEL 1: Start Work (for 'ASSIGNED') */}
            {currentStatus === 'ASSIGNED' && (
              <div className="sidebar-card action-card action-card-start">
                <div className="action-card-header">
                  <Truck size={18} className="action-header-icon start-icon" />
                  <h4>Initiate Field Remediation</h4>
                </div>
                <p className="action-help-text">
                  Mark this task as active once you arrive at the waste site with your safety team and vehicle.
                </p>

                <form onSubmit={handleStartWork} className="action-form">
                  <div className="form-group">
                    <label htmlFor="startNote" className="form-label">
                      On-Site Arrival Note <span className="text-optional">(Optional)</span>
                    </label>
                    <textarea
                      id="startNote"
                      className="form-textarea"
                      placeholder="e.g. Arrived on site with containment equipment. Site secured."
                      rows={3}
                      value={startNote}
                      onChange={(e) => setStartNote(e.target.value)}
                      disabled={isStarting}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-submit-action btn-start-work"
                    disabled={isStarting}
                  >
                    <Truck size={16} />
                    <span>{isStarting ? 'Starting Work...' : 'Start Work (In Progress)'}</span>
                  </button>
                </form>
              </div>
            )}

            {/* WORKER ACTION PANEL 2: Resolve & Complete Work (for 'IN_PROGRESS') */}
            {currentStatus === 'IN_PROGRESS' && (
              <div className="sidebar-card action-card action-card-resolve">
                <div className="action-card-header">
                  <CheckCircle2 size={18} className="action-header-icon resolve-icon" />
                  <h4>Complete & Resolve Task</h4>
                </div>
                <p className="action-help-text">
                  Strictly requires photographic evidence of the cleared waste site and a detailed resolution note.
                </p>

                <form onSubmit={handleResolveTask} className="action-form">
                  {/* Photo Upload Field */}
                  <div className="form-group">
                    <label className="form-label">
                      Cleanup Photo Evidence <span className="text-required">*</span>
                    </label>

                    {completionPhotoUrl ? (
                      <div className="photo-upload-preview">
                        <img
                          src={completionPhotoUrl}
                          alt="Cleanup preview"
                          className="preview-img"
                        />
                        <div className="preview-meta">
                          <span className="file-name" title={completionPhotoName}>
                            {completionPhotoName || 'photo_evidence.jpg'}
                          </span>
                          <button
                            type="button"
                            className="btn-change-photo"
                            onClick={() => {
                              setCompletionPhotoUrl('');
                              setCompletionPhotoName('');
                              setCompletionPhotoFile(null);
                            }}
                          >
                            Remove / Change Photo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="photo-upload-zone">
                        <input
                          type="file"
                          id="cleanupPhoto"
                          accept="image/*"
                          className="file-input-hidden"
                          onChange={handlePhotoUpload}
                        />
                        <label htmlFor="cleanupPhoto" className="file-upload-label">
                          <Upload size={22} className="upload-icon" />
                          <span className="upload-title">Click to upload completion photo</span>
                          <span className="upload-hint">PNG, JPG, or WEBP up to 5MB</span>
                        </label>

                        {/* Quick Demo Photo Option */}
                        <div className="quick-demo-photo-bar">
                          <span>or for testing:</span>
                          <button
                            type="button"
                            className="btn-use-sample"
                            onClick={handleUseSamplePhoto}
                          >
                            <Sparkles size={12} /> Use Demo Cleaned Photo
                          </button>
                        </div>
                      </div>
                    )}

                    {photoError && <div className="field-error-msg">{photoError}</div>}
                  </div>

                  {/* Resolution Note Field */}
                  <div className="form-group">
                    <label htmlFor="resolutionNote" className="form-label">
                      Resolution Note <span className="text-required">*</span>
                    </label>
                    <textarea
                      id="resolutionNote"
                      className={`form-textarea ${noteError ? 'textarea-error' : ''}`}
                      placeholder="Describe actions taken (e.g. Hazardous drums sealed, neutralized with absorbent polymer, and transported to disposal facility)."
                      rows={4}
                      value={resolutionNote}
                      onChange={(e) => {
                        setResolutionNote(e.target.value);
                        if (noteError) setNoteError('');
                      }}
                      disabled={isResolving}
                    />
                    <div className="char-count">
                      {resolutionNote.trim().length} chars (minimum 10 required)
                    </div>
                    {noteError && <div className="field-error-msg">{noteError}</div>}
                  </div>

                  <button
                    type="submit"
                    className="btn-submit-action btn-resolve-task"
                    disabled={isResolving}
                  >
                    <CheckCircle2 size={16} />
                    <span>{isResolving ? 'Submitting Resolution...' : 'Submit Resolution & Evidence'}</span>
                  </button>
                </form>
              </div>
            )}

            {/* Resolved Celebration Banner */}
            {currentStatus === 'RESOLVED' && (
              <div className="sidebar-card action-card-completed">
                <div className="completed-badge-icon">
                  <CheckCircle2 size={28} />
                </div>
                <h4>Task Remediated & Certified</h4>
                <p>
                  This hazardous waste complaint has been completed and verified with photographic cleanup evidence.
                </p>
                <div className="completed-meta-box">
                  <div className="meta-pair">
                    <span>Resolved by:</span>
                    <strong>{task.assignedWorker?.name || user?.name || 'Assigned Worker'}</strong>
                  </div>
                  <div className="meta-pair">
                    <span>Date:</span>
                    <strong>{formatDateTime(task.completedAt || task.updatedAt)}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
