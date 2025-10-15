const Counter = require('../models/Counter');
const Queue = require('../models/Queue');
const { validationResult } = require('express-validator');

// @desc    Create counter
// @route   POST /api/counters
// @access  Private/Admin
const createCounter = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, serviceTypes } = req.body;
    const adminId = req.user._id;

    // Check if counter name already exists
    const existingCounter = await Counter.findOne({ name });
    if (existingCounter) {
      return res.status(400).json({
        success: false,
        message: 'Counter with this name already exists'
      });
    }

    const counter = await Counter.create({
      name,
      serviceTypes,
      admin: adminId
    });

    res.status(201).json({
      success: true,
      message: 'Counter created successfully',
      data: counter
    });
  } catch (error) {
    console.error('Create counter error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating counter'
    });
  }
};

// @desc    Get all counters
// @route   GET /api/counters
// @access  Private/Admin
const getAllCounters = async (req, res) => {
  try {
    const counters = await Counter.find()
      .populate('admin', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: counters.length,
      data: counters
    });
  } catch (error) {
    console.error('Get counters error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching counters'
    });
  }
};

// @desc    Get counter by ID
// @route   GET /api/counters/:id
// @access  Private/Admin
const getCounterById = async (req, res) => {
  try {
    const counter = await Counter.findById(req.params.id)
      .populate('admin', 'name email');

    if (!counter) {
      return res.status(404).json({
        success: false,
        message: 'Counter not found'
      });
    }

    res.json({
      success: true,
      data: counter
    });
  } catch (error) {
    console.error('Get counter error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching counter'
    });
  }
};

// @desc    Update counter
// @route   PUT /api/counters/:id
// @access  Private/Admin
const updateCounter = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, serviceTypes, isActive } = req.body;
    const adminId = req.user._id;

    const counter = await Counter.findById(req.params.id);

    if (!counter) {
      return res.status(404).json({
        success: false,
        message: 'Counter not found'
      });
    }

    // Check if admin has access to this counter
    if (counter.admin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to update this counter'
      });
    }

    // Check if name is being changed and if it already exists
    if (name && name !== counter.name) {
      const existingCounter = await Counter.findOne({ name });
      if (existingCounter) {
        return res.status(400).json({
          success: false,
          message: 'Counter with this name already exists'
        });
      }
    }

    // Update counter
    if (name) counter.name = name;
    if (serviceTypes) counter.serviceTypes = serviceTypes;
    if (typeof isActive === 'boolean') counter.isActive = isActive;

    await counter.save();

    res.json({
      success: true,
      message: 'Counter updated successfully',
      data: counter
    });
  } catch (error) {
    console.error('Update counter error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating counter'
    });
  }
};

// @desc    Delete counter
// @route   DELETE /api/counters/:id
// @access  Private/Admin
const deleteCounter = async (req, res) => {
  try {
    const adminId = req.user._id;

    const counter = await Counter.findById(req.params.id);

    if (!counter) {
      return res.status(404).json({
        success: false,
        message: 'Counter not found'
      });
    }

    // Check if admin has access to this counter
    if (counter.admin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to delete this counter'
      });
    }

    // Check if there are any active queues for this counter
    const activeQueues = await Queue.countDocuments({
      counter: req.params.id,
      status: { $in: ['waiting', 'called'] }
    });

    if (activeQueues > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete counter with active queues'
      });
    }

    await Counter.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Counter deleted successfully'
    });
  } catch (error) {
    console.error('Delete counter error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting counter'
    });
  }
};

// @desc    Get counter statistics
// @route   GET /api/counters/:id/stats
// @access  Private/Admin
const getCounterStats = async (req, res) => {
  try {
    const counterId = req.params.id;
    const adminId = req.user._id;

    const counter = await Counter.findById(counterId);

    if (!counter) {
      return res.status(404).json({
        success: false,
        message: 'Counter not found'
      });
    }

    // Check if admin has access to this counter
    if (counter.admin.toString() !== adminId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to view this counter stats'
      });
    }

    // Get statistics
    const totalServed = await Queue.countDocuments({
      counter: counterId,
      status: 'served'
    });

    const currentlyServing = await Queue.findOne({
      counter: counterId,
      status: 'called'
    }).populate('user', 'name email phone');

    const waitingCount = await Queue.countDocuments({
      status: 'waiting',
      serviceType: { $in: counter.serviceTypes }
    });

    res.json({
      success: true,
      data: {
        counter: counter,
        totalServed,
        currentlyServing,
        waitingCount
      }
    });
  } catch (error) {
    console.error('Get counter stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching counter statistics'
    });
  }
};

module.exports = {
  createCounter,
  getAllCounters,
  getCounterById,
  updateCounter,
  deleteCounter,
  getCounterStats
};
