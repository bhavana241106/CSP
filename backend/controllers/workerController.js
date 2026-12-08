const tidbComplaint = require('../models/tidbComplaint');
const { isCloudinaryConfigured, uploadToCloudinary } = require('../config/cloudinary');

/**
 * Helper to extract numeric worker ID from populated or scalar assignedWorker field.
 */
const getAssignedWorkerId = (complaint) => {
  if (!complaint || !complaint.assignedWorker) return null;
  return typeof complaint.assignedWorker === 'object'
    ? String(complaint.assignedWorker.id)
    : String(complaint.assignedWorker);
};

/**
 * @route   GET /api/worker/tasks
 * @desc    Retrieve all tasks assigned to the authenticated worker
 * @access  Private (WORKER)
 */
const getAssignedTasks = async (req, res, next) => {
  try {
    const status =
      req.query.status && String(req.query.status).trim()
        ? String(req.query.status).trim().toUpperCase()
        : undefined;

    const category =
      req.query.category && String(req.query.category).trim()
        ? String(req.query.category).trim().toUpperCase()
        : undefined;

    const tasks = await tidbComplaint.findByWorkerId(req.user.id, { status, category });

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

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Task with ID "${searchId}" not found`
      });
    }

    // Worker Privacy Guard: Worker can only access tasks assigned to them
    const assignedWorkerId = getAssignedWorkerId(complaint);

    if (!assignedWorkerId || assignedWorkerId !== String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not assigned to this task'
      });
    }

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

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Task with ID "${searchId}" not found`
      });
    }

    // Only the assigned worker can start the task
    const assignedWorkerId = getAssignedWorkerId(complaint);

    if (!assignedWorkerId || assignedWorkerId !== String(req.user.id)) {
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

    const updatedTask = await tidbComplaint.updateComplaintById(complaint.id, {
      status: 'IN_PROGRESS'
    });

    return res.status(200).json({
      success: true,
      message: 'Task started successfully and is now in progress',
      task: updatedTask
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

    const complaint = await tidbComplaint.findByComplaintIdOrPk(searchId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Task with ID "${searchId}" not found`
      });
    }

    // Only the assigned worker can resolve the task
    const assignedWorkerId = getAssignedWorkerId(complaint);

    if (!assignedWorkerId || assignedWorkerId !== String(req.user.id)) {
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

    const updatedTask = await tidbComplaint.updateComplaintById(complaint.id, {
      status: 'RESOLVED',
      completionImage: completionImagePath,
      resolutionNote: String(resolutionNote).trim(),
      resolvedAt: new Date()
    });

    return res.status(200).json({
      success: true,
      message: 'Task resolved successfully',
      task: updatedTask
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
