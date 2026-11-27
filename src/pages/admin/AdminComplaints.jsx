import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Search,
  Filter,
  MapPin,
  Calendar,
  ShieldAlert,
  Factory,
  Layers,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Clock,
  UserCheck,
  Truck,
  XCircle,
  Eye
} from 'lucide-react';
import AdminNav from '../../components/AdminNav';
import Button from '../../components/Button';
import { api } from '../../services/api';
import { formatDateTime, formatCategory, formatStatus } from '../../utils/formatters';
import './AdminComplaints.css';

export default function AdminComplaints() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial filter values from query parameters if available
  const initialStatus = searchParams.get('status') || 'All';
  const initialCategory = searchParams.get('category') || 'All';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Load complaints from backend API
  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.admin.getComplaints({ limit: 100 });
      setComplaints(res.complaints || []);
    } catch (err) {
      console.error('Failed to load admin complaints:', err);
      setError(err.message || 'Failed to fetch complaints from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  // Update query params when status filter changes
  useEffect(() => {
    const nextParams = {};
    if (statusFilter !== 'All') nextParams.status = statusFilter;
    if (categoryFilter !== 'All') nextParams.category = categoryFilter;
    setSearchParams(nextParams, { replace: true });
  }, [statusFilter, categoryFilter, setSearchParams]);

  // Filter complaints list
  const filtered = complaints.filter((c) => {
    const compId = c.complaintId || c._id || '';
    const desc = c.description || '';
    const addr = c.address || c.landmark || '';

    const matchesSearch =
      !searchTerm.trim() ||
      compId.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      desc.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      addr.toLowerCase().includes(searchTerm.trim().toLowerCase());

    const cStatus = String(c.status || '').toUpperCase();
    const matchesStatus =
      statusFilter === 'All' ||
      cStatus === statusFilter.toUpperCase().replace(/\s+/g, '_');

    const cCategory = String(c.category || '').toUpperCase();
    const matchesCategory =
      categoryFilter === 'All' ||
      cCategory === categoryFilter.toUpperCase();

    const cPriority = String(c.priority || '').toUpperCase();
    const matchesPriority =
      priorityFilter === 'All' ||
      cPriority === priorityFilter.toUpperCase();

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setSearchParams({});
  };

  return (
    <div className="admin-page-root">
      <AdminNav />

      <main className="admin-main">
        <div className="container admin-container">
          {/* Header */}
          <div className="admin-page-header">
            <div>
              <div className="admin-breadcrumb">
                <Link to="/admin/dashboard">Admin Dashboard</Link>
                <span>/</span>
                <span>Complaints Management</span>
              </div>
              <h1 className="admin-page-title">Waste Complaint Triage & Records</h1>
              <p className="admin-page-subtitle">
                Review citizen hazard reports, verify photographic evidence, and dispatch specialized field sanitation teams.
              </p>
            </div>

            <div className="header-stat-pill">
              <span>Total in Registry: <strong>{complaints.length}</strong></span>
            </div>
          </div>

          {/* FILTER & SEARCH CARD */}
          <div className="admin-filter-card">
            <div className="filter-row-top">
              {/* Search Bar */}
              <div className="admin-search-wrapper">
                <Search size={18} className="admin-search-icon" />
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="Search by Complaint ID (e.g. SW-2026-1042) or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="admin-search-clear"
                    onClick={() => setSearchTerm('')}
                    title="Clear search"
                  >
                    <RotateCcw size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="filter-row-bottom">
              {/* Status Filter */}
              <div className="filter-select-group">
                <label htmlFor="admin-filter-status" className="filter-label">
                  Status:
                </label>
                <select
                  id="admin-filter-status"
                  className="admin-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending Verification</option>
                  <option value="Verified">Verified</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Category Filter */}
              <div className="filter-select-group">
                <label htmlFor="admin-filter-cat" className="filter-label">
                  Category:
                </label>
                <select
                  id="admin-filter-cat"
                  className="admin-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Biomedical">Biomedical</option>
                  <option value="Industrial">Industrial</option>
                  <option value="General">General Overflow</option>
                </select>
              </div>

              {/* Priority Filter */}
              <div className="filter-select-group">
                <label htmlFor="admin-filter-priority" className="filter-label">
                  Priority:
                </label>
                <select
                  id="admin-filter-priority"
                  className="admin-select"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="All">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {/* Reset button */}
              {(searchTerm || statusFilter !== 'All' || categoryFilter !== 'All' || priorityFilter !== 'All') && (
                <button
                  type="button"
                  className="btn-filter-reset"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* COMPLAINTS TABLE CARD */}
          <div className="admin-card complaints-table-card">
            <div className="card-header-row">
              <span className="results-counter">
                Showing <strong>{filtered.length}</strong> of <strong>{complaints.length}</strong> complaints
              </span>
            </div>

            {loading && complaints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
                <Clock size={32} className="spin-icon" style={{ color: '#059669', margin: '0 auto 0.75rem' }} />
                <p>Loading complaints from server...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="admin-empty-state">
                <div className="admin-empty-icon">
                  <ClipboardList size={40} />
                </div>
                <h3 className="empty-heading">No Complaints Found</h3>
                <p className="empty-subtext">
                  No records match your selected search query or filter criteria.
                </p>
                <button type="button" className="btn-admin-secondary" onClick={handleResetFilters}>
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Complaint ID</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Submission Date</th>
                      <th>Location Information</th>
                      <th>Status</th>
                      <th className="th-action">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => {
                      const compId = c.complaintId || c._id;
                      const cat = c.category || 'GENERAL';
                      const stat = c.status || 'PENDING';
                      const prio = c.priority || 'MEDIUM';
                      const locText =
                        c.latitude && c.longitude
                          ? `${c.latitude}°, ${c.longitude}°`
                          : c.address || 'Location Given';

                      return (
                        <tr
                          key={c._id || compId}
                          className="admin-row-clickable"
                          onClick={() => navigate(`/admin/complaints/${compId}`)}
                        >
                          <td>
                            <div className="complaint-id-cell">
                              <span className="complaint-code">{compId}</span>
                            </div>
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
                              <span>{formatDateTime(c.createdAt)}</span>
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
                              <span>Manage</span>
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
          </div>
        </div>
      </main>
    </div>
  );
}
