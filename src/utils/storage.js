/**
 * Storage and Complaint Management Utility
 * Provides localStorage persistence, complaint operations, and demo records for SmartWaste.
 */

const STORAGE_KEY = 'smartwaste_complaints';

// High-quality SVG placeholders for initial sample demonstration records
const BIO_SAMPLE_IMG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23fef2f2"/><circle cx="300" cy="180" r="80" fill="%23fee2e2" stroke="%23ef4444" stroke-width="4"/><path d="M300 130 v60 M270 170 h60" stroke="%23dc2626" stroke-width="8" stroke-linecap="round"/><text x="300" y="290" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23991b1b" text-anchor="middle">Biomedical Waste Evidence</text><text x="300" y="320" font-family="sans-serif" font-size="14" fill="%23b91c1c" text-anchor="middle">Clinical syringes and sharps discarded near drainage culvert</text><text x="300" y="350" font-family="sans-serif" font-size="12" fill="%236b7280" text-anchor="middle">Coordinates: 16.3067° N, 80.4365° E</text></svg>`;

const INDUSTRIAL_SAMPLE_IMG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23fefce8"/><rect x="230" y="110" width="140" height="150" rx="20" fill="%23fef08a" stroke="%23ca8a04" stroke-width="4"/><path d="M250 150 h100 M250 185 h100 M250 220 h100" stroke="%23a16207" stroke-width="3"/><text x="300" y="295" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23854d0e" text-anchor="middle">Industrial Waste Evidence</text><text x="300" y="325" font-family="sans-serif" font-size="14" fill="%23a16207" text-anchor="middle">Leaking chemical barrels abandoned in buffer zone</text><text x="300" y="355" font-family="sans-serif" font-size="12" fill="%236b7280" text-anchor="middle">Coordinates: 16.3120° N, 80.4410° E</text></svg>`;

const GENERAL_SAMPLE_IMG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23f0fdf4"/><rect x="220" y="120" width="160" height="140" rx="12" fill="%23dcfce7" stroke="%2316a34a" stroke-width="4"/><path d="M200 120 h200 M270 90 h60 v30 h-60 z" fill="%23bbf7d0" stroke="%2316a34a" stroke-width="3"/><text x="300" y="295" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23166534" text-anchor="middle">Community Waste Overflow</text><text x="300" y="325" font-family="sans-serif" font-size="14" fill="%2315803d" text-anchor="middle">Commercial market dumping blocking stormwater channel</text><text x="300" y="355" font-family="sans-serif" font-size="12" fill="%236b7280" text-anchor="middle">Coordinates: 16.3015° N, 80.4280° E</text></svg>`;

export const CLEANED_SAMPLE_IMG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23f0fdf4"/><circle cx="300" cy="180" r="70" fill="%23bbf7d0" stroke="%2316a34a" stroke-width="4"/><path d="M265 180 l25 25 l50 -50" stroke="%2315803d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text x="300" y="295" font-family="sans-serif" font-size="20" font-weight="bold" fill="%2314532d" text-anchor="middle">Remediation Completed &amp; Cleared</text><text x="300" y="325" font-family="sans-serif" font-size="14" fill="%2315803d" text-anchor="middle">Hazardous materials safely containerized and transported</text><text x="300" y="355" font-family="sans-serif" font-size="12" fill="%236b7280" text-anchor="middle">Verification Sign-off Recorded</text></svg>`;

export const ACTIVE_WORKER_KEY = 'smartwaste_active_worker';

// Small list of clearly labelled demonstration field workers
export const DEMO_WORKERS = [
  {
    id: 'WRK-101',
    name: 'Ramesh Kumar',
    role: 'Biohazard & Clinical Waste Specialist',
    zone: 'Zone 1 (North District)',
    contact: '+91 98765 43210'
  },
  {
    id: 'WRK-102',
    name: 'Suresh Nair',
    role: 'Hazardous Chemical Response Lead',
    zone: 'Zone 2 (Industrial Belt)',
    contact: '+91 98765 43211'
  },
  {
    id: 'WRK-103',
    name: 'Anita Patel',
    role: 'Rapid Decontamination Officer',
    zone: 'Zone 3 (Central Commercial)',
    contact: '+91 98765 43212'
  },
  {
    id: 'WRK-104',
    name: 'David Raj',
    role: 'Heavy Sanitation & Compactor Unit',
    zone: 'Zone 4 (South Municipal)',
    contact: '+91 98765 43213'
  }
];

