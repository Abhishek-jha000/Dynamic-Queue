const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tokenNumber: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['waiting', 'called', 'served', 'cancelled'],
    default: 'waiting'
  },
  counter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counter',
    default: null
  },
  serviceType: {
    type: String,
    required: [true, 'Please specify service type'],
    enum: ['general', 'priority', 'express']
  },
  estimatedWaitTime: {
    type: Number, // in minutes
    default: 0
  },
  calledAt: {
    type: Date,
    default: null
  },
  servedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
queueSchema.index({ status: 1, createdAt: 1 });
queueSchema.index({ user: 1 });

module.exports = mongoose.model('Queue', queueSchema);
