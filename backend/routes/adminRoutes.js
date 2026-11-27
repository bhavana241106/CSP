const express = require('express');
const router = express.Router();
const {
  getAllComplaints,
  getComplaintDetails,
  verifyComplaint,
  rejectComplaint,
  updatePriority,
  getAvailableWorkers,
  assignWorker,
  getDashboardStatistics
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * All admin routes require valid JWT and ADMIN role
 */
router.use(protect, authorize('ADMIN'));

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get aggregated admin dashboard metrics
 * @access  Private (ADMIN)
 */
router.get('/dashboard', getDashboardStatistics);

/**
 * @route   GET /api/admin/workers
 * @desc    Get all available field workers
 * @access  Private (ADMIN)
 */
router.get('/workers', getAvailableWorkers);

/**
 * @route   GET /api/admin/complaints
 * @desc    List all complaints with filtering, search, and pagination
 * @access  Private (ADMIN)
 */
router.get('/complaints', getAllComplaints);

/**
 * @route   GET /api/admin/complaints/:id
 * @desc    Get complete complaint details by ID
 * @access  Private (ADMIN)
 */
router.get('/complaints/:id', getComplaintDetails);

/**
 * @route   PATCH /api/admin/complaints/:id/verify
 * @desc    Verify a pending waste complaint
 * @access  Private (ADMIN)
 */
router.patch('/complaints/:id/verify', verifyComplaint);
router.put('/complaints/:id/verify', verifyComplaint);

/**
 * @route   PATCH/PUT /api/admin/complaints/:id/reject
 * @desc    Reject a pending waste complaint with documented reason
 * @access  Private (ADMIN)
 */
router.patch('/complaints/:id/reject', rejectComplaint);
router.put('/complaints/:id/reject', rejectComplaint);

/**
 * @route   PATCH/PUT /api/admin/complaints/:id/priority
 * @desc    Update complaint priority (LOW, MEDIUM, HIGH)
 * @access  Private (ADMIN)
 */
router.patch('/complaints/:id/priority', updatePriority);
router.put('/complaints/:id/priority', updatePriority);

/**
 * @route   PATCH/PUT /api/admin/complaints/:id/assign
 * @desc    Assign a verified complaint to a field worker
 * @access  Private (ADMIN)
 */
router.patch('/complaints/:id/assign', assignWorker);
router.put('/complaints/:id/assign', assignWorker);

module.exports = router;
