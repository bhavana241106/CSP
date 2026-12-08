const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { pool } = require('../config/tidb');

/**
 * @route   GET /api/health
 * @desc    Backend health check endpoint
 * @access  Public
 */
router.get('/', (req, res) => {
  // Returns exact required message
  res.status(200).json({
    message: 'SmartWaste backend is running'
  });
});

/**
 * @route   GET /api/health/db
 * @desc    Database health check endpoint (TiDB Cloud & MongoDB status)
 * @access  Public
 */
router.get('/db', async (req, res) => {
  let tidbStatus = 'disconnected';
  let activeDatabase = null;

  try {
    const [rows] = await pool.query('SELECT DATABASE() AS active_db');
    tidbStatus = 'connected';
    activeDatabase = rows?.[0]?.active_db || null;
  } catch (error) {
    return res.status(503).json({
      success: false,
      tidb: tidbStatus,
      mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      message: 'TiDB database health check failed'
    });
  }

  return res.status(200).json({
    success: true,
    tidb: tidbStatus,
    database: activeDatabase,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

/**
 * Handler for GET /api/db-test
 * Executes a live SELECT 1 check against TiDB Cloud.
 */
const dbTestHandler = async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      success: true,
      message: 'TiDB connected successfully'
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: 'TiDB connection failed'
    });
  }
};

router.dbTestHandler = dbTestHandler;

module.exports = router;
