const express = require('express');
const router = express.Router();
const { 
  createCounter, 
  getAllCounters, 
  getCounterById, 
  updateCounter, 
  deleteCounter, 
  getCounterStats 
} = require('../controllers/counterController');
const { protect, authorize } = require('../middleware/auth');
const { validateCreateCounter, validateUpdateCounter } = require('../middleware/validation');

// All routes are protected and require admin access
router.use(protect);
router.use(authorize('admin'));

// @route   POST /api/counters
// @desc    Create counter
// @access  Private/Admin
router.post('/', validateCreateCounter, createCounter);

// @route   GET /api/counters
// @desc    Get all counters
// @access  Private/Admin
router.get('/', getAllCounters);

// @route   GET /api/counters/:id
// @desc    Get counter by ID
// @access  Private/Admin
router.get('/:id', getCounterById);

// @route   PUT /api/counters/:id
// @desc    Update counter
// @access  Private/Admin
router.put('/:id', validateUpdateCounter, updateCounter);

// @route   DELETE /api/counters/:id
// @desc    Delete counter
// @access  Private/Admin
router.delete('/:id', deleteCounter);

// @route   GET /api/counters/:id/stats
// @desc    Get counter statistics
// @access  Private/Admin
router.get('/:id/stats', getCounterStats);

module.exports = router;