// Initial demonstration complaints illustrating each lifecycle state
export const SAMPLE_COMPLAINTS = [
  {
    id: 'SW-2026-1405',
    category: 'Biomedical',
    priority: 'High',
    description: 'Discarded clinical sharps container and biohazard packaging left beside dental clinic alley.',
    landmark: 'Dental Clinic Back Alley, North Market Sector',
    photoUrl: BIO_SAMPLE_IMG,
    photoName: 'dental_sharps_alley.jpg',
    location: {
      latitude: 16.3050,
      longitude: 80.4340,
      accuracy: 10,
      capturedAt: '2026-10-25 09:00 AM'
    },
    status: 'Assigned',
    assignedWorker: {
      id: 'WRK-101',
      name: 'Ramesh Kumar',
      role: 'Biohazard & Clinical Waste Specialist',
      zone: 'Zone 1 (North District)',
      contact: '+91 98765 43210',
      assignedAt: '2026-10-25 10:00 AM'
    },
    createdAt: '2026-10-25T09:00:00.000Z',
    updatedAt: '2026-10-25T10:00:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record assigned to Ramesh Kumar, ready to start work.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-25 09:00 AM',
        description: 'Citizen report filed with photo proof and coordinates.'
      },
      {
        status: 'Verified',
        label: 'Authority Verified',
        timestamp: '2026-10-25 09:40 AM',
        description: 'Health inspector verified Grade II hazard condition.'
      },
      {
        status: 'Assigned',
        label: 'Worker Assigned',
        timestamp: '2026-10-25 10:00 AM',
        description: 'Assigned to Ramesh Kumar (Biohazard Specialist, Zone 1).'
      }
    ]
  },
  {
    id: 'SW-2026-3011',
    category: 'Biomedical',
    priority: 'High',
    description: 'Fresh clinical packaging, used saline bottles, and disposable syringes dumped along the rear boundary wall of primary health clinic.',
    landmark: 'Behind Ward 14 Primary Health Clinic, Lake View Road',
    photoUrl: BIO_SAMPLE_IMG,
    photoName: 'clinic_syringes_dump.jpg',
    location: {
      latitude: 16.3085,
      longitude: 80.4390,
      accuracy: 10,
      capturedAt: '2026-10-25 10:15 AM'
    },
    status: 'Pending',
    createdAt: '2026-10-25T10:15:00.000Z',
    updatedAt: '2026-10-25T10:15:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record in Pending status, ready for admin verification.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-25 10:15 AM',
        description: 'Citizen report received with photographic proof and device coordinates.'
      }
    ]
  },
  {
    id: 'SW-2026-2150',
    category: 'General',
    priority: 'Medium',
    description: 'Overflowing open municipal garbage dump spilling across footpath and drainage line, creating stagnant dirty water and obstruction.',
    landmark: 'Main Vegetable Market Crossroads, Opposite Bank',
    photoUrl: GENERAL_SAMPLE_IMG,
    photoName: 'market_dump_overflow.jpg',
    location: {
      latitude: 16.3015,
      longitude: 80.4280,
      accuracy: 15,
      capturedAt: '2026-10-25 08:00 AM'
    },
    status: 'Verified',
    createdAt: '2026-10-25T08:00:00.000Z',
    updatedAt: '2026-10-25T09:30:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record illustrating Verified status pending worker allocation.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-25 08:00 AM',
        description: 'Citizen filed waste dumping report with photo evidence.'
      },
      {
        status: 'Verified',
        label: 'Authority Verified',
        timestamp: '2026-10-25 09:30 AM',
        description: 'Ward Sanitary Inspector verified urgency; approved for high-capacity compactor dispatch.'
      }
    ]
  },
  {
    id: 'SW-2026-1180',
    category: 'Industrial',
    priority: 'Critical',
    description: 'Pungent chemical barrels abandoned in empty industrial plot with signs of acid leakage onto soil.',
    landmark: 'Plot 44, Industrial Area Phase 1',
    photoUrl: INDUSTRIAL_SAMPLE_IMG,
    photoName: 'chemical_drums_plot44.jpg',
    location: {
      latitude: 16.3150,
      longitude: 80.4435,
      accuracy: 9,
      capturedAt: '2026-10-24 14:00 PM'
    },
    status: 'Assigned',
    assignedWorker: {
      id: 'WRK-102',
      name: 'Suresh Nair',
      role: 'Hazardous Chemical Response Lead',
      zone: 'Zone 2 (Industrial Belt)',
      assignedAt: '2026-10-24 16:30 PM'
    },
    createdAt: '2026-10-24T14:00:00.000Z',
    updatedAt: '2026-10-24T16:30:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record illustrating Assigned status with field specialist.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-24 02:00 PM',
        description: 'Citizen report received with chemical drum photographs.'
      },
      {
        status: 'Verified',
        label: 'Authority Verified',
        timestamp: '2026-10-24 03:30 PM',
        description: 'Environmental Health Officer confirmed severe chemical hazard classification.'
      },
      {
        status: 'Assigned',
        label: 'Worker Assigned',
        timestamp: '2026-10-24 04:30 PM',
        description: 'Assigned to Suresh Nair (Hazardous Chemical Response Lead, Zone 2).'
      }
    ]
  },
  {
    id: 'SW-2026-1042',
    category: 'Biomedical',
    priority: 'High',
    description: 'Improperly discarded clinical syringes, IV tubing, and blood collection vials found outside the rear gate of the health clinic near residential drainage.',
    landmark: 'Behind Community Health Centre Gate 3, Canal Road',
    photoUrl: BIO_SAMPLE_IMG,
    photoName: 'biomedical_sharps_gate3.jpg',
    location: {
      latitude: 16.3067,
      longitude: 80.4365,
      accuracy: 12,
      capturedAt: '2026-10-24 09:15 AM'
    },
    status: 'In Progress',
    assignedWorker: {
      id: 'WRK-101',
      name: 'Ramesh Kumar',
      role: 'Biohazard & Clinical Waste Specialist',
      zone: 'Zone 1 (North District)',
      assignedAt: '2026-10-24 11:15 AM'
    },
    createdAt: '2026-10-24T09:15:00.000Z',
    updatedAt: '2026-10-24T13:00:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record illustrating In-Progress status with field remediation unit.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-24 09:15 AM',
        description: 'Citizen report and photographic evidence registered in the system.'
      },
      {
        status: 'Verified',
        label: 'Authority Verified',
        timestamp: '2026-10-24 10:30 AM',
        description: 'Municipal Health Officer verified Biohazard Severity Grade II.'
      },
      {
        status: 'Assigned',
        label: 'Worker Assigned',
        timestamp: '2026-10-24 11:15 AM',
        description: 'Assigned to Ramesh Kumar (Biohazard & Clinical Waste Specialist).'
      },
      {
        status: 'In Progress',
        label: 'In Progress',
        timestamp: '2026-10-24 01:00 PM',
        description: 'Specialized biohazard containment vehicle and team active on-site.'
      }
    ]
  },
  {
    id: 'SW-2026-0891',
    category: 'Industrial',
    priority: 'Critical',
    description: 'Two corroded metal barrels containing dark chemical effluent left abandoned near the buffer canal with noxious vapor leakage.',
    landmark: 'Industrial Estate Phase 2, Near Power Substation Gate',
    photoUrl: INDUSTRIAL_SAMPLE_IMG,
    photoName: 'chemical_drums_estate.jpg',
    location: {
      latitude: 16.3120,
      longitude: 80.4410,
      accuracy: 8,
      capturedAt: '2026-10-22 02:20 PM'
    },
    status: 'Resolved',
    assignedWorker: {
      id: 'WRK-102',
      name: 'Suresh Nair',
      role: 'Hazardous Chemical Response Lead',
      zone: 'Zone 2 (Industrial Belt)',
      assignedAt: '2026-10-22 15:45 PM'
    },
    completionEvidence: {
      photoUrl: CLEANED_SAMPLE_IMG,
      photoName: 'decontaminated_site.jpg',
      resolutionNote: 'Chemical barrels safely sealed, neutralized, and transported to hazardous treatment plant. Soil decontamination certified.',
      resolvedAt: '2026-10-23 10:00 AM',
      resolvedBy: 'Suresh Nair'
    },
    createdAt: '2026-10-22T14:20:00.000Z',
    updatedAt: '2026-10-23T10:00:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record illustrating full Resolved lifecycle with remediation sign-off.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-22 02:20 PM',
        description: 'Citizen report received with chemical waste details and coordinates.'
      },
      {
        status: 'Verified',
        label: 'Authority Verified',
        timestamp: '2026-10-22 03:00 PM',
        description: 'Pollution Control Inspector confirmed toxic industrial discharge hazard.'
      },
      {
        status: 'Assigned',
        label: 'Worker Assigned',
        timestamp: '2026-10-22 03:45 PM',
        description: 'Assigned to Suresh Nair (Hazardous Chemical Response Lead).'
      },
      {
        status: 'In Progress',
        label: 'In Progress',
        timestamp: '2026-10-22 04:30 PM',
        description: 'Barrels sealed, neutralized and loaded into secure hazmat carrier.'
      },
      {
        status: 'Resolved',
        label: 'Waste Resolved',
        timestamp: '2026-10-23 10:00 AM',
        description: 'Area neutralized and clearance certificate signed by Municipal Inspector.'
      }
    ]
  },
  {
    id: 'SW-2026-0420',
    category: 'General',
    priority: 'Low',
    description: 'Small garden leaf debris and dried brush placed near street corner.',
    landmark: 'Corner of 5th Cross Road, Green Park',
    photoUrl: GENERAL_SAMPLE_IMG,
    photoName: 'garden_waste.jpg',
    location: {
      latitude: 16.2990,
      longitude: 80.4250,
      accuracy: 20,
      capturedAt: '2026-10-21 11:00 AM'
    },
    status: 'Rejected',
    rejectionReason: 'Reported item is non-hazardous biodegradable garden waste scheduled for routine residential green collection; not an emergency hazardous dump.',
    createdAt: '2026-10-21T11:00:00.000Z',
    updatedAt: '2026-10-21T11:45:00.000Z',
    isSample: true,
    sampleNote: 'Sample demonstration record illustrating Rejected status with mandatory explanation reason.',
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: '2026-10-21 11:00 AM',
        description: 'Citizen report filed with photo and location.'
      },
      {
        status: 'Rejected',
        label: 'Complaint Rejected',
        timestamp: '2026-10-21 11:45 AM',
        description: 'Rejected by authority: Non-hazardous biodegradable garden waste under routine municipal schedule.'
      }
    ]
  }
];

