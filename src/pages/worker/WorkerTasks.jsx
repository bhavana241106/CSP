import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckSquare,
  Search,
  Filter,
  MapPin,
  Calendar,
  Clock,
  Truck,
  CheckCircle2,
  ShieldAlert,
  Factory,
  Layers,
  ArrowRight,
  ExternalLink,
  Image as ImageIcon,
  AlertTriangle,
  RotateCcw,
  User,
  ShieldCheck
} from 'lucide-react';
import WorkerNav from '../../components/WorkerNav';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { api, getImageUrl } from '../../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../../utils/formatters';
import './WorkerTasks.css';

export default function WorkerTasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'ALL';

  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.worker.getTasks();
      setTasks(res.tasks || []);
    } catch (err) {
      console.error('Failed to load worker tasks:', err);
      setError(err.message || 'Failed to fetch assigned tasks from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Update status filter if query param changes
  useEffect(() => {
    const s = searchParams.get('status');
    if (s) {
      setStatusFilter(s);
    }
  }, [searchParams]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSearchParams({});
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const compId = t.complaintId || t._id || '';
    const desc = t.description || '';
    const addr = t.address || t.landmark || '';

    // Search match
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      const matchId = compId.toLowerCase().includes(q);
      const matchDesc = desc.toLowerCase().includes(q);
      const matchLandmark = addr.toLowerCase().includes(q);
      if (!matchId && !matchDesc && !matchLandmark) return false;
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      const taskStatus = String(t.status || '').toUpperCase();
      const filterTarget = statusFilter.toUpperCase().replace(/\s+/g, '_');
      if (taskStatus !== filterTarget) return false;
    }

    // Category filter
    if (categoryFilter !== 'ALL') {
      const taskCat = String(t.category || '').toUpperCase();
      if (taskCat !== categoryFilter.toUpperCase()) return false;
    }

    return true;
  });

  // Category Icon Helper
  const renderCategoryIcon = (category) => {
    switch (category) {
      case 'Biomedical':
        return <ShieldAlert size={14} className="cat-icon bio" />;
      case 'Industrial':
        return <Factory size={14} className="cat-icon ind" />;
      default:
        return <Layers size={14} className="cat-icon gen" />;
    }
  };

  // Priority Pill Helper
  const renderPriorityBadge = (priority) => {
    const p = (priority || 'Medium').toLowerCase();
    return <span className={`priority-pill priority-${p}`}>{priority || 'Medium'}</span>;
  };

  // Status Badge Helper
  const renderStatusBadge = (status) => {
    const s = (status || '').toLowerCase().replace(/_/g, ' ');
    if (s === 'assigned') {
      return (
        <span className="status-pill status-assigned">
          <Clock size={12} />
          Pending Start
        </span>
      );
    }
    if (s === 'in progress') {
      return (
        <span className="status-pill status-in-progress">
          <Truck size={12} />
          In Progress
        </span>
      );
    }
    if (s === 'resolved') {
      return (
        <span className="status-pill status-resolved">
          <CheckCircle2 size={12} />
          Resolved
        </span>
      );
    }
    return <span className="status-pill status-default">{status}</span>;
  };

  return (
    <div className="worker-tasks-page">
      <WorkerNav />

      <main className="container worker-tasks-container">
        {/* Page Header */}
        <div className="tasks-page-header">
          <div>
            <div className="tasks-breadcrumb">
              <Link to="/worker/dashboard">Worker Portal</Link>
              <span>/</span>
              <span>Assigned Tasks</span>
            </div>
            <h1 className="tasks-page-title">Assigned Field Tasks</h1>
            <p className="tasks-page-sub">
              Managing field assignments for <strong className="worker-highlight">{user?.name || 'Field Worker'}</strong> ({user?.phone || user?.email || 'Active Unit'})
            </p>
          </div>

          <div className="header-meta-badge">
            <ShieldCheck size={16} />
            <span>{tasks.length} Total Task{tasks.length !== 1 ? 's' : ''} on Record</span>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="tasks-toolbar-card">
          <div className="toolbar-search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="tasks-search-input"
              placeholder="Search by Complaint ID (e.g. SW-2026), location, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => setSearchTerm('')}
              >
                &times;
              </button>
            )}
          </div>

          <div className="toolbar-filters">
            {/* Status Filter */}
            <div className="filter-group">
              <label htmlFor="status-select" className="filter-label">Status:</label>
              <select
                id="status-select"
                className="filter-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  if (e.target.value === 'ALL') {
                    setSearchParams({});
                  } else {
                    setSearchParams({ status: e.target.value });
                  }
                }}
              >
                <option value="ALL">All Statuses</option>
                <option value="Assigned">Pending Start (Assigned)</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="filter-group">
              <label htmlFor="category-select" className="filter-label">Category:</label>
              <select
                id="category-select"
                className="filter-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                <option value="Biomedical">Biomedical</option>
                <option value="Industrial">Industrial</option>
                <option value="General">General</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            {(searchTerm || statusFilter !== 'ALL' || categoryFilter !== 'ALL') && (
              <button
                type="button"
                className="btn-reset-filters"
                onClick={handleClearFilters}
                title="Reset all search filters"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Counter Banner */}
        <div className="results-counter-bar">
          <span>
            Showing <strong>{filteredTasks.length}</strong> of {tasks.length} task{tasks.length !== 1 ? 's' : ''} assigned to you
          </span>
          {statusFilter !== 'ALL' && (
            <span className="active-filter-tag">
              Status: <strong>{statusFilter}</strong>
            </span>
          )}
          {categoryFilter !== 'ALL' && (
            <span className="active-filter-tag">
              Category: <strong>{categoryFilter}</strong>
            </span>
          )}
        </div>

        {/* Task Cards Grid */}
        {loading && tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#6b7280' }}>
            <Clock size={36} className="spin-icon" style={{ color: '#059669', margin: '0 auto 1rem' }} />
            <p>Loading assigned field tasks from server...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="tasks-empty-card">
            <div className="empty-icon-wrap">
              <AlertTriangle size={32} />
            </div>
            <h3>No matching tasks found</h3>
            <p>
              {tasks.length === 0
                ? 'There are currently no tasks assigned to your worker account.'
                : 'No assigned tasks match your search or filter criteria. Try resetting the filters.'}
            </p>
            {(searchTerm || statusFilter !== 'ALL' || categoryFilter !== 'ALL') && (
              <Button variant="outline" size="sm" onClick={handleClearFilters}>
                Clear All Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="tasks-cards-grid">
            {filteredTasks.map((task) => {
              const compId = task.complaintId || task._id;
              const cat = task.category || 'GENERAL';
              const stat = task.status || 'ASSIGNED';
              const prio = task.priority || 'MEDIUM';
              const locText =
                task.latitude && task.longitude
                  ? `${task.latitude.toFixed(4)}° N, ${task.longitude.toFixed(4)}° E`
                  : task.address || 'Location Specified';

              return (
                <div key={task._id || compId} className="task-detail-card">
                  {/* Card Header */}
                  <div className="task-card-header">
                    <div className="header-left">
                      <span className="task-id-badge">{compId}</span>
                      <span className="task-category-badge">
                        {renderCategoryIcon(cat)}
                        <span>{formatCategory(cat)} Waste</span>
                      </span>
                    </div>
                    <div className="header-right">
                      {renderPriorityBadge(prio)}
                      {renderStatusBadge(stat)}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="task-card-body">
                    {/* Photo Preview Column */}
                    <div className="task-card-media">
                      {task.image || task.photoUrl ? (
                        <div className="task-media-thumb">
                          <img
                            src={getImageUrl(task.image || task.photoUrl)}
                            alt={`Waste at ${task.address || compId}`}
                            className="task-thumb-img"
                          />
                          <span className="media-tag">Citizen Evidence</span>
                        </div>
                      ) : (
                        <div className="task-media-placeholder">
                          <ImageIcon size={28} />
                          <span>No Photo Provided</span>
                        </div>
                      )}

                      {/* Completion Photo Thumbnail if Resolved */}
                      {(task.completionImage || task.completionEvidence?.photoUrl) && (
                        <div className="task-media-thumb completion-thumb">
                          <img
                            src={getImageUrl(task.completionImage || task.completionEvidence?.photoUrl)}
                            alt="Resolved site evidence"
                            className="task-thumb-img"
                          />
                          <span className="media-tag completion-tag">Cleanup Evidence</span>
                        </div>
                      )}
                    </div>

                    {/* Details Info Column */}
                    <div className="task-card-content">
                      <p className="task-description" title={task.description}>
                        {task.description}
                      </p>

                      <div className="task-meta-grid">
                        {/* Landmark / Address */}
                        <div className="meta-row">
                          <MapPin size={15} className="meta-icon" />
                          <div>
                            <strong className="meta-label">Landmark / Area:</strong>
                            <span className="meta-value">
                              {task.address || task.landmark || 'Location specified'}
                            </span>
                          </div>
                        </div>

                        {/* Coordinates */}
                        <div className="meta-row">
                          <Clock size={15} className="meta-icon" />
                          <div>
                            <strong className="meta-label">Device Coordinates:</strong>
                            <span className="meta-value">
                              {task.latitude && task.longitude ? (
                                <span className="coord-string">
                                  {task.latitude.toFixed(4)}° N, {task.longitude.toFixed(4)}° E
                                </span>
                              ) : (
                                <span className="text-muted">Not recorded</span>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Assigned Date */}
                        <div className="meta-row">
                          <Calendar size={15} className="meta-icon" />
                          <div>
                            <strong className="meta-label">Assigned:</strong>
                            <span className="meta-value">
                              {formatDateTime(task.updatedAt || task.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="task-card-footer">
                    <div className="footer-left">
                      {task.latitude && task.longitude && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${task.latitude},${task.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-map-link"
                          title="Open coordinates in Google Maps"
                        >
                          <MapPin size={13} />
                          <span>Maps Navigation</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>

                    <div className="footer-right">
                      <Link
                        to={`/worker/tasks/${compId}`}
                        className="btn-task-action"
                      >
                        <span>
                          {String(stat).toUpperCase() === 'ASSIGNED'
                            ? 'Start Work & Update'
                            : String(stat).toUpperCase() === 'IN_PROGRESS'
                            ? 'Resolve Task'
                            : 'View Task Details'}
                        </span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
