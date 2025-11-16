const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  positions: [{
    symbol: {
      type: String,
      required: true
    },
    shares: {
      type: Number,
      required: true
    },
    avgPrice: {
      type: Number,
      required: true
    }
  }],
  currency: {
    type: String,
    default: 'USD'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Portfolio', portfolioSchema);
