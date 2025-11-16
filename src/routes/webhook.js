const express = require('express');
const router = express.Router();
const crypto = require('crypto');

/**
 * Verify Zoho Cliq webhook signature
 */
function verifyCliqSignature(req, res, next) {
  const cliqAppSecret = process.env.CLIQ_APP_SECRET;
  
  if (!cliqAppSecret) {
    console.warn('CLIQ_APP_SECRET not set, skipping signature verification');
    return next();
  }

  const signature = req.headers['x-cliq-signature'];
  
  if (!signature) {
    return res.status(401).json({ error: 'No signature provided' });
  }

  const payload = JSON.stringify(req.body);
  const expectedSignature = crypto
    .createHmac('sha256', cliqAppSecret)
    .update(payload)
    .digest('hex');

  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  next();
}

/**
 * POST /api/cliq/webhook
 * Main webhook endpoint for Zoho Cliq
 */
router.post('/webhook', verifyCliqSignature, async (req, res) => {
  try {
    const { user, arguments: args, selections, name } = req.body;

    // Extract command and parameters
    const command = name || args?.[0];
    const symbol = args?.[1] || selections?.symbol;
    const userId = user?.id || user?.zuid;

    console.log('Cliq Webhook:', { command, symbol, userId });

    if (!userId) {
      return res.json({
        text: 'User identification failed. Please try again.'
      });
    }

    // Route to appropriate handler
    switch (command) {
      case 'stock':
      case '/stock':
        return handleStockCommand(req, res, userId, symbol);

      case 'crypto':
      case '/crypto':
        return handleCryptoCommand(req, res, userId, symbol);

      case 'analyze':
      case '/analyze':
        return handleAnalyzeCommand(req, res, userId, symbol);

      case 'alert':
      case '/alert':
        return handleAlertCommand(req, res, userId, args);

      case 'alerts':
      case '/alerts':
        return handleListAlertsCommand(req, res, userId);

      default:
        return res.json({
          text: `Unknown command: ${command}\n\nAvailable commands:\n/stock SYMBOL\n/crypto SYMBOL\n/analyze SYMBOL\n/alert SYMBOL > VALUE\n/alerts`
        });
    }

  } catch (error) {
    console.error('Webhook Error:', error.message);
    res.json({
      text: `Error: ${error.message}`
    });
  }
});

/**
 * Handle /stock command
 */
async function handleStockCommand(req, res, userId, symbol) {
  try {
    if (!symbol) {
      return res.json({
        text: 'Usage: /stock SYMBOL\nExample: /stock AAPL'
      });
    }

    const twelveDataService = require('../services/twelveDataService');
    const cliqService = require('../services/cliqService');

    const stockData = await twelveDataService.getStockQuote(symbol);
    const card = cliqService.buildStockCard(stockData);

    res.json({ card });

  } catch (error) {
    console.error('Stock Command Error:', error.message);
    res.json({
      text: `Failed to fetch stock data for ${symbol}: ${error.message}`
    });
  }
}

/**
 * Handle /crypto command
 */
async function handleCryptoCommand(req, res, userId, symbol) {
  try {
    if (!symbol) {
      return res.json({
        text: 'Usage: /crypto SYMBOL\nExample: /crypto BTC'
      });
    }

    const coinMarketCapService = require('../services/coinMarketCapService');
    const cliqService = require('../services/cliqService');

    const cryptoData = await coinMarketCapService.getCryptoQuote(symbol);
    const card = cliqService.buildCryptoCard(cryptoData);

    res.json({ card });

  } catch (error) {
    console.error('Crypto Command Error:', error.message);
    res.json({
      text: `Failed to fetch crypto data for ${symbol}: ${error.message}`
    });
  }
}

/**
 * Handle /analyze command
 */
async function handleAnalyzeCommand(req, res, userId, symbol) {
  try {
    if (!symbol) {
      return res.json({
        text: 'Usage: /analyze SYMBOL\nExample: /analyze AAPL'
      });
    }

    // Send immediate acknowledgment
    const requestId = require('crypto').randomUUID();
    
    // Process analysis asynchronously
    processAnalysis(userId, symbol, requestId).catch(err => {
      console.error('Background analysis error:', err);
    });

    res.json({
      text: `⏳ Analyzing ${symbol}... This may take a few seconds.\n\nRequest ID: ${requestId}`
    });

  } catch (error) {
    console.error('Analyze Command Error:', error.message);
    res.json({
      text: `Failed to start analysis: ${error.message}`
    });
  }
}

