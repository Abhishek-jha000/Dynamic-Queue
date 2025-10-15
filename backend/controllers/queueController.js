const Queue = require('../models/Queue');
const Counter = require('../models/Counter');
const { validationResult } = require('express-validator');

// @desc    Join queue
// @route   POST /api/queue/join
// @access  Private
const joinQueue = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { serviceType } = req.body;
    const userId = req.user._id;

    // Check if user already has an active token
    const existingQueue = await Queue.findOne({
      user: userId,
      status: { $in: ['waiting', 'called'] }
    });

    if (existingQueue) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active token in the queue'
      });
    }

    // Get the next token number
    const lastQueue = await Queue.findOne().sort({ tokenNumber: -1 });
    const nextTokenNumber = lastQueue ? lastQueue.tokenNumber + 1 : 1;

    // Calculate estimated wait time based on queue length
    const waitingCount = await Queue.countDocuments({ status: 'waiting' });
    const estimatedWaitTime = waitingCount * 5; // 5 minutes per person

    // Create queue entry
    const queue = await Queue.create({
      user: userId,
      tokenNumber: nextTokenNumber,
      serviceType,
      estimatedWaitTime
    });

    // Populate user details
    await queue.populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Successfully joined the queue',
      data: queue
    });
  } catch (error) {
    console.error('Join queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while joining queue'
    });
  }
};

// @desc    Get user's queue status
// @route   GET /api/queue/my-status
// @access  Private
const getMyQueueStatus = async (req, res) => {
  try {
    const userId = req.user._id;

    const queue = await Queue.findOne({
      user: userId,
      status: { $in: ['waiting', 'called'] }
    }).populate('user', 'name email phone').populate('counter', 'name');

    if (!queue) {
      return res.json({
        success: true,
        message: 'No active queue found',
        data: null
      });
    }

    // Get position in queue
    const position = await Queue.countDocuments({
      status: 'waiting',
      tokenNumber: { $lt: queue.tokenNumber }
    }) + 1;

    res.json({
      success: true,
      data: {
        ...queue.toObject(),
        position
      }
    });
  } catch (error) {
    console.error('Get queue status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching queue status'
    });
  }
};

// @desc    Cancel queue
// @route   PUT /api/queue/cancel
// @access  Private
const cancelQueue = async (req, res) => {
  try {
    const userId = req.user._id;

    const queue = await Queue.findOne({
      user: userId,
      status: { $in: ['waiting', 'called'] }
    });

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: 'No active queue found to cancel'
      });
    }

    queue.status = 'cancelled';
    await queue.save();

    res.json({
      success: true,
      message: 'Queue cancelled successfully',
      data: queue
    });
  } catch (error) {
    console.error('Cancel queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling queue'
    });
  }
};

// @desc    Get all queues (Admin)
// @route   GET /api/queue/all
// @access  Private/Admin
const getAllQueues = async (req, res) => {
  try {
    const { status, serviceType } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    if (serviceType) filter.serviceType = serviceType;

    const queues = await Queue.find(filter)
      .populate('user', 'name email phone')
      .populate('counter', 'name')
      .sort({ tokenNumber: 1 });

    res.json({
      success: true,
      count: queues.length,
      data: queues
    });
  } catch (error) {
    console.error('Get all queues error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching queues'
    });
  }
};

// @desc    Call next token (Admin)
// @route   PUT /api/queue/call-next
// @access  Private/Admin
const callNextToken = async (req, res) => {
  try {
    const { counterId } = req.body;
    const adminId = req.user._id;

    // Verify counter exists and admin has access
    const counter = await Counter.findOne({
      _id: counterId,
      admin: adminId,
      isActive: true
    });

    if (!counter) {
      return res.status(404).json({
        success: false,
        message: 'Counter not found or you do not have access to it'
      });
    }

    // Find next token to call
    const nextQueue = await Queue.findOne({
      status: 'waiting',
      serviceType: { $in: counter.serviceTypes }
    }).sort({ tokenNumber: 1 });

    if (!nextQueue) {
      return res.status(404).json({
        success: false,
        message: 'No tokens available to call'
      });
    }

    // Update queue status
    nextQueue.status = 'called';
    nextQueue.counter = counterId;
    nextQueue.calledAt = new Date();
    await nextQueue.save();

    // Update counter current token
    counter.currentToken = nextQueue.tokenNumber;
    await counter.save();

    // Populate user details
    await nextQueue.populate('user', 'name email phone');

    res.json({
      success: true,
      message: 'Token called successfully',
      data: nextQueue
    });
  } catch (error) {
    console.error('Call next token error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while calling next token'
    });
  }
};

// @desc    Mark token as served (Admin)
// @route   PUT /api/queue/serve/:tokenId
// @access  Private/Admin
const markAsServed = async (req, res) => {
  try {
    const { tokenId } = req.params;
    const adminId = req.user._id;

    const queue = await Queue.findById(tokenId).populate('counter');

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: 'Token not found'
      });
    }

    // Verify admin has access to the counter
    if (queue.counter.admin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to serve this token'
      });
    }

    queue.status = 'served';
    queue.servedAt = new Date();
    await queue.save();

    await queue.populate('user', 'name email phone');

    res.json({
      success: true,
      message: 'Token marked as served',
      data: queue
    });
  } catch (error) {
    console.error('Mark as served error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking token as served'
    });
  }
};

module.exports = {
  joinQueue,
  getMyQueueStatus,
  cancelQueue,
  getAllQueues,
  callNextToken,
  markAsServed
};
