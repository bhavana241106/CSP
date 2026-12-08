const tidbComplaint = require('../models/tidbComplaint');
const tidbUser = require('../models/tidbUser');

/**
 * @route   GET /api/admin/complaints
 * @desc    Retrieve all complaints with filtering, searching, and pagination
 * @access  Private (ADMIN)
 */
const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 10 } = req.query;

    const normalizedStatus = status && String(status).trim() ? String(status).trim().toUpperCase() : undefined;
    const normalizedCategory = category && String(category).trim() ? String(category).trim().toUpperCase() : undefined;
    const normalizedPriority = priority && String(priority).trim() ? String(priority).trim().toUpperCase() : undefined;
    const normalizedSearch = search && String(search).trim() ? String(search).trim() : undefined;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const { totalComplaints, complaints } = await tidbComplaint.findAllWithFilters({
      status: normalizedStatus,
      category: normalizedCategory,
      priority: normalizedPriority,
      search: normalizedSearch,
      pageNum,
      limitNum
    });

    const totalPages = Math.ceil(totalComplaints / limitNum) || 1;

    return res.status(200).json({
      success: true,
      totalComplaints,
      totalPages,
      currentPage: pageNum,
      limit: limitNum,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/complaints/:id
 * @desc    Retrieve complete complaint details by ID
 * @access  Private (ADMIN)
 */
const getComplaintDetails = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    if (!searchId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a complaint ID'
      });
    }

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    return res.status(200).json({
      success: true,
      complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/complaints/:id/verify
 * @desc    Verify a pending waste complaint
 * @access  Private (ADMIN)
 */
const verifyComplaint = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    // Only PENDING complaints can be verified
    if (complaint.status !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: `Cannot verify complaint. Only PENDING complaints can be verified (current status: ${complaint.status})`
      });
    }

    const updatedComplaint = await tidbComplaint.updateComplaintById(complaint.id, {
      status: 'VERIFIED',
      verifiedById: req.user.id
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint verified successfully',
      complaint: updatedComplaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/complaints/:id/reject
 * @desc    Reject a pending waste complaint with a documented reason
 * @access  Private (ADMIN)
 */
const rejectComplaint = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    // Only PENDING complaints can be rejected
    if (complaint.status !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject complaint. Only PENDING complaints can be rejected (current status: ${complaint.status})`
      });
    }

    const { rejectionReason } = req.body;

    if (!rejectionReason || !String(rejectionReason).trim()) {
      return res.status(400).json({
        success: false,
        message: 'A non-empty rejection reason is required to reject a complaint'
      });
    }

    const updatedComplaint = await tidbComplaint.updateComplaintById(complaint.id, {
      status: 'REJECTED',
      rejectionReason: String(rejectionReason).trim(),
      verifiedById: req.user.id
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint rejected successfully',
      complaint: updatedComplaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/complaints/:id/priority
 * @desc    Update the priority of a complaint (LOW, MEDIUM, HIGH)
 * @access  Private (ADMIN)
 */
const updatePriority = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    const { priority } = req.body;

    if (!priority || !String(priority).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a priority value (LOW, MEDIUM, or HIGH)'
      });
    }

    const normalizedPriority = String(priority).trim().toUpperCase();
    const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];

    if (!validPriorities.includes(normalizedPriority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid priority. Priority must be LOW, MEDIUM, or HIGH'
      });
    }

    const updatedComplaint = await tidbComplaint.updateComplaintById(complaint.id, {
      priority: normalizedPriority
    });

    return res.status(200).json({
      success: true,
      message: `Complaint priority updated to ${normalizedPriority}`,
      complaint: updatedComplaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/workers
 * @desc    Retrieve all available field workers
 * @access  Private (ADMIN)
 */
const getAvailableWorkers = async (req, res, next) => {
  try {
    const workers = await tidbUser.findByRole('WORKER');

    return res.status(200).json({
      success: true,
      count: workers.length,
      workers
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/complaints/:id/assign
 * @desc    Assign a verified complaint to a valid field worker
 * @access  Private (ADMIN)
 */
const assignWorker = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    // Only VERIFIED complaints can be assigned
    if (complaint.status !== 'VERIFIED') {
      return res.status(400).json({
        success: false,
        message: `Only VERIFIED complaints can be assigned to a worker (current status: ${complaint.status})`
      });
    }

    const { workerId } = req.body;

    if (!workerId || !String(workerId).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a workerId'
      });
    }

    const numericWorkerId = Number(workerId);
    if (!Number.isInteger(numericWorkerId) || numericWorkerId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid workerId format'
      });
    }

    const worker = await tidbUser.findByIdSafe(numericWorkerId);

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    // Confirm that the selected user has the WORKER role
    if (worker.role !== 'WORKER') {
      return res.status(400).json({
        success: false,
        message: `Selected user is not a WORKER (role: ${worker.role})`
      });
    }

    const updatedComplaint = await tidbComplaint.updateComplaintById(complaint.id, {
      assignedWorkerId: worker.id,
      status: 'ASSIGNED'
    });

    return res.status(200).json({
      success: true,
      message: `Complaint assigned to worker ${worker.name} successfully`,
      complaint: updatedComplaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/dashboard
 * @desc    Retrieve admin dashboard aggregated statistics
 * @access  Private (ADMIN)
 */
const getDashboardStatistics = async (req, res, next) => {
  try {
    const statistics = await tidbComplaint.getStatistics();

    return res.status(200).json({
      success: true,
      statistics
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllComplaints,
  getComplaintDetails,
  verifyComplaint,
  rejectComplaint,
  updatePriority,
  getAvailableWorkers,
  assignWorker,
  getDashboardStatistics
};
