const express = require('express');
const router = express.Router();
const Audit = require('../models/Audit');

/**
 * GET /api/audits/:requestId
 * Get audit record by requestId
 */
router.get('/:requestId', async (req, res) => {
  try {
    const { requestId } = req.params;

    const audit = await Audit.findOne({ requestId });

    if (!audit) {
      return res.status(404).json({ 
        error: 'Audit record not found',
        success: false
      });
    }

    res.json({
      success: true,
      audit: audit
    });

  } catch (error) {
    console.error('Get Audit Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * GET /api/audits/user/:userId
 * Get all audits for a user
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const audits = await Audit.find({ userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Audit.countDocuments({ userId });

    res.json({
      success: true,
      count: audits.length,
      total: total,
      audits: audits
    });

  } catch (error) {
    console.error('Get User Audits Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

module.exports = router;
