const { pool } = require('../config/tidb');

/**
 * Base SELECT with LEFT JOINs to populate citizen, assignedWorker, and verifiedBy safely.
 */
const COMPLAINT_JOIN_SELECT = `
  SELECT
    c.id,
    c.complaint_id,
    c.citizen_id,
    c.category,
    c.description,
    c.image,
    c.latitude,
    c.longitude,
    c.address,
    c.status,
    c.priority,
    c.assigned_worker_id,
    c.verified_by_id,
    c.rejection_reason,
    c.completion_image,
    c.resolution_note,
    c.resolved_at,
    c.created_at,
    c.updated_at,
    cu.name AS citizen_name,
    cu.email AS citizen_email,
    cu.phone AS citizen_phone,
    wu.name AS worker_name,
    wu.email AS worker_email,
    wu.phone AS worker_phone,
    wu.role AS worker_role,
    vu.name AS verifier_name,
    vu.email AS verifier_email,
    vu.role AS verifier_role
  FROM complaints c
  LEFT JOIN users cu ON c.citizen_id = cu.id
  LEFT JOIN users wu ON c.assigned_worker_id = wu.id
  LEFT JOIN users vu ON c.verified_by_id = vu.id
`;

/**
 * Format a joined TiDB `complaints` row into the exact camelCase API shape.
 */
const formatComplaint = (row) => {
  if (!row) return null;

  const citizen = row.citizen_name
    ? {
        _id: row.citizen_id,
        id: row.citizen_id,
        name: row.citizen_name,
        email: row.citizen_email,
        phone: row.citizen_phone
      }
    : row.citizen_id;

  const assignedWorker = row.assigned_worker_id
    ? row.worker_name
      ? {
          _id: row.assigned_worker_id,
          id: row.assigned_worker_id,
          name: row.worker_name,
          email: row.worker_email,
          phone: row.worker_phone,
          role: row.worker_role
        }
      : row.assigned_worker_id
    : null;

  const verifiedBy = row.verified_by_id
    ? row.verifier_name
      ? {
          _id: row.verified_by_id,
          id: row.verified_by_id,
          name: row.verifier_name,
          email: row.verifier_email,
          role: row.verifier_role
        }
      : row.verified_by_id
    : null;

  return {
    _id: row.id,
    id: row.id,
    complaintId: row.complaint_id,
    citizen,
    category: row.category,
    description: row.description,
    image: row.image,
    latitude: row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : undefined,
    longitude: row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : undefined,
    address: row.address || undefined,
    status: row.status,
    priority: row.priority,
    assignedWorker,
    verifiedBy,
    rejectionReason: row.rejection_reason || undefined,
    completionImage: row.completion_image || undefined,
    resolutionNote: row.resolution_note || undefined,
    resolvedAt: row.resolved_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

/**
 * Generate a unique complaintId formatted as SW-YYYY-XXXX.
 */
const generateUniqueComplaintId = async () => {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 15; attempt++) {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SW-${year}-${randomDigits}`;
    const [existing] = await pool.query(
      'SELECT id FROM complaints WHERE complaint_id = ? LIMIT 1',
      [candidate]
    );
    if (existing.length === 0) {
      return candidate;
    }
  }
  return `SW-${year}-${Date.now().toString().slice(-6)}`;
};

/**
 * Find a single complaint by custom `complaint_id` (e.g. SW-2026-1047) or numeric primary key `id`.
 */
const findByComplaintIdOrPk = async (idParam) => {
  const searchId = idParam ? String(idParam).trim() : '';
  if (!searchId) return null;

  const upperCode = searchId.toUpperCase();
  const isNumericPk = /^\d+$/.test(searchId);

  let rows;
  if (isNumericPk) {
    [rows] = await pool.query(
      `${COMPLAINT_JOIN_SELECT} WHERE c.complaint_id = ? OR c.id = ? LIMIT 1`,
      [upperCode, Number(searchId)]
    );
  } else {
    [rows] = await pool.query(
      `${COMPLAINT_JOIN_SELECT} WHERE c.complaint_id = ? LIMIT 1`,
      [upperCode]
    );
  }

  return formatComplaint(rows[0]);
};

/**
 * Create a new complaint in TiDB `complaints` table.
 */
const createComplaintRecord = async ({
  citizenId,
  category,
  description,
  image,
  latitude = null,
  longitude = null,
  address = null,
  status = 'PENDING',
  priority = 'MEDIUM'
}) => {
  const complaintId = await generateUniqueComplaintId();

  const [result] = await pool.query(
    `INSERT INTO complaints
      (complaint_id, citizen_id, category, description, image, latitude, longitude, address, status, priority)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      complaintId,
      Number(citizenId),
      category,
      description,
      image,
      latitude !== undefined ? latitude : null,
      longitude !== undefined ? longitude : null,
      address !== undefined ? address : null,
      status,
      priority
    ]
  );

  return await findByComplaintIdOrPk(result.insertId);
};

