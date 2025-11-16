const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

/**
 * POST /api/alerts
 * Create a new alert
 */
router.post('/', async (req, res) => {
  try {
    const { userId, symbol, condition, notifyMethods } = req.body;

    if (!userId || !symbol || !condition) {
      return res.status(400).json({ 
        error: 'userId, symbol, and condition are required' 
      });
    }

    if (!condition.op || condition.value === undefined) {
      return res.status(400).json({ 
        error: 'condition must have op and value' 
      });
    }

    if (!['>', '<', '>=', '<=', '=='].includes(condition.op)) {
      return res.status(400).json({ 
        error: 'Invalid operator. Use: >, <, >=, <=, ==' 
      });
    }

    const alert = new Alert({
      userId,
      symbol: symbol.toUpperCase(),
      condition,
      notifyMethods: notifyMethods || ['DM'],
      active: true
    });

    await alert.save();

    res.status(201).json({
      success: true,
      alertId: alert._id,
      alert: alert
    });

  } catch (error) {
    console.error('Create Alert Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * GET /api/alerts
 * Get alerts for a user
 */
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const alerts = await Alert.find({ userId, active: true })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: alerts.length,
      alerts: alerts
    });

  } catch (error) {
    console.error('Get Alerts Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * GET /api/alerts/:id
 * Get a specific alert
 */
router.get('/:id', async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ 
        error: 'Alert not found',
        success: false
      });
    }

    res.json({
      success: true,
      alert: alert
    });

  } catch (error) {
    console.error('Get Alert Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * DELETE /api/alerts/:id
 * Deactivate an alert
 */
router.delete('/:id', async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ 
        error: 'Alert not found',
        success: false
      });
    }

    alert.active = false;
    await alert.save();

    res.json({
      success: true,
      message: 'Alert deactivated',
      alert: alert
    });

  } catch (error) {
    console.error('Delete Alert Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * PUT /api/alerts/:id
 * Update an alert
 */
router.put('/:id', async (req, res) => {
  try {
    const { condition, notifyMethods, active } = req.body;
    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ 
        error: 'Alert not found',
        success: false
      });
    }

    if (condition) {
      if (!condition.op || condition.value === undefined) {
        return res.status(400).json({ 
          error: 'condition must have op and value' 
        });
      }
      alert.condition = condition;
    }

    if (notifyMethods) {
      alert.notifyMethods = notifyMethods;
    }

    if (active !== undefined) {
      alert.active = active;
    }

    await alert.save();

    res.json({
      success: true,
      message: 'Alert updated',
      alert: alert
    });

  } catch (error) {
    console.error('Update Alert Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

module.exports = router;