/**
 * Process analysis in background
 */
async function processAnalysis(userId, symbol, requestId) {
  const Audit = require('../models/Audit');
  const twelveDataService = require('../services/twelveDataService');
  const coinMarketCapService = require('../services/coinMarketCapService');
  const azureOpenAIService = require('../services/azureOpenAIService');
  const cliqService = require('../services/cliqService');

  try {
    // Create audit record
    const auditRecord = new Audit({
      requestId,
      userId,
      symbol,
      prompt: 'Analysis request',
      status: 'processing'
    });
    await auditRecord.save();

    // Determine asset type and fetch data
    let priceData;
    let assetType = 'stock';
    
    try {
      priceData = await twelveDataService.getStockQuote(symbol);
    } catch (stockError) {
      try {
        priceData = await coinMarketCapService.getCryptoQuote(symbol);
        assetType = 'crypto';
      } catch (cryptoError) {
        throw new Error(`Asset ${symbol} not found`);
      }
    }

    // Fetch technicals for stocks
    let technicals = null;
    if (assetType === 'stock') {
      const [rsi, macd] = await Promise.all([
        twelveDataService.getRSI(symbol).catch(() => null),
        twelveDataService.getMACD(symbol).catch(() => null)
      ]);
      technicals = { rsi, macd };
    }

    // Get AI analysis
    const { analysis, tokens, model } = await azureOpenAIService.analyzeAsset(
      symbol,
      priceData,
      technicals
    );

    // Update audit
    auditRecord.response = analysis;
    auditRecord.tokens = tokens;
    auditRecord.model = model;
    auditRecord.status = 'completed';
    await auditRecord.save();

    // Send analysis card to user
    const card = cliqService.buildAnalysisCard(symbol, analysis, priceData);
    await cliqService.sendMessage(userId, card);

  } catch (error) {
    console.error('Process Analysis Error:', error.message);
    
    await Audit.updateOne(
      { requestId },
      { status: 'failed', error: error.message }
    ).catch(() => {});
  }
}

/**
 * Handle /alert command
 */
async function handleAlertCommand(req, res, userId, args) {
  try {
    if (!args || args.length < 4) {
      return res.json({
        text: 'Usage: /alert SYMBOL OPERATOR VALUE\nExample: /alert BTC > 45000'
      });
    }

    const [, symbol, operator, value] = args;

    if (!['>', '<', '>=', '<=', '=='].includes(operator)) {
      return res.json({
        text: 'Invalid operator. Use: >, <, >=, <=, =='
      });
    }

    const Alert = require('../models/Alert');
    
    const alert = new Alert({
      userId,
      symbol: symbol.toUpperCase(),
      condition: {
        op: operator,
        value: parseFloat(value)
      },
      notifyMethods: ['DM'],
      active: true
    });

    await alert.save();

    res.json({
      text: `✅ Alert created!\n\n${symbol} ${operator} $${value}\n\nYou'll be notified when this condition is met.`
    });

  } catch (error) {
    console.error('Alert Command Error:', error.message);
    res.json({
      text: `Failed to create alert: ${error.message}`
    });
  }
}

/**
 * Handle /alerts command
 */
async function handleListAlertsCommand(req, res, userId) {
  try {
    const Alert = require('../models/Alert');
    
    const alerts = await Alert.find({ userId, active: true })
      .sort({ createdAt: -1 });

    if (alerts.length === 0) {
      return res.json({
        text: 'You have no active alerts.\n\nCreate one with: /alert SYMBOL > VALUE'
      });
    }

    const alertList = alerts.map((a, i) => 
      `${i + 1}. ${a.symbol} ${a.condition.op} $${a.condition.value} (ID: ${a._id})`
    ).join('\n');

    res.json({
      text: `📋 Your Active Alerts (${alerts.length}):\n\n${alertList}`
    });

  } catch (error) {
    console.error('List Alerts Error:', error.message);
    res.json({
      text: `Failed to fetch alerts: ${error.message}`
    });
  }
}

module.exports = router;