/**
 * List complaints submitted by a citizen, newest first.
 */
const findByCitizenId = async (citizenId) => {
  const [rows] = await pool.query(
    `${COMPLAINT_JOIN_SELECT} WHERE c.citizen_id = ? ORDER BY c.created_at DESC, c.id DESC`,
    [Number(citizenId)]
  );
  return rows.map(formatComplaint);
};

/**
 * List complaints for admin with filtering, keyword search, and pagination.
 */
const findAllWithFilters = async ({ status, category, priority, search, pageNum = 1, limitNum = 10 }) => {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('c.status = ?');
    params.push(status);
  }
  if (category) {
    conditions.push('c.category = ?');
    params.push(category);
  }
  if (priority) {
    conditions.push('c.priority = ?');
    params.push(priority);
  }
  if (search) {
    const escaped = String(search).replace(/[%_\\]/g, '\\$&');
    const pattern = `%${escaped}%`;
    conditions.push('(c.complaint_id LIKE ? OR c.description LIKE ? OR c.address LIKE ?)');
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (pageNum - 1) * limitNum;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM complaints c ${whereClause}`,
    params
  );
  const totalComplaints = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `${COMPLAINT_JOIN_SELECT} ${whereClause} ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`,
    [...params, limitNum, offset]
  );

  return {
    totalComplaints,
    complaints: rows.map(formatComplaint)
  };
};

/**
 * List tasks assigned to a worker with optional status and category filters.
 */
const findByWorkerId = async (workerId, { status, category } = {}) => {
  const conditions = ['c.assigned_worker_id = ?'];
  const params = [Number(workerId)];

  if (status) {
    conditions.push('c.status = ?');
    params.push(status);
  }
  if (category) {
    conditions.push('c.category = ?');
    params.push(category);
  }

  const [rows] = await pool.query(
    `${COMPLAINT_JOIN_SELECT} WHERE ${conditions.join(' AND ')} ORDER BY c.created_at DESC, c.id DESC`,
    params
  );

  return rows.map(formatComplaint);
};

/**
 * Update complaint fields by primary key `id` and return the populated record.
 */
const updateComplaintById = async (id, fields) => {
  const columnMap = {
    status: 'status',
    priority: 'priority',
    assignedWorkerId: 'assigned_worker_id',
    verifiedById: 'verified_by_id',
    rejectionReason: 'rejection_reason',
    completionImage: 'completion_image',
    resolutionNote: 'resolution_note',
    resolvedAt: 'resolved_at'
  };

  const assignments = [];
  const values = [];

  for (const [key, value] of Object.entries(fields)) {
    if (columnMap[key]) {
      assignments.push(`${columnMap[key]} = ?`);
      values.push(value);
    }
  }

  if (assignments.length === 0) {
    return await findByComplaintIdOrPk(id);
  }

  values.push(Number(id));
  await pool.query(`UPDATE complaints SET ${assignments.join(', ')} WHERE id = ?`, values);

  return await findByComplaintIdOrPk(id);
};

/**
 * Compute aggregated dashboard counts for admin analytics.
 */
const getStatistics = async () => {
  const [[totalRow]] = await pool.query('SELECT COUNT(*) AS count FROM complaints');
  const [statusRows] = await pool.query('SELECT status, COUNT(*) AS count FROM complaints GROUP BY status');
  const [categoryRows] = await pool.query('SELECT category, COUNT(*) AS count FROM complaints GROUP BY category');
  const [priorityRows] = await pool.query('SELECT priority, COUNT(*) AS count FROM complaints GROUP BY priority');

  const statusMap = {};
  for (const row of statusRows) {
    statusMap[row.status] = Number(row.count);
  }

  const categoryMap = {
    BIOMEDICAL: 0,
    INDUSTRIAL: 0,
    GENERAL: 0
  };
  for (const row of categoryRows) {
    categoryMap[row.category] = Number(row.count);
  }

  const priorityMap = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0
  };
  for (const row of priorityRows) {
    priorityMap[row.priority] = Number(row.count);
  }

  return {
    totalComplaints: Number(totalRow?.count || 0),
    pendingComplaints: statusMap.PENDING || 0,
    verifiedComplaints: statusMap.VERIFIED || 0,
    rejectedComplaints: statusMap.REJECTED || 0,
    assignedComplaints: statusMap.ASSIGNED || 0,
    inProgressComplaints: statusMap.IN_PROGRESS || 0,
    resolvedComplaints: statusMap.RESOLVED || 0,
    byCategory: categoryMap,
    byPriority: priorityMap
  };
};

module.exports = {
  formatComplaint,
  findByComplaintIdOrPk,
  createComplaintRecord,
  findByCitizenId,
  findAllWithFilters,
  findByWorkerId,
  updateComplaintById,
  getStatistics
};
