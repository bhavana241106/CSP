/**
 * Date and String Formatting Utilities for SmartWaste
 */

export function formatDateTime(isoString) {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return String(isoString);
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return String(isoString);
  }
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function formatCategory(category) {
  if (!category) return 'General';
  const c = String(category).toUpperCase();
  if (c === 'BIOMEDICAL') return 'Biomedical';
  if (c === 'INDUSTRIAL') return 'Industrial';
  if (c === 'GENERAL') return 'General';
  return capitalize(category);
}

export function formatStatus(status) {
  if (!status) return 'Pending';
  const s = String(status).toUpperCase();
  if (s === 'IN_PROGRESS') return 'In Progress';
  if (s === 'PENDING') return 'Pending';
  if (s === 'VERIFIED') return 'Verified';
  if (s === 'REJECTED') return 'Rejected';
  if (s === 'ASSIGNED') return 'Assigned';
  if (s === 'RESOLVED') return 'Resolved';
  return s.split('_').map(capitalize).join(' ');
}

export function formatPriority(priority) {
  if (!priority) return 'Medium';
  const p = String(priority).toUpperCase();
  if (p === 'LOW') return 'Low';
  if (p === 'MEDIUM') return 'Medium';
  if (p === 'HIGH') return 'High';
  return capitalize(priority);
}
