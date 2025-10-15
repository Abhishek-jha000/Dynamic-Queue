const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide counter name'],
    unique: true,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  currentToken: {
    type: Number,
    default: 0
  },
  serviceTypes: [{
    type: String,
    enum: ['general', 'priority', 'express']
  }],
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Counter', counterSchema);
