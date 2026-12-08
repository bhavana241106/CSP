const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Load backend .env if not already loaded (does not overwrite existing env vars)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const REQUIRED_ENV_VARS = [
  'TIDB_HOST',
  'TIDB_USER',
  'TIDB_PASSWORD',
  'TIDB_DATABASE'
];

/**
 * Check whether all required TiDB Cloud environment variables are configured.
 * @returns {string[]} List of missing environment variable names.
 */
const getMissingEnvVars = () => {
  return REQUIRED_ENV_VARS.filter((name) => !process.env[name]);
};

/**
 * MySQL2 promise-based connection pool configured for TiDB Cloud over TLS.
 * Uses Node.js trusted CA certificates with strict certificate verification.
 */
const pool = mysql.createPool({
  host: process.env.TIDB_HOST,
  port: Number(process.env.TIDB_PORT) || 4000,
  user: process.env.TIDB_USER,
  password: process.env.TIDB_PASSWORD,
  database: process.env.TIDB_DATABASE,
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

/**
 * Safely test the TiDB Cloud connection without throwing unhandled errors
 * or exposing sensitive credentials in logs.
 * @returns {Promise<boolean>} True if connection succeeds, false otherwise.
 */
const testTiDBConnection = async () => {
  const missing = getMissingEnvVars();
  if (missing.length > 0) {
    console.warn(
      `[TiDB Warning] Missing required environment variables: ${missing.join(', ')}. Connection test skipped.`
    );
    return false;
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.query('SELECT 1');
    console.log(
      `[TiDB Connected] Host: ${process.env.TIDB_HOST}, Database: ${process.env.TIDB_DATABASE}`
    );
    return true;
  } catch (error) {
    console.error(`[TiDB Connection Error] ${error.message}`);
    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  pool,
  testTiDBConnection
};
