const express = require('express');
const router = express.Router();
const { 
  joinQueue, 
  getMyQueueStatus, 
  cancelQueue, 
  getAllQueues, 
  callNextToken, 
  markAsServed 
} = require('../controllers/queueController');
const { protect, authorize } = require('../middleware/auth');
const { validateJoinQueue, validateCallNextToken } = require('../middleware/validation');

// User routes
// @route   POST /api/queue/join
// @desc    Join queue
// @access  Private
router.post('/join', protect, validateJoinQueue, joinQueue);

// @route   GET /api/queue/my-status
// @desc    Get user's queue status
// @access  Private
router.get('/my-status', protect, getMyQueueStatus);

// @route   PUT /api/queue/cancel
// @desc    Cancel queue
// @access  Private
router.put('/cancel', protect, cancelQueue);

// Admin routes
// @route   GET /api/queue/all
// @desc    Get all queues
// @access  Private/Admin
router.get('/all', protect, authorize('admin'), getAllQueues);

// @route   PUT /api/queue/call-next
// @desc    Call next token
// @access  Private/Admin
router.put('/call-next', protect, authorize('admin'), validateCallNextToken, callNextToken);

// @route   PUT /api/queue/serve/:tokenId
// @desc    Mark token as served
// @access  Private/Admin
router.put('/serve/:tokenId', protect, authorize('admin'), markAsServed);

module.exports = router;
