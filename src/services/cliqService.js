const axios = require('axios');

class CliqService {
  constructor() {
    this.botToken = process.env.CLIQ_BOT_TOKEN;
  }

  /**
   * Send a message to Zoho Cliq
   */
  async sendMessage(userId, card) {
    try {
      const response = await axios.post(
        'https://cliq.zoho.com/api/v2/bots/message',
        {
          user_id: userId,
          card: card
        },
        {
          headers: {
            'Authorization': `Zoho-oauthtoken ${this.botToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Cliq Send Message Error:', error.message);
      throw error;
    }
  }

  /**
   * Update an existing message
   */
  async updateMessage(messageId, card) {
    try {
      const response = await axios.put(
        `https://cliq.zoho.com/api/v2/messages/${messageId}`,
        {
          card: card
        },
        {
          headers: {
            'Authorization': `Zoho-oauthtoken ${this.botToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Cliq Update Message Error:', error.message);
      throw error;
    }
  }

  /**
   * Build stock card
   */
  buildStockCard(stockData) {
    const changeColor = stockData.change >= 0 ? '#10B981' : '#EF4444';
    const changeIcon = stockData.change >= 0 ? '📈' : '📉';

    return {
      theme: 'modern',
      title: `${stockData.symbol} - ${stockData.name}`,
      thumbnail: 'https://img.icons8.com/color/96/000000/stocks.png',
      bot: {
        name: 'StockPulse',
        image: 'https://img.icons8.com/color/96/000000/chart.png'
      },
      sections: [
        {
          id: 1,
          elements: [
            {
              type: 'title',
              text: `$${stockData.price.toFixed(2)}`
            },
            {
              type: 'text',
              text: `${changeIcon} ${stockData.change >= 0 ? '+' : ''}${stockData.change.toFixed(2)} (${stockData.changePercent >= 0 ? '+' : ''}${stockData.changePercent.toFixed(2)}%)`,
              style: {
                color: changeColor,
                bold: true
              }
            }
          ]
        },
        {
          id: 2,
          elements: [
            {
              type: 'table',
              data: {
                headers: ['Metric', 'Value'],
                rows: [
                  ['Open', `$${stockData.open.toFixed(2)}`],
                  ['High', `$${stockData.high.toFixed(2)}`],
                  ['Low', `$${stockData.low.toFixed(2)}`],
                  ['Prev Close', `$${stockData.previousClose.toFixed(2)}`],
                  ['Volume', stockData.volume.toLocaleString()]
                ]
              }
            }
          ]
        }
      ],
      buttons: [
        {
          label: '📊 Analyze',
          type: '+',
          action: {
            type: 'invoke.function',
            data: {
              name: 'analyze',
              id: '1'
            }
          }
        },
        {
          label: '🔔 Set Alert',
          type: '+',
          action: {
            type: 'invoke.function',
            data: {
              name: 'set_alert',
              id: '2'
            }
          }
        }
      ]
    };
  }

  /**
   * Build crypto card
   */
  buildCryptoCard(cryptoData) {
    const changeColor = cryptoData.change24h >= 0 ? '#10B981' : '#EF4444';
    const changeIcon = cryptoData.change24h >= 0 ? '🚀' : '📉';

    return {
      theme: 'modern',
      title: `${cryptoData.symbol} - ${cryptoData.name}`,
      thumbnail: 'https://img.icons8.com/color/96/000000/bitcoin.png',
      bot: {
        name: 'StockPulse',
        image: 'https://img.icons8.com/color/96/000000/chart.png'
      },
      sections: [
        {
          id: 1,
          elements: [
            {
              type: 'title',
              text: `$${cryptoData.price.toFixed(2)}`
            },
            {
              type: 'text',
              text: `${changeIcon} 24h: ${cryptoData.change24h >= 0 ? '+' : ''}${cryptoData.change24h.toFixed(2)}%`,
              style: {
                color: changeColor,
                bold: true
              }
            }
          ]
        },
        {
          id: 2,
          elements: [
            {
              type: 'table',
              data: {
                headers: ['Metric', 'Value'],
                rows: [
                  ['Rank', `#${cryptoData.rank}`],
                  ['Market Cap', `$${(cryptoData.marketCap / 1e9).toFixed(2)}B`],
                  ['24h Volume', `$${(cryptoData.volume24h / 1e9).toFixed(2)}B`],
                  ['1h Change', `${cryptoData.change1h >= 0 ? '+' : ''}${cryptoData.change1h.toFixed(2)}%`],
                  ['7d Change', `${cryptoData.change7d >= 0 ? '+' : ''}${cryptoData.change7d.toFixed(2)}%`]
                ]
              }
            }
          ]
        }
      ],
      buttons: [
        {
          label: '📊 Analyze',
          type: '+',
          action: {
            type: 'invoke.function',
            data: {
              name: 'analyze',
              id: '1'
            }
          }
        },
        {
          label: '🔔 Set Alert',
          type: '+',
          action: {
            type: 'invoke.function',
            data: {
              name: 'set_alert',
              id: '2'
            }
          }
        }
      ]
    };
  }

  /**
   * Build analysis card
   */
  buildAnalysisCard(symbol, analysis, priceData) {
    const confidencePercent = (analysis.confidence * 100).toFixed(0);
    const sentimentEmoji = analysis.sentiment_score >= 70 ? '😊' : analysis.sentiment_score >= 40 ? '😐' : '😟';

    return {
      theme: 'modern',
      title: `AI Analysis: ${symbol}`,
      thumbnail: 'https://img.icons8.com/color/96/000000/artificial-intelligence.png',
      bot: {
        name: 'StockPulse AI',
        image: 'https://img.icons8.com/color/96/000000/brain.png'
      },
      sections: [
        {
          id: 1,
          elements: [
            {
              type: 'title',
              text: 'Summary'
            },
            {
              type: 'text',
              text: analysis.summary
            }
          ]
        },
        {
          id: 2,
          elements: [
            {
              type: 'title',
              text: 'Technical Insights'
            },
            ...analysis.technical.map((point, idx) => ({
              type: 'text',
              text: `• ${point}`
            }))
          ]
        },
        {
          id: 3,
          elements: [
            {
              type: 'table',
              data: {
                headers: ['Metric', 'Value'],
                rows: [
                  ['Sentiment', `${sentimentEmoji} ${analysis.sentiment_score}/100`],
                  ['Support Level', `$${analysis.key_levels.support.toFixed(2)}`],
                  ['Resistance', `$${analysis.key_levels.resistance.toFixed(2)}`],
                  ['Confidence', `${confidencePercent}%`]
                ]
              }
            }
          ]
        }
      ]
    };
  }

  /**
   * Build alert notification card
   */
  buildAlertCard(alert, currentPrice) {
    return {
      theme: 'modern',
      title: `🔔 Alert Triggered: ${alert.symbol}`,
      thumbnail: 'https://img.icons8.com/color/96/000000/bell.png',
      bot: {
        name: 'StockPulse Alerts',
        image: 'https://img.icons8.com/color/96/000000/alarm.png'
      },
      sections: [
        {
          id: 1,
          elements: [
            {
              type: 'text',
              text: `${alert.symbol} has crossed your alert threshold!`,
              style: {
                bold: true
              }
            },
            {
              type: 'table',
              data: {
                headers: ['Detail', 'Value'],
                rows: [
                  ['Current Price', `$${currentPrice.toFixed(2)}`],
                  ['Condition', `${alert.condition.op} $${alert.condition.value}`],
                  ['Set On', new Date(alert.createdAt).toLocaleDateString()]
                ]
              }
            }
          ]
        }
      ],
      buttons: [
        {
          label: '📊 View Details',
          type: '+',
          action: {
            type: 'invoke.function',
            data: {
              name: 'stock_details',
              id: alert.symbol
            }
          }
        }
      ]
    };
  }
}

module.exports = new CliqService();
