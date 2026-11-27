const express = require('express');
const router = express.Router();
const {
  getAssignedTasks,
  getTaskDetails,
  startTask,
  resolveTask
} = require('../controllers/workerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadCompletionImage } = require('../middleware/uploadMiddleware');

/**
 * All worker routes require valid JWT and WORKER role
 */
router.use(protect, authorize('WORKER'));

/**
 * @route   GET /api/worker/tasks
 * @desc    View all tasks assigned to the authenticated worker (with status/category filters)
 * @access  Private (WORKER)
 */
router.get('/tasks', getAssignedTasks);

/**
 * @route   GET /api/worker/tasks/:id
 * @desc    View complete details of an assigned task
 * @access  Private (WORKER)
 */
router.get('/tasks/:id', getTaskDetails);

/**
 * @route   PATCH /api/worker/tasks/:id/start
 * @desc    Start an assigned task (transition from ASSIGNED to IN_PROGRESS)
 * @access  Private (WORKER)
 */
router.patch('/tasks/:id/start', startTask);
router.put('/tasks/:id/start', startTask);

/**
 * @route   PATCH/PUT /api/worker/tasks/:id/resolve
 * @desc    Resolve an in-progress task with completion photo and resolution note
 * @access  Private (WORKER)
 */
router.patch('/tasks/:id/resolve', uploadCompletionImage, resolveTask);
router.put('/tasks/:id/resolve', uploadCompletionImage, resolveTask);

module.exports = router;
