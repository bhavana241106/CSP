/**
 * Centralized API Service for SmartWaste
 * Handles token attachment, JSON/multipart serialization, and standardized error handling.
 */

const normalizeApiBaseUrl = (rawUrl) => {
  const cleaned = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!cleaned) return 'http://localhost:5000/api';
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
);

const TOKEN_KEY = 'smartwaste_token';
const USER_KEY = 'smartwaste_user';

/**
 * Resolves static image URLs (e.g. /uploads/complaint-xxx.png) to full URLs
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (
    imagePath.startsWith('data:') ||
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://')
  ) {
    return imagePath;
  }
  const rootServerUrl = API_BASE_URL.replace(/\/api\/?$/, '');
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${rootServerUrl}${cleanPath}`;
};

/**
 * Core HTTP Request Wrapper
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = { ...options.headers };

  // Attach JWT Bearer token if present
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Handle request body
  let body = options.body;
  if (body && !(body instanceof FormData) && typeof body === 'object') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const config = {
    ...options,
    headers,
    body
  };

  try {
    const response = await fetch(url, config);

    // Parse response body
    let data = null;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      const errorMessage =
        (data && typeof data === 'object' && data.message) ||
        (typeof data === 'string' && data) ||
        `Request failed with status ${response.status}`;

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;

      // Handle token expiration / unauthorized
      if (response.status === 401 && token) {
        // If token was rejected as invalid or expired on a protected call
        console.warn('[SmartWaste API] Session expired or invalid token.');
      }

      throw error;
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
      const networkError = new Error(
        'Unable to connect to SmartWaste server. Please ensure the backend is running on port 5000.'
      );
      networkError.status = 0;
      throw networkError;
    }
    throw err;
  }
}

export const api = {
  // Authentication Endpoints
  auth: {
    register: (userData) =>
      request('/auth/register', {
        method: 'POST',
        body: userData
      }),

    login: (credentials) =>
      request('/auth/login', {
        method: 'POST',
        body: credentials
      }),

    getMe: () =>
      request('/auth/me', {
        method: 'GET'
      })
  },

  // Citizen Complaint Endpoints
  complaints: {
    create: (formData) =>
      request('/complaints', {
        method: 'POST',
        body: formData
      }),

    getMy: () =>
      request('/complaints/my', {
        method: 'GET'
      }),

    getById: (id) =>
      request(`/complaints/${encodeURIComponent(id)}`, {
        method: 'GET'
      })
  },

  // Authority & Admin Endpoints
  admin: {
    getDashboard: () =>
      request('/admin/dashboard', {
        method: 'GET'
      }),

    getComplaints: (params = {}) => {
      const query = new URLSearchParams();
      if (params.status && params.status !== 'All') query.set('status', params.status);
      if (params.category && params.category !== 'All') query.set('category', params.category);
      if (params.priority && params.priority !== 'All') query.set('priority', params.priority);
      if (params.search) query.set('search', params.search);
      if (params.page) query.set('page', params.page);
      if (params.limit) query.set('limit', params.limit);

      const qs = query.toString();
      return request(`/admin/complaints${qs ? `?${qs}` : ''}`, {
        method: 'GET'
      });
    },

    getComplaintById: (id) =>
      request(`/admin/complaints/${encodeURIComponent(id)}`, {
        method: 'GET'
      }),

    verifyComplaint: (id) =>
      request(`/admin/complaints/${encodeURIComponent(id)}/verify`, {
        method: 'PATCH'
      }),

    rejectComplaint: (id, rejectionReason) =>
      request(`/admin/complaints/${encodeURIComponent(id)}/reject`, {
        method: 'PATCH',
        body: { rejectionReason }
      }),

    updatePriority: (id, priority) =>
      request(`/admin/complaints/${encodeURIComponent(id)}/priority`, {
        method: 'PATCH',
        body: { priority }
      }),

    getWorkers: () =>
      request('/admin/workers', {
        method: 'GET'
      }),

    assignWorker: (id, workerId) =>
      request(`/admin/complaints/${encodeURIComponent(id)}/assign`, {
        method: 'PATCH',
        body: { workerId }
      })
  },

  // Field Worker Endpoints
  worker: {
    getTasks: (params = {}) => {
      const query = new URLSearchParams();
      if (params.status && params.status !== 'All') query.set('status', params.status);
      if (params.category && params.category !== 'All') query.set('category', params.category);

      const qs = query.toString();
      return request(`/worker/tasks${qs ? `?${qs}` : ''}`, {
        method: 'GET'
      });
    },

    getTaskById: (id) =>
      request(`/worker/tasks/${encodeURIComponent(id)}`, {
        method: 'GET'
      }),

    startTask: (id) =>
      request(`/worker/tasks/${encodeURIComponent(id)}/start`, {
        method: 'PATCH'
      }),

    resolveTask: (id, formData) =>
      request(`/worker/tasks/${encodeURIComponent(id)}/resolve`, {
        method: 'PATCH',
        body: formData
      })
  }
};

export default api;
