const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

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

module.exports = router;
