import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Clock,
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Factory,
  Layers,
  MapPin,
  Calendar,
  User,
  ExternalLink,
  Eye,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Phone,
  Compass
} from 'lucide-react';
import WorkerNav from '../../components/WorkerNav';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../../utils/formatters';
import './WorkerDashboard.css';

export default function WorkerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, assigned: 0, inProgress: 0, resolved: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.worker.getTasks();
      const list = res.tasks || [];
      setTasks(list);

      const total = list.length;
      const assigned = list.filter((t) => String(t.status).toUpperCase() === 'ASSIGNED').length;
      const inProgress = list.filter((t) => String(t.status).toUpperCase() === 'IN_PROGRESS').length;
      const resolved = list.filter((t) => String(t.status).toUpperCase() === 'RESOLVED').length;

      setStats({ total, assigned, inProgress, resolved });

      // Sort so active tasks (IN_PROGRESS, ASSIGNED) come first
      const sorted = [...list].sort((a, b) => {
        const order = { IN_PROGRESS: 0, ASSIGNED: 1, RESOLVED: 2 };
        const oa = order[String(a.status).toUpperCase()] ?? 3;
        const ob = order[String(b.status).toUpperCase()] ?? 3;
        if (oa !== ob) return oa - ob;
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      });
      setRecentTasks(sorted.slice(0, 5));
    } catch (err) {
      console.error('Failed to load worker tasks:', err);
      setError(err.message || 'Failed to fetch worker tasks from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Helper to render category icon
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

  // Helper for priority badge
  const renderPriorityBadge = (priority) => {
    const p = (priority || 'Medium').toLowerCase();
    return <span className={`priority-pill priority-${p}`}>{priority || 'Medium'}</span>;
  };

  // Helper for status badge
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
    <div className="worker-dashboard-page">
      <WorkerNav />

      <main className="container worker-dashboard-container">
        {/* Worker Profile Header Banner */}
        <section className="worker-profile-banner">
          <div className="worker-profile-info">
            <div className="worker-avatar">
              <Truck size={28} />
            </div>
            <div className="worker-details">
              <div className="worker-title-row">
                <h1 className="worker-name">{user?.name || 'Field Sanitation Worker'}</h1>
                <span className="worker-badge-id">WORKER</span>
                <span className="worker-badge-zone">Active Field Unit</span>
              </div>
              <p className="worker-role-desc">
                <ShieldCheck size={14} className="inline-icon" />
                <span>Municipal Sanitation &amp; Hazardous Containment Unit</span>
                {user?.phone && (
                  <span className="worker-contact-tag">
                    <Phone size={13} className="inline-icon" /> {user.phone}
                  </span>
                )}
                {user?.email && (
                  <span className="worker-contact-tag" style={{ marginLeft: '0.5rem' }}>
                    {user.email}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="worker-banner-actions">
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
              className="btn-worker-refresh"
              title="Refresh task data from server"
            >
              <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
              <span>Refresh</span>
            </Button>
            <Button
              to="/worker/tasks"
              variant="primary"
              size="sm"
            >
              <span>View All Tasks</span>
              <ArrowRight size={14} />
            </Button>
          </div>
        </section>

        {/* 4 Summary Stat Metric Cards */}
        <section className="worker-stats-grid">
          <div className="worker-stat-card card-total">
            <div className="stat-card-icon">
              <CheckSquare size={22} />
            </div>
            <div className="stat-card-body">
              <span className="stat-label">Total Assigned</span>
              <div className="stat-value">{stats.total}</div>
              <span className="stat-hint">All tasks on your roster</span>
            </div>
          </div>

          <div className="worker-stat-card card-pending">
            <div className="stat-card-icon">
              <Clock size={22} />
            </div>
            <div className="stat-card-body">
              <span className="stat-label">Pending Start</span>
              <div className="stat-value">{stats.assigned}</div>
              <span className="stat-hint">Assigned, awaiting arrival</span>
            </div>
          </div>

          <div className="worker-stat-card card-progress">
            <div className="stat-card-icon">
              <Truck size={22} />
            </div>
            <div className="stat-card-body">
              <span className="stat-label">Tasks In Progress</span>
              <div className="stat-value">{stats.inProgress}</div>
              <span className="stat-hint">Active remediation on-site</span>
            </div>
          </div>

          <div className="worker-stat-card card-completed">
            <div className="stat-card-icon">
              <CheckCircle2 size={22} />
            </div>
            <div className="stat-card-body">
              <span className="stat-label">Completed & Resolved</span>
              <div className="stat-value">{stats.resolved}</div>
              <span className="stat-hint">Remediated with evidence</span>
            </div>
          </div>
        </section>

        {/* Action Highlights or Priority Callout if pending tasks exist */}
        {stats.assigned > 0 && (
          <div className="worker-callout-banner">
            <div className="callout-content">
              <AlertTriangle size={20} className="callout-icon" />
              <div>
                <strong className="callout-title">
                  You have {stats.assigned} task{stats.assigned > 1 ? 's' : ''} awaiting field start.
                </strong>
                <p className="callout-sub">
                  Inspect the waste site details, capture coordinates in maps, and initiate on-site remediation.
                </p>
              </div>
            </div>
            <Button
              to="/worker/tasks?status=Assigned"
              variant="outline"
              size="sm"
              className="btn-callout-action"
            >
              Start Tasks
            </Button>
          </div>
        )}

        {/* Recent Assigned Tasks Section */}
        <section className="worker-recent-section">
          <div className="section-header">
            <div>
              <h2 className="section-title">Recent Assigned Tasks</h2>
              <p className="section-subtitle">
                Overview of your latest hazardous waste work orders and field remediation activities.
              </p>
            </div>
            <Link to="/worker/tasks" className="view-all-link">
              <span>View all {stats.total} tasks</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading && recentTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
              <RefreshCw size={32} className="spin-icon" style={{ color: '#059669', margin: '0 auto 0.75rem' }} />
              <p>Loading assigned field tasks from server...</p>
            </div>
          ) : recentTasks.length === 0 ? (
            <div className="worker-empty-state">
              <div className="empty-state-icon">
                <CheckSquare size={36} />
              </div>
              <h3>No tasks currently assigned</h3>
              <p>
                There are no open hazardous waste complaints assigned to your worker account right now.
                New verified complaints assigned by municipal health authorities will appear here.
              </p>
            </div>
          ) : (
            <div className="worker-tasks-table-wrapper">
              <table className="worker-tasks-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Location / Landmark</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th className="th-actions">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTasks.map((task) => {
                    const taskId = task.complaintId || task._id;
                    const cat = task.category || 'GENERAL';
                    const stat = task.status || 'ASSIGNED';
                    const prio = task.priority || 'MEDIUM';
                    const locText =
                      task.latitude && task.longitude
                        ? `${task.latitude}°, ${task.longitude}°`
                        : task.address || 'Coordinates Recorded';

                    return (
                      <tr key={task._id || taskId} className="task-row">
                        <td className="td-id">
                          <Link to={`/worker/tasks/${taskId}`} className="task-id-link">
                            {taskId}
                          </Link>
                        </td>
                        <td className="td-category">
                          <span className="cat-badge">
                            {renderCategoryIcon(cat)}
                            <span>{formatCategory(cat)}</span>
                          </span>
                        </td>
                        <td className="td-priority">
                          {renderPriorityBadge(prio)}
                        </td>
                        <td className="td-location">
                          <div className="location-cell">
                            <MapPin size={13} className="loc-pin" />
                            <span className="loc-text" title={locText}>
                              {locText}
                            </span>
                          </div>
                        </td>
                        <td className="td-status">
                          {renderStatusBadge(stat)}
                        </td>
                        <td className="td-updated">
                          <span className="timestamp-text">
                            {formatDateTime(task.updatedAt || task.createdAt)}
                          </span>
                        </td>
                        <td className="td-actions">
                          <Link
                            to={`/worker/tasks/${taskId}`}
                            className="btn-task-inspect"
                            title="View task details and update status"
                          >
                            <span>Inspect</span>
                            <ArrowRight size={13} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Quick Guidelines Card */}
        <section className="worker-guidelines-card">
          <div className="guidelines-header">
            <ShieldCheck size={20} className="guide-icon" />
            <h3>Field Worker Safety & Protocol Guidelines</h3>
          </div>
          <div className="guidelines-grid">
            <div className="guide-item">
              <span className="guide-number">1</span>
              <div>
                <strong>Verify Site Coordinates</strong>
                <p>Use the built-in mapping link to navigate safely to the citizen-reported disposal spot.</p>
              </div>
            </div>
            <div className="guide-item">
              <span className="guide-number">2</span>
              <div>
                <strong>Change Status to In Progress</strong>
                <p>Mark the task when you arrive on site so municipal dispatchers and citizens see real-time action.</p>
              </div>
            </div>
            <div className="guide-item">
              <span className="guide-number">3</span>
              <div>
                <strong>Photographic Cleanup Evidence</strong>
                <p>Upload a clear photo of the cleared and sanitized site together with remediation details to resolve.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
