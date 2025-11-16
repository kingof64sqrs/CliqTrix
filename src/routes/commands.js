const express = require('express');
const router = express.Router();
const twelveDataService = require('../services/twelveDataService');
const cliqService = require('../services/cliqService');

/**
 * POST /api/commands/stock
 * Get stock quote and return Cliq card
 */
router.post('/stock', async (req, res) => {
  try {
    const { userId, symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    // Fetch stock data from Twelve Data
    const stockData = await twelveDataService.getStockQuote(symbol);

    // Build Cliq card
    const card = cliqService.buildStockCard(stockData);

    res.json({ 
      success: true,
      card: card,
      data: stockData
    });

  } catch (error) {
    console.error('Stock Command Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * POST /api/commands/crypto
 * Get crypto quote and return Cliq card
 */
router.post('/crypto', async (req, res) => {
  try {
    const { userId, symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    const coinMarketCapService = require('../services/coinMarketCapService');
    
    // Fetch crypto data from CoinMarketCap
    const cryptoData = await coinMarketCapService.getCryptoQuote(symbol);

    // Build Cliq card
    const card = cliqService.buildCryptoCard(cryptoData);

    res.json({ 
      success: true,
      card: card,
      data: cryptoData
    });

  } catch (error) {
    console.error('Crypto Command Error:', error.message);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

/**
 * POST /api/commands/analyze
 * Analyze asset with AI
 */
router.post('/analyze', async (req, res) => {
  try {
    const { userId, symbol, messageId } = req.body;

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    const { v4: uuidv4 } = require('crypto').randomUUID ? { v4: () => require('crypto').randomUUID() } : require('uuid');
    const requestId = uuidv4();

    const Audit = require('../models/Audit');
    const azureOpenAIService = require('../services/azureOpenAIService');

    // Determine if it's stock or crypto
    let priceData;
    let assetType = 'stock';
    
    try {
      priceData = await twelveDataService.getStockQuote(symbol);
    } catch (stockError) {
      // Try crypto if stock fails
      try {
        const coinMarketCapService = require('../services/coinMarketCapService');
        priceData = await coinMarketCapService.getCryptoQuote(symbol);
        assetType = 'crypto';
      } catch (cryptoError) {
        throw new Error(`Asset ${symbol} not found in stock or crypto markets`);
      }
    }

    // Create audit record
    const auditRecord = new Audit({
      requestId,
      userId,
      symbol,
      prompt: 'Analysis request',
      status: 'processing'
    });
    await auditRecord.save();

    // Fetch technical indicators for stocks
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

    // Update audit record
    auditRecord.response = analysis;
    auditRecord.tokens = tokens;
    auditRecord.model = model;
    auditRecord.status = 'completed';
    await auditRecord.save();

    // Build analysis card
    const card = cliqService.buildAnalysisCard(symbol, analysis, priceData);

    res.json({
      success: true,
      requestId,
      card: card,
      analysis: analysis
    });

  } catch (error) {
    console.error('Analyze Command Error:', error.message);
    
    // Update audit with error if it exists
    if (req.body.symbol) {
      const Audit = require('../models/Audit');
      await Audit.updateOne(
        { symbol: req.body.symbol, status: 'processing' },
        { status: 'failed', error: error.message }
      ).catch(() => {});
    }

    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

module.exports = router;