/**
 * Helper to format date into readable string.
 */
export function formatDateTime(isoOrDateString) {
  if (!isoOrDateString) return 'N/A';
  try {
    const d = new Date(isoOrDateString);
    if (isNaN(d.getTime())) return isoOrDateString;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (err) {
    return isoOrDateString;
  }
}

/**
 * Generates a unique complaint ID like SW-2026-4892.
 */
export function generateComplaintId() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SW-${year}-${randomDigits}`;
}

/**
 * Retrieve all complaints from localStorage.
 * Initializes with sample demonstration data if key doesn't exist.
 */
export function getComplaints() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_COMPLAINTS));
      return SAMPLE_COMPLAINTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading complaints from localStorage:', err);
    return SAMPLE_COMPLAINTS;
  }
}

/**
 * Look up a complaint by its ID (case-insensitive and trimmed).
 */
export function getComplaintById(id) {
  if (!id) return null;
  const complaints = getComplaints();
  const cleanId = id.trim().toUpperCase();
  return complaints.find((c) => c.id.toUpperCase() === cleanId) || null;
}

/**
 * Saves a new citizen complaint to localStorage.
 * The new complaint starts with status "Pending".
 */
export function saveComplaint({
  category,
  priority,
  description,
  landmark,
  photoUrl,
  photoName,
  location
}) {
  const id = generateComplaintId();
  const now = new Date();
  const formattedNow = formatDateTime(now);

  // Auto-assign default priority based on hazard severity if not explicitly given
  const resolvedPriority =
    priority ||
    (category === 'Biomedical'
      ? 'High'
      : category === 'Industrial'
      ? 'Critical'
      : 'Medium');

  const newComplaint = {
    id,
    category: category || 'General',
    priority: resolvedPriority,
    description: description.trim(),
    landmark: landmark ? landmark.trim() : '',
    photoUrl: photoUrl || null,
    photoName: photoName || 'waste_report_photo.jpg',
    location: location
      ? {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy || null,
          capturedAt: formattedNow
        }
      : null,
    status: 'Pending',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    isSample: false,
    timeline: [
      {
        status: 'Pending',
        label: 'Report Submitted',
        timestamp: formattedNow,
        description: 'Complaint submitted by citizen and queued for authority review.'
      }
    ]
  };

  try {
    const currentList = getComplaints();
    const updatedList = [newComplaint, ...currentList];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  } catch (err) {
    console.error('Error saving new complaint to localStorage:', err);
  }

  return newComplaint;
}

/**
 * Verify a pending complaint (transitions Pending -> Verified).
 */
export function verifyComplaint(id, notes = '') {
  const complaints = getComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = complaints.findIndex((c) => c.id.toUpperCase() === cleanId);

  if (index === -1) {
    throw new Error(`Complaint ${id} was not found.`);
  }

  const current = complaints[index];
  if (current.status.toLowerCase() !== 'pending') {
    throw new Error(`Cannot verify complaint: current status is "${current.status}". Only Pending complaints can be verified.`);
  }

  const now = new Date();
  const formattedNow = formatDateTime(now);

  const updatedComplaint = {
    ...current,
    status: 'Verified',
    updatedAt: now.toISOString(),
    timeline: [
      ...current.timeline,
      {
        status: 'Verified',
        label: 'Authority Verified',
        timestamp: formattedNow,
        description: notes.trim() || 'Photographic evidence and coordinates verified by municipal authority.'
      }
    ]
  };

  complaints[index] = updatedComplaint;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  return updatedComplaint;
}

/**
 * Reject a pending complaint with a mandatory rejection reason (transitions Pending -> Rejected).
 */
export function rejectComplaint(id, reason) {
  if (!reason || !reason.trim()) {
    throw new Error('A rejection reason is strictly required to reject a complaint.');
  }

  const complaints = getComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = complaints.findIndex((c) => c.id.toUpperCase() === cleanId);

  if (index === -1) {
    throw new Error(`Complaint ${id} was not found.`);
  }

  const current = complaints[index];
  if (current.status.toLowerCase() !== 'pending') {
    throw new Error(`Cannot reject complaint: current status is "${current.status}". Only Pending complaints can be rejected.`);
  }

  const now = new Date();
  const formattedNow = formatDateTime(now);

  const updatedComplaint = {
    ...current,
    status: 'Rejected',
    rejectionReason: reason.trim(),
    updatedAt: now.toISOString(),
    timeline: [
      ...current.timeline,
      {
        status: 'Rejected',
        label: 'Complaint Rejected',
        timestamp: formattedNow,
        description: `Rejected by municipal authority: ${reason.trim()}`
      }
    ]
  };

  complaints[index] = updatedComplaint;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  return updatedComplaint;
}

/**
 * Assign a verified complaint to a demo field worker (transitions Verified -> Assigned).
 */
export function assignWorkerToComplaint(id, workerId, notes = '') {
  const complaints = getComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = complaints.findIndex((c) => c.id.toUpperCase() === cleanId);

  if (index === -1) {
    throw new Error(`Complaint ${id} was not found.`);
  }

  const current = complaints[index];
  const allowed = ['verified', 'assigned'];
  if (!allowed.includes(current.status.toLowerCase())) {
    throw new Error(`Cannot assign worker: current status is "${current.status}". Complaints must be Verified first.`);
  }

  const worker = DEMO_WORKERS.find((w) => w.id === workerId);
  if (!worker) {
    throw new Error(`Worker with ID "${workerId}" does not exist in demo workers roster.`);
  }

  const now = new Date();
  const formattedNow = formatDateTime(now);

  const updatedComplaint = {
    ...current,
    status: 'Assigned',
    assignedWorker: {
      id: worker.id,
      name: worker.name,
      role: worker.role,
      zone: worker.zone,
      contact: worker.contact,
      assignedAt: formattedNow
    },
    updatedAt: now.toISOString(),
    timeline: [
      ...current.timeline,
      {
        status: 'Assigned',
        label: 'Worker Assigned',
        timestamp: formattedNow,
        description: `Assigned to ${worker.name} (${worker.role}, ${worker.zone}). ${notes.trim()}`.trim()
      }
    ]
  };

  complaints[index] = updatedComplaint;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  return updatedComplaint;
}

/**
 * Calculate dynamic statistics across all stored complaints.
 */
export function getComplaintStats() {
  const complaints = getComplaints();
  const stats = {
    total: complaints.length,
    pending: 0,
    verified: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    byCategory: {
      Biomedical: 0,
      Industrial: 0,
      General: 0
    }
  };

  complaints.forEach((c) => {
    const s = (c.status || '').toLowerCase();
    if (s === 'pending') stats.pending += 1;
    else if (s === 'verified') stats.verified += 1;
    else if (s === 'assigned') stats.assigned += 1;
    else if (s === 'in progress') stats.inProgress += 1;
    else if (s === 'resolved') stats.resolved += 1;
    else if (s === 'rejected') stats.rejected += 1;

    const cat = c.category;
    if (stats.byCategory[cat] !== undefined) {
      stats.byCategory[cat] += 1;
    }
  });

  return stats;
}

/**
 * Resets storage back to initial sample demonstration complaints.
 */
export function resetToSampleComplaints() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_COMPLAINTS));
    return SAMPLE_COMPLAINTS;
  } catch (err) {
    console.error('Error resetting sample complaints:', err);
    return SAMPLE_COMPLAINTS;
  }
}

/**
 * Clears all complaints from storage (for testing empty states).
 */
export function clearAllComplaints() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  } catch (err) {
    console.error('Error clearing complaints:', err);
    return [];
  }
}

/* ==========================================================================
   WORKER PORTAL HELPER FUNCTIONS (Phase 4)
   ========================================================================== */

/**
 * Retrieve the currently selected demo worker ID (defaults to 'WRK-101' - Ramesh Kumar).
 */
export function getActiveWorkerId() {
  try {
    const saved = localStorage.getItem(ACTIVE_WORKER_KEY);
    if (saved && DEMO_WORKERS.some((w) => w.id === saved)) {
      return saved;
    }
  } catch (err) {
    console.error('Error reading active worker ID:', err);
  }
  return DEMO_WORKERS[0]?.id || 'WRK-101';
}

/**
 * Update the currently active demo worker ID in localStorage.
 */
export function setActiveWorkerId(workerId) {
  try {
    const valid = DEMO_WORKERS.find((w) => w.id === workerId);
    if (valid) {
      localStorage.setItem(ACTIVE_WORKER_KEY, workerId);
      return valid;
    }
  } catch (err) {
    console.error('Error setting active worker ID:', err);
  }
  return DEMO_WORKERS[0];
}

/**
 * Get active worker full profile.
 */
export function getActiveWorker() {
  const currentId = getActiveWorkerId();
  return DEMO_WORKERS.find((w) => w.id === currentId) || DEMO_WORKERS[0];
}

/**
 * Retrieve all complaints assigned to a specific worker.
 */
export function getWorkerTasks(workerId) {
  if (!workerId) return [];
  const complaints = getComplaints();
  return complaints.filter(
    (c) => c.assignedWorker && c.assignedWorker.id === workerId
  );
}

/**
 * Calculate task statistics for a specific worker.
 */
export function getWorkerStats(workerId) {
  const tasks = getWorkerTasks(workerId);
  const stats = {
    total: tasks.length,
    assigned: 0,   // Pending worker start
    inProgress: 0, // In progress
    resolved: 0    // Completed & resolved
  };

  tasks.forEach((t) => {
    const s = (t.status || '').toLowerCase().replace(/_/g, ' ');
    if (s === 'assigned') {
      stats.assigned += 1;
    } else if (s === 'in progress') {
      stats.inProgress += 1;
    } else if (s === 'resolved') {
      stats.resolved += 1;
    }
  });

  return stats;
}

/**
 * Allow assigned worker to start work on a verified and assigned task.
 * Changes status to 'In Progress' and appends an audit event.
 */
export function startWorkerTask(id, workerId, progressNote = '') {
  const complaints = getComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = complaints.findIndex((c) => c.id.toUpperCase() === cleanId);

  if (index === -1) {
    throw new Error(`Task with Complaint ID "${id}" was not found.`);
  }

  const current = complaints[index];

  // Access validation: Only the assigned worker can update the task
  if (!current.assignedWorker || current.assignedWorker.id !== workerId) {
    const assignedName = current.assignedWorker?.name || 'another field worker';
    throw new Error(`Permission Denied: This task is assigned to ${assignedName}. Only the assigned worker can start work.`);
  }

  // Workflow validation: Can only start tasks in 'Assigned' status
  const currentStatus = (current.status || '').toLowerCase().replace(/_/g, ' ');
  if (currentStatus !== 'assigned') {
    throw new Error(`Cannot start work: Task must be in "Assigned" status. Current status is "${current.status}".`);
  }

  const worker = DEMO_WORKERS.find((w) => w.id === workerId) || current.assignedWorker;
  const now = new Date();
  const formattedNow = formatDateTime(now);

  const updatedComplaint = {
    ...current,
    status: 'In Progress',
    updatedAt: now.toISOString(),
    timeline: [
      ...current.timeline,
      {
        status: 'In Progress',
        label: 'Field Remediation Started',
        timestamp: formattedNow,
        description: progressNote.trim()
          ? `On-site work started by ${worker.name}. Note: ${progressNote.trim()}`
          : `Field sanitation and containment started on-site by ${worker.name}.`
      }
    ]
  };

  complaints[index] = updatedComplaint;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  return updatedComplaint;
}

/**
 * Allow assigned worker to mark task as resolved with completion photo & resolution note.
 * Changes status to 'Resolved' and stores completion evidence.
 */
export function resolveWorkerTask(id, workerId, { resolutionNote, completionPhotoUrl, completionPhotoName }) {
  const complaints = getComplaints();
  const cleanId = id.trim().toUpperCase();
  const index = complaints.findIndex((c) => c.id.toUpperCase() === cleanId);

  if (index === -1) {
    throw new Error(`Task with Complaint ID "${id}" was not found.`);
  }

  const current = complaints[index];

  // Access validation: Only the assigned worker can resolve the task
  if (!current.assignedWorker || current.assignedWorker.id !== workerId) {
    const assignedName = current.assignedWorker?.name || 'another field worker';
    throw new Error(`Permission Denied: This task is assigned to ${assignedName}. Only the assigned worker can complete it.`);
  }

  // Workflow validation: Can only resolve tasks that are 'In Progress'
  const currentStatus = (current.status || '').toLowerCase().replace(/_/g, ' ');
  if (currentStatus !== 'in progress') {
    throw new Error(`Cannot resolve task: Work must be "In Progress" before marking as resolved. Current status is "${current.status}".`);
  }

  // Evidence validation: Photo is strictly required
  if (!completionPhotoUrl) {
    throw new Error('A photograph showing completed cleanup evidence is required before resolving the task.');
  }

  // Evidence validation: Resolution note is strictly required
  if (!resolutionNote || !resolutionNote.trim()) {
    throw new Error('A detailed resolution note explaining the remediation actions taken is required.');
  }

  if (resolutionNote.trim().length < 10) {
    throw new Error('Resolution note must be at least 10 characters long.');
  }

  const worker = DEMO_WORKERS.find((w) => w.id === workerId) || current.assignedWorker;
  const now = new Date();
  const formattedNow = formatDateTime(now);

  const updatedComplaint = {
    ...current,
    status: 'Resolved',
    completionEvidence: {
      photoUrl: completionPhotoUrl,
      photoName: completionPhotoName || 'remediation_completed.jpg',
      resolutionNote: resolutionNote.trim(),
      resolvedAt: formattedNow,
      resolvedBy: worker.name,
      workerId: worker.id
    },
    updatedAt: now.toISOString(),
    timeline: [
      ...current.timeline,
      {
        status: 'Resolved',
        label: 'Waste Remediated & Resolved',
        timestamp: formattedNow,
        description: `Hazardous waste remediated and site cleared by ${worker.name}. Completion evidence attached: ${resolutionNote.trim()}`
      }
    ]
  };

  complaints[index] = updatedComplaint;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  return updatedComplaint;
}

