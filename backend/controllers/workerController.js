const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const { isCloudinaryConfigured, uploadToCloudinary } = require('../config/cloudinary');

/**
 * Helper to find complaint by custom complaintId (e.g. SW-2026-1047) or MongoDB _id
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
 * @route   GET /api/worker/tasks
 * @desc    Retrieve all tasks assigned to the authenticated worker
 * @access  Private (WORKER)
 */
const getAssignedTasks = async (req, res, next) => {
  try {
    const query = { assignedWorker: req.user._id };

    // Support optional filtering by status
    if (req.query.status && String(req.query.status).trim()) {
      query.status = String(req.query.status).trim().toUpperCase();
    }

    // Support optional filtering by category
    if (req.query.category && String(req.query.category).trim()) {
      query.category = String(req.query.category).trim().toUpperCase();
    }

    const tasks = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .populate('citizen', 'name email phone')
      .populate('assignedWorker', 'name email phone role')
      .populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/worker/tasks/:id
 * @desc    Retrieve complete details of a task assigned to the authenticated worker
 * @access  Private (WORKER)
 */
const getTaskDetails = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    if (!searchId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a task or complaint ID'
      });
    }

    const complaint = await findComplaintById(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Task with ID "${searchId}" not found`
      });
    }

    // Worker Privacy Guard: Worker can only access tasks assigned to them
    const assignedWorkerId = complaint.assignedWorker?._id
      ? complaint.assignedWorker._id.toString()
      : complaint.assignedWorker?.toString();

    if (!assignedWorkerId || assignedWorkerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not assigned to this task'
      });
    }

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      task: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/worker/tasks/:id/start
 * @desc    Start an assigned task (transition from ASSIGNED to IN_PROGRESS)
 * @access  Private (WORKER)
 */
const startTask = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    const complaint = await findComplaintById(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Task with ID "${searchId}" not found`
      });
    }

    // Only the assigned worker can start the task
    const assignedWorkerId = complaint.assignedWorker?._id
      ? complaint.assignedWorker._id.toString()
      : complaint.assignedWorker?.toString();

    if (!assignedWorkerId || assignedWorkerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not assigned to this task'
      });
    }

    // Status transition constraint: ONLY ASSIGNED -> IN_PROGRESS is allowed
    if (complaint.status !== 'ASSIGNED') {
      return res.status(400).json({
        success: false,
        message: `Cannot start task. Status must be ASSIGNED (current status: ${complaint.status})`
      });
    }

    complaint.status = 'IN_PROGRESS';
    await complaint.save();

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Task started successfully and is now in progress',
      task: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/worker/tasks/:id/resolve
 * @desc    Resolve an in-progress task with photographic evidence and resolution notes
 * @access  Private (WORKER)
 */
const resolveTask = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    const complaint = await findComplaintById(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Task with ID "${searchId}" not found`
      });
    }

    // Only the assigned worker can resolve the task
    const assignedWorkerId = complaint.assignedWorker?._id
      ? complaint.assignedWorker._id.toString()
      : complaint.assignedWorker?.toString();

    if (!assignedWorkerId || assignedWorkerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not assigned to this task'
      });
    }

    // Status transition constraint: ONLY IN_PROGRESS -> RESOLVED is allowed
    if (complaint.status !== 'IN_PROGRESS') {
      return res.status(400).json({
        success: false,
        message: `Cannot resolve task. Only IN_PROGRESS tasks can be resolved (current status: ${complaint.status})`
      });
    }

    // Require completion photo evidence
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a completion evidence photo'
      });
    }

    // Require resolution note
    const { resolutionNote } = req.body;
    if (!resolutionNote || !String(resolutionNote).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a resolution note describing the cleanup performed'
      });
    }

    // Update status and save evidence
    let completionImagePath = `/uploads/${req.file.filename}`;

    if (isCloudinaryConfigured() && req.file.path) {
      try {
        const cloudUrl = await uploadToCloudinary(req.file.path, 'smartwaste/resolutions');
        if (cloudUrl) {
          completionImagePath = cloudUrl;
        }
      } catch (cloudErr) {
        console.warn('[Cloudinary Warning] Using local resolution upload fallback:', cloudErr.message);
      }
    }

    complaint.status = 'RESOLVED';
    complaint.completionImage = completionImagePath;
    complaint.resolutionNote = String(resolutionNote).trim();
    complaint.resolvedAt = new Date();

    await complaint.save();

    await complaint.populate('citizen', 'name email phone');
    await complaint.populate('assignedWorker', 'name email phone role');
    await complaint.populate('verifiedBy', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Task resolved successfully',
      task: complaint
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssignedTasks,
  getTaskDetails,
  startTask,
  resolveTask
};
