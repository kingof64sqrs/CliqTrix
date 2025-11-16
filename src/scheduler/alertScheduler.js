const cron = require('node-cron');
const Alert = require('../models/Alert');
const twelveDataService = require('../services/twelveDataService');
const coinMarketCapService = require('../services/coinMarketCapService');
const cliqService = require('../services/cliqService');

/**
 * Alert Checker - runs every minute
 */
function startAlertScheduler() {
  console.log('🔔 Alert Scheduler initialized');

  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      await checkAlerts();
    } catch (error) {
      console.error('Alert Check Error:', error.message);
    }
  });
}

/**
 * Check all active alerts
 */
async function checkAlerts() {
  try {
    // Get all active alerts
    const alerts = await Alert.find({ active: true });

    if (alerts.length === 0) {
      return;
    }

    console.log(`Checking ${alerts.length} active alerts...`);

    // Group alerts by symbol for batch fetching
    const symbolGroups = {
      stocks: new Set(),
      crypto: new Set()
    };

    for (const alert of alerts) {
      // Try to determine if it's stock or crypto based on symbol pattern
      if (isCryptoSymbol(alert.symbol)) {
        symbolGroups.crypto.add(alert.symbol);
      } else {
        symbolGroups.stocks.add(alert.symbol);
      }
    }

    // Fetch prices
    const prices = {};

    // Fetch stock prices
    for (const symbol of symbolGroups.stocks) {
      try {
        const data = await twelveDataService.getStockQuote(symbol);
        prices[symbol] = data.price;
      } catch (error) {
        console.error(`Failed to fetch price for ${symbol}:`, error.message);
      }
    }

    // Fetch crypto prices
    if (symbolGroups.crypto.size > 0) {
      try {
        const cryptoSymbols = Array.from(symbolGroups.crypto);
        const cryptoData = await coinMarketCapService.getMultipleCryptoQuotes(cryptoSymbols);
        
        for (const [symbol, data] of Object.entries(cryptoData)) {
          prices[symbol] = data.price;
        }
      } catch (error) {
        console.error('Failed to fetch crypto prices:', error.message);
        
        // Fallback: fetch individually
        for (const symbol of symbolGroups.crypto) {
          try {
            const data = await coinMarketCapService.getCryptoQuote(symbol);
            prices[symbol] = data.price;
          } catch (err) {
            console.error(`Failed to fetch price for ${symbol}:`, err.message);
          }
        }
      }
    }

    // Check conditions and trigger alerts
    const triggeredAlerts = [];

    for (const alert of alerts) {
      const currentPrice = prices[alert.symbol];

      if (!currentPrice) {
        continue;
      }

      const isTriggered = evaluateCondition(
        currentPrice,
        alert.condition.op,
        alert.condition.value
      );

      if (isTriggered) {
        triggeredAlerts.push({ alert, currentPrice });
      }
    }

    // Send notifications for triggered alerts
    console.log(`${triggeredAlerts.length} alerts triggered`);

    for (const { alert, currentPrice } of triggeredAlerts) {
      try {
        await sendAlertNotification(alert, currentPrice);
        
        // Deactivate alert after triggering
        alert.active = false;
        await alert.save();
        
        console.log(`Alert triggered and deactivated: ${alert.symbol} ${alert.condition.op} ${alert.condition.value}`);
      } catch (error) {
        console.error(`Failed to send alert notification:`, error.message);
      }
    }

  } catch (error) {
    console.error('Check Alerts Error:', error.message);
    throw error;
  }
}

/**
 * Evaluate alert condition
 */
function evaluateCondition(currentPrice, operator, targetValue) {
  switch (operator) {
    case '>':
      return currentPrice > targetValue;
    case '<':
      return currentPrice < targetValue;
    case '>=':
      return currentPrice >= targetValue;
    case '<=':
      return currentPrice <= targetValue;
    case '==':
      return Math.abs(currentPrice - targetValue) < 0.01; // Allow small floating point difference
    default:
      return false;
  }
}

/**
 * Send alert notification to user
 */
async function sendAlertNotification(alert, currentPrice) {
  try {
    const card = cliqService.buildAlertCard(alert, currentPrice);
    await cliqService.sendMessage(alert.userId, card);
  } catch (error) {
    console.error('Send Alert Notification Error:', error.message);
    throw error;
  }
}

/**
 * Determine if symbol is likely crypto
 */
function isCryptoSymbol(symbol) {
  const cryptoSymbols = ['BTC', 'ETH', 'USDT', 'BNB', 'XRP', 'ADA', 'SOL', 'DOGE', 'DOT', 'MATIC', 'AVAX', 'LINK', 'UNI', 'LTC'];
  return cryptoSymbols.includes(symbol.toUpperCase());
}

module.exports = {
  startAlertScheduler,
  checkAlerts
};
