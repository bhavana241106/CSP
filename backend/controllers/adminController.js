const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const User = require('../models/User');

/**
 * Helper to find complaint by either custom complaintId (e.g. SW-2026-1047) or MongoDB _id
 */
const findComplaintById = async (idParam) => {
  const searchId = idParam ? String(idParam).trim() : '';
  if (!searchId) return null;

  const query = {
    $or: [{ complaintId: searchId.toUpperCase() }]
  };

  if (mongoose.Types.ObjectId.isValid(searchId)) {
    query.$or.push({ _id: searchId });
  }

  return await Complaint.findOne(query);
};

/**
 * @route   GET /api/admin/complaints
 * @desc    Retrieve all complaints with filtering, searching, and pagination
 * @access  Private (ADMIN)
 */
const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 10 } = req.query;

    const query = {};

    // 1. Filter by status
    if (status && String(status).trim()) {
      query.status = String(status).trim().toUpperCase();
    }

    // 2. Filter by category
    if (category && String(category).trim()) {
      query.category = String(category).trim().toUpperCase();
    }

    // 3. Filter by priority
    if (priority && String(priority).trim()) {
      query.priority = String(priority).trim().toUpperCase();
    }

    // 4. Search by Complaint ID or keywords
    if (search && String(search).trim()) {
      const searchRegex = new RegExp(String(search).trim(), 'i');
      query.$or = [
        { complaintId: searchRegex },
        { description: searchRegex },
        { address: searchRegex }
      ];
    }

    // 5. Pagination calculation
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const totalComplaints = await Complaint.countDocuments(query);
    const totalPages = Math.ceil(totalComplaints / limitNum) || 1;

    // 6. Execute query: newest first, safe population
    const complaints = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('citizen', 'name email phone')
      .populate('assignedWorker', 'name email phone role')
      .populate('verifiedBy', 'name email role');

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

    const complaint = await findComplaintById(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    // Fully populate relations
    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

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

    const complaint = await findComplaintById(searchId);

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

    complaint.status = 'VERIFIED';
    complaint.verifiedBy = req.user._id;

    await complaint.save();

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Complaint verified successfully',
      complaint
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

    const complaint = await findComplaintById(searchId);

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

    complaint.status = 'REJECTED';
    complaint.rejectionReason = String(rejectionReason).trim();
    complaint.verifiedBy = req.user._id;

    await complaint.save();

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Complaint rejected successfully',
      complaint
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

    const complaint = await findComplaintById(searchId);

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

    complaint.priority = normalizedPriority;

    await complaint.save();

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      message: `Complaint priority updated to ${normalizedPriority}`,
      complaint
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
    const workers = await User.find({ role: 'WORKER' })
      .select('-password')
      .sort({ name: 1 });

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

    const complaint = await findComplaintById(searchId);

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

    if (!mongoose.Types.ObjectId.isValid(workerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid workerId format'
      });
    }

    const worker = await User.findById(workerId);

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

    complaint.assignedWorker = worker._id;
    complaint.status = 'ASSIGNED';

    await complaint.save();

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      message: `Complaint assigned to worker ${worker.name} successfully`,
      complaint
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
    const aggregationResult = await Complaint.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byCategory: [{ $group: { _id: '$category', count: { $sum: 1 } } }],
          byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }]
        }
      }
    ]);

    const facet = aggregationResult[0] || {};
    const totalComplaints = facet.total?.[0]?.count || 0;

    const statusMap = {};
    (facet.byStatus || []).forEach((item) => {
      statusMap[item._id] = item.count;
    });

    const categoryMap = {
      BIOMEDICAL: 0,
      INDUSTRIAL: 0,
      GENERAL: 0
    };
    (facet.byCategory || []).forEach((item) => {
      categoryMap[item._id] = item.count;
    });

    const priorityMap = {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0
    };
    (facet.byPriority || []).forEach((item) => {
      priorityMap[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      statistics: {
        totalComplaints,
        pendingComplaints: statusMap['PENDING'] || 0,
        verifiedComplaints: statusMap['VERIFIED'] || 0,
        rejectedComplaints: statusMap['REJECTED'] || 0,
        assignedComplaints: statusMap['ASSIGNED'] || 0,
        inProgressComplaints: statusMap['IN_PROGRESS'] || 0,
        resolvedComplaints: statusMap['RESOLVED'] || 0,
        byCategory: categoryMap,
        byPriority: priorityMap
      }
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
