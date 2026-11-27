const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getComplaintById
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadComplaintImage } = require('../middleware/uploadMiddleware');

/**
 * @route   POST /api/complaints
 * @desc    Submit a new waste complaint (Citizen only)
 * @access  Private (CITIZEN)
 */
router.post('/', protect, authorize('CITIZEN'), uploadComplaintImage, createComplaint);

/**
 * @route   GET /api/complaints/my
 * @desc    Get current authenticated citizen's complaint history
 * @access  Private (CITIZEN)
 */
router.get('/my', protect, authorize('CITIZEN'), getMyComplaints);

/**
 * @route   GET /api/complaints/:id
 * @desc    Get complaint details by Complaint ID or Mongo ObjectId
 * @access  Private (Owner Citizen, or Staff)
 */
router.get('/:id', protect, getComplaintById);

module.exports = router;
