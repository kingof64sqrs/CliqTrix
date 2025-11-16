const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  symbol: {
    type: String,
    required: true,
    index: true
  },
  condition: {
    op: {
      type: String,
      enum: ['>', '<', '>=', '<=', '=='],
      required: true
    },
    value: {
      type: Number,
      required: true
    }
  },
  notifyMethods: [{
    type: String,
    enum: ['DM', 'Channel'],
    default: ['DM']
  }],
  active: {
    type: Boolean,
    default: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient alert checking
alertSchema.index({ symbol: 1, active: 1 });

module.exports = mongoose.model('Alert', alertSchema);
