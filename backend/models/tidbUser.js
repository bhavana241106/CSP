const bcrypt = require('bcryptjs');
const { pool } = require('../config/tidb');

/**
 * Map a TiDB `users` row into a safe API-compatible user object (without password).
 * Includes both `id` and `_id` for backward compatibility with existing controllers/clients.
 */
const formatUser = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

/**
 * Find a user by email (returns full row including password hash for auth verification).
 */
const findByEmailWithPassword = async (email) => {
  const normalized = String(email).toLowerCase().trim();
  const [rows] = await pool.query(
    'SELECT id, name, email, phone, password, role, created_at, updated_at FROM users WHERE email = ? LIMIT 1',
    [normalized]
  );
  return rows[0] || null;
};

/**
 * Find a user by primary key `id` (excludes password hash).
 */
const findByIdSafe = async (id) => {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const [rows] = await pool.query(
    'SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
    [numericId]
  );
  return formatUser(rows[0]);
};

/**
 * Create a new user in TiDB `users` table with bcrypt-hashed password.
 */
const createUser = async ({ name, email, phone, password, role = 'CITIZEN' }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const [result] = await pool.query(
    'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
    [String(name).trim(), normalizedEmail, String(phone).trim(), hashedPassword, role]
  );

  return await findByIdSafe(result.insertId);
};

/**
 * Compare plaintext password against bcrypt hash.
 */
const matchPassword = async (enteredPassword, hashedPassword) => {
  if (!hashedPassword) return false;
  return await bcrypt.compare(enteredPassword, hashedPassword);
};

/**
 * Retrieve all users matching a role (excludes password hash), sorted by name ascending.
 */
const findByRole = async (role) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE role = ? ORDER BY name ASC',
    [role]
  );
  return rows.map(formatUser);
};

/**
 * Update a user's role by id.
 */
const updateRoleById = async (id, role) => {
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, Number(id)]);
  return await findByIdSafe(id);
};

module.exports = {
  formatUser,
  findByEmailWithPassword,
  findByIdSafe,
  createUser,
  matchPassword,
  findByRole,
  updateRoleById
};
