# Twelve Data API
TWELVE_DATA_API_KEY=

# Azure OpenAI
AZURE_OPENAI_API_KEY=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_API_VERSION=
AZURE_OPENAI_MODEL=

# CoinMarketCap API
COINMARKETCAP_API_KEY=

# MongoDB
MONGODB_URI=mongodb://localhost:27017/stockpulse

# Zoho Cliq
CLIQ_APP_SECRET=your-cliq-app-secret
CLIQ_BOT_TOKEN=your-cliq-bot-token

# Server
PORT=3000
NODE_ENV=development

# StockPulse API Documentation

Base URL: `http://localhost:3000` (Development)  
Production: `https://your-domain.com`

---

## Table of Contents

1. [Health Check](#health-check)
2. [Stock Commands](#stock-commands)
3. [Crypto Commands](#crypto-commands)
4. [AI Analysis](#ai-analysis)
5. [Alerts Management](#alerts-management)
6. [Audits](#audits)
7. [Zoho Cliq Webhook](#zoho-cliq-webhook)

---

## Health Check

### GET /api/health

Check server status and uptime.

**Request:**
```bash
curl http://localhost:3000/api/health
```

**Response:**
```json
{
  "status": "ok",
  "time": "2025-11-17T10:30:45.123Z",
  "uptime": 3600.5,
  "environment": "development"
}
```

**Status Codes:**
- `200 OK` - Server is running

---

## Stock Commands

### POST /api/commands/stock

Get real-time stock quote with technical data.

**Request:**
```bash
curl -X POST http://localhost:3000/api/commands/stock \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "symbol": "AAPL"
  }'
```

**Request Body:**
```json
{
  "userId": "user_123",
  "symbol": "AAPL"
}
```

**Response:**
```json
{
  "success": true,
  "card": {
    "theme": "modern",
    "title": "AAPL - Apple Inc.",
    "thumbnail": "https://img.icons8.com/color/96/000000/stocks.png",
    "bot": {
      "name": "StockPulse",
      "image": "https://img.icons8.com/color/96/000000/chart.png"
    },
    "sections": [
      {
        "id": 1,
        "elements": [
          {
            "type": "title",
            "text": "$272.41"
          },
          {
            "type": "text",
            "text": "📉 -0.54 (-0.20%)",
            "style": {
              "color": "#EF4444",
              "bold": true
            }
          }
        ]
      },
      {
        "id": 2,
        "elements": [
          {
            "type": "table",
            "data": {
              "headers": ["Metric", "Value"],
              "rows": [
                ["Open", "$272.95"],
                ["High", "$275.96"],
                ["Low", "$269.60"],
                ["Prev Close", "$272.95"],
                ["Volume", "52,847,890"]
              ]
            }
          }
        ]
      }
    ],
    "buttons": [
      {
        "label": "📊 Analyze",
        "type": "+",
        "action": {
          "type": "invoke.function",
          "data": {
            "name": "analyze",
            "id": "1"
          }
        }
      },
      {
        "label": "🔔 Set Alert",
        "type": "+",
        "action": {
          "type": "invoke.function",
          "data": {
            "name": "set_alert",
            "id": "2"
          }
        }
      }
    ]
  },
  "data": {
    "symbol": "AAPL",
    "name": "Apple Inc.",
    "price": 272.41,
    "change": -0.54,
    "changePercent": -0.19784155,
    "high": 275.96,
    "low": 269.6,
    "open": 272.95,
    "previousClose": 272.95,
    "volume": 52847890,
    "timestamp": "2025-11-16"
  }
}
```

**Status Codes:**
- `200 OK` - Stock data retrieved
- `400 Bad Request` - Missing or invalid symbol
- `500 Internal Server Error` - API error

**Error Response:**
```json
{
  "error": "Failed to fetch stock data: Symbol not found",
  "success": false
}
```

---

## Crypto Commands

### POST /api/commands/crypto

Get real-time cryptocurrency data.

**Request:**
```bash
curl -X POST http://localhost:3000/api/commands/crypto \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "symbol": "BTC"
  }'
```

**Request Body:**
```json
{
  "userId": "user_123",
  "symbol": "BTC"
}
```

**Response:**
```json
{
  "success": true,
  "card": {
    "theme": "modern",
    "title": "BTC - Bitcoin",
    "thumbnail": "https://img.icons8.com/color/96/000000/bitcoin.png",
    "sections": [
      {
        "id": 1,
        "elements": [
          {
            "type": "title",
            "text": "$94285.14"
          },
          {
            "type": "text",
            "text": "📉 24h: -1.72%",
            "style": {
              "color": "#EF4444",
              "bold": true
            }
          }
        ]
      },
      {
        "id": 2,
        "elements": [
          {
            "type": "table",
            "data": {
              "headers": ["Metric", "Value"],
              "rows": [
                ["Rank", "#1"],
                ["Market Cap", "$1,862.45B"],
                ["24h Volume", "$43.21B"],
                ["1h Change", "+0.15%"],
                ["7d Change", "+5.23%"]
              ]
            }
          }
        ]
      }
    ]
  },
  "data": {
    "symbol": "BTC",
    "name": "Bitcoin",
    "price": 94285.14103949441,
    "change24h": -1.72341656,
    "change1h": 0.15234567,
    "change7d": 5.23456789,
    "marketCap": 1862450000000,
    "volume24h": 43210000000,
    "circulatingSupply": 19750000,
    "maxSupply": 21000000,
    "rank": 1,
    "lastUpdated": "2025-11-17T10:30:00.000Z"
  }
}
```

**Supported Symbols:**
- BTC, ETH, USDT, BNB, XRP, ADA, SOL, DOGE, DOT, MATIC, etc.

**Status Codes:**
- `200 OK` - Crypto data retrieved
- `400 Bad Request` - Missing or invalid symbol
- `500 Internal Server Error` - API error

---

## AI Analysis

### POST /api/commands/analyze

Get AI-powered financial analysis using Azure OpenAI GPT-4.1.

**Request:**
```bash
curl -X POST http://localhost:3000/api/commands/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "symbol": "AAPL"
  }'
```

**Request Body:**
```json
{
  "userId": "user_123",
  "symbol": "AAPL",
  "messageId": "optional_cliq_message_id"
}
```

**Response:**
```json
{
  "success": true,
  "requestId": "6691a4f6-26b7-4709-a6c2-f41be9a7b1c4",
  "card": {
    "theme": "modern",
    "title": "AI Analysis: AAPL",
    "thumbnail": "https://img.icons8.com/color/96/000000/artificial-intelligence.png",
    "sections": [
      {
        "id": 1,
        "elements": [
          {
            "type": "title",
            "text": "Summary"
          },
          {
            "type": "text",
            "text": "AAPL is experiencing mild downward pressure after a recent rally, with the price slightly off its highs and technical indicators showing mixed signals. The RSI is approaching overbought territory, while the MACD histogram suggests weakening momentum. Caution may be warranted as the stock consolidates near recent highs."
          }
        ]
      },
      {
        "id": 2,
        "elements": [
          {
            "type": "title",
            "text": "Technical Insights"
          },
          {
            "type": "text",
            "text": "• RSI at 64.84 indicates the stock is nearing overbought levels but not extreme yet."
          },
          {
            "type": "text",
            "text": "• MACD histogram is negative, pointing to a potential short-term loss of bullish momentum."
          }
        ]
      },
      {
        "id": 3,
        "elements": [
          {
            "type": "table",
            "data": {
              "headers": ["Metric", "Value"],
              "rows": [
                ["Sentiment", "😐 58/100"],
                ["Support Level", "$269.60"],
                ["Resistance", "$275.96"],
                ["Confidence", "72%"]
              ]
            }
          }
        ]
      }
    ]
  },
  "analysis": {
    "summary": "AAPL is experiencing mild downward pressure after a recent rally, with the price slightly off its highs and technical indicators showing mixed signals. The RSI is approaching overbought territory, while the MACD histogram suggests weakening momentum. Caution may be warranted as the stock consolidates near recent highs.",
    "technical": [
      "RSI at 64.84 indicates the stock is nearing overbought levels but not extreme yet.",
      "MACD histogram is negative, pointing to a potential short-term loss of bullish momentum."
    ],
    "sentiment_score": 58,
    "key_levels": {
      "support": 269.6,
      "resistance": 275.96
    },
    "confidence": 0.72
  }
}
```

**Features:**
- Real-time price analysis
- Technical indicators (RSI, MACD)
- AI-generated insights
- Sentiment scoring (0-100)
- Support/resistance levels
- Confidence score (0-1)

**Status Codes:**
- `200 OK` - Analysis completed
- `400 Bad Request` - Missing symbol
- `500 Internal Server Error` - Analysis failed

---

## Alerts Management

### POST /api/alerts

Create a new price alert.

**Request:**
```bash
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "symbol": "BTC",
    "condition": {
      "op": ">",
      "value": 100000
    },
    "notifyMethods": ["DM"]
  }'
```

**Request Body:**
```json
{
  "userId": "user_123",
  "symbol": "BTC",
  "condition": {
    "op": ">",
    "value": 100000
  },
  "notifyMethods": ["DM"]
}
```

**Operators:**
- `>` - Greater than
- `<` - Less than
- `>=` - Greater than or equal
- `<=` - Less than or equal
- `==` - Equal to

**Response:**
```json
{
  "success": true,
  "alertId": "691a2672fda97e790e2ec288",
  "alert": {
    "_id": "691a2672fda97e790e2ec288",
    "userId": "user_123",
    "symbol": "BTC",
    "condition": {
      "op": ">",
      "value": 100000
    },
    "notifyMethods": ["DM"],
    "active": true,
    "createdAt": "2025-11-17T10:30:00.000Z"
  }
}
```

**Status Codes:**
- `201 Created` - Alert created successfully
- `400 Bad Request` - Invalid parameters
- `500 Internal Server Error` - Server error

---

### GET /api/alerts

List all alerts for a user.

**Request:**
```bash
curl "http://localhost:3000/api/alerts?userId=user_123"
```

**Query Parameters:**
- `userId` (required) - User identifier

**Response:**
```json
{
  "success": true,
  "count": 2,
  "alerts": [
    {
      "_id": "691a2672fda97e790e2ec288",
      "userId": "user_123",
      "symbol": "BTC",
      "condition": {
        "op": ">",
        "value": 100000
      },
      "notifyMethods": ["DM"],
      "active": true,
      "createdAt": "2025-11-17T10:30:00.000Z"
    },
    {
      "_id": "691a2673fda97e790e2ec289",
      "userId": "user_123",
      "symbol": "AAPL",
      "condition": {
        "op": "<",
        "value": 250
      },
      "notifyMethods": ["DM"],
      "active": true,
      "createdAt": "2025-11-17T10:35:00.000Z"
    }
  ]
}
```

**Status Codes:**
- `200 OK` - Alerts retrieved
- `400 Bad Request` - Missing userId

---

### GET /api/alerts/:id

Get a specific alert by ID.

**Request:**
```bash
curl http://localhost:3000/api/alerts/691a2672fda97e790e2ec288
```

**Response:**
```json
{
  "success": true,
  "alert": {
    "_id": "691a2672fda97e790e2ec288",
    "userId": "user_123",
    "symbol": "BTC",
    "condition": {
      "op": ">",
      "value": 100000
    },
    "notifyMethods": ["DM"],
    "active": true,
    "createdAt": "2025-11-17T10:30:00.000Z"
  }
}
```

**Status Codes:**
- `200 OK` - Alert found
- `404 Not Found` - Alert not found

---

### PUT /api/alerts/:id

Update an existing alert.

**Request:**
```bash
curl -X PUT http://localhost:3000/api/alerts/691a2672fda97e790e2ec288 \
  -H "Content-Type: application/json" \
  -d '{
    "condition": {
      "op": ">",
      "value": 105000
    },
    "active": true
  }'
```

**Request Body:**
```json
{
  "condition": {
    "op": ">",
    "value": 105000
  },
  "notifyMethods": ["DM", "Channel"],
  "active": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Alert updated",
  "alert": {
    "_id": "691a2672fda97e790e2ec288",
    "userId": "user_123",
    "symbol": "BTC",
    "condition": {
      "op": ">",
      "value": 105000
    },
    "notifyMethods": ["DM", "Channel"],
    "active": true,
    "createdAt": "2025-11-17T10:30:00.000Z"
  }
}
```

**Status Codes:**
- `200 OK` - Alert updated
- `400 Bad Request` - Invalid data
- `404 Not Found` - Alert not found

---

### DELETE /api/alerts/:id

Deactivate an alert (soft delete).

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/alerts/691a2672fda97e790e2ec288
```

**Response:**
```json
{
  "success": true,
  "message": "Alert deactivated",
  "alert": {
    "_id": "691a2672fda97e790e2ec288",
    "userId": "user_123",
    "symbol": "BTC",
    "condition": {
      "op": ">",
      "value": 100000
    },
    "notifyMethods": ["DM"],
    "active": false,
    "createdAt": "2025-11-17T10:30:00.000Z"
  }
}
```

**Status Codes:**
- `200 OK` - Alert deactivated
- `404 Not Found` - Alert not found

---

## Audits

### GET /api/audits/:requestId

Retrieve audit log for a specific AI analysis request.

**Request:**
```bash
curl http://localhost:3000/api/audits/6691a4f6-26b7-4709-a6c2-f41be9a7b1c4
```

**Response:**
```json
{
  "success": true,
  "audit": {
    "_id": "691a266cfda97e790e2ec285",
    "requestId": "6691a4f6-26b7-4709-a6c2-f41be9a7b1c4",
    "userId": "user_123",
    "symbol": "AAPL",
    "prompt": "Analysis request",
    "response": {
      "summary": "AAPL is experiencing mild downward pressure after a recent rally...",
      "technical": [
        "RSI at 64.84 indicates the stock is nearing overbought levels but not extreme yet.",
        "MACD histogram is negative, pointing to a potential short-term loss of bullish momentum."
      ],
      "sentiment_score": 58,
      "key_levels": {
        "support": 269.6,
        "resistance": 275.96
      },
      "confidence": 0.72
    },
    "model": "gpt-4.1",
    "tokens": 387,
    "status": "completed",
    "createdAt": "2025-11-16T19:30:52.523Z"
  }
}
```

**Status Codes:**
- `200 OK` - Audit found
- `404 Not Found` - Audit not found

---

### GET /api/audits/user/:userId

List all audit logs for a user.

**Request:**
```bash
curl "http://localhost:3000/api/audits/user/user_123?limit=10&skip=0"
```

**Query Parameters:**
- `limit` (optional, default: 50) - Number of records to return
- `skip` (optional, default: 0) - Number of records to skip

**Response:**
```json
{
  "success": true,
  "count": 2,
  "total": 10,
  "audits": [
    {
      "_id": "691a266cfda97e790e2ec285",
      "requestId": "6691a4f6-26b7-4709-a6c2-f41be9a7b1c4",
      "userId": "user_123",
      "symbol": "AAPL",
      "prompt": "Analysis request",
      "response": { ... },
      "model": "gpt-4.1",
      "tokens": 387,
      "status": "completed",
      "createdAt": "2025-11-16T19:30:52.523Z"
    },
    {
      "_id": "691a266dfda97e790e2ec286",
      "requestId": "7791b5f7-37c8-4820-b7d3-e52ce8b8c5d5",
      "userId": "user_123",
      "symbol": "TSLA",
      "prompt": "Analysis request",
      "response": { ... },
      "model": "gpt-4.1",
      "tokens": 412,
      "status": "completed",
      "createdAt": "2025-11-16T19:35:12.823Z"
    }
  ]
}
```

**Status Codes:**
- `200 OK` - Audits retrieved
- `500 Internal Server Error` - Server error

---

## Zoho Cliq Webhook

### POST /api/cliq/webhook

Main webhook endpoint for Zoho Cliq slash commands.

**Security:**
- Validates `x-cliq-signature` header using HMAC-SHA256
- Uses `CLIQ_APP_SECRET` from environment variables

**Request:**
```bash
curl -X POST http://localhost:3000/api/cliq/webhook \
  -H "Content-Type: application/json" \
  -H "x-cliq-signature: your_signature_hash" \
  -d '{
    "name": "stock",
    "arguments": ["stock", "AAPL"],
    "user": {
      "id": "user_123",
      "zuid": "user_123"
    }
  }'
```

**Supported Commands:**

#### /stock SYMBOL
```json
{
  "name": "stock",
  "arguments": ["stock", "AAPL"],
  "user": {
    "id": "user_123"
  }
}
```

#### /crypto SYMBOL
```json
{
  "name": "crypto",
  "arguments": ["crypto", "BTC"],
  "user": {
    "id": "user_123"
  }
}
```

#### /analyze SYMBOL
```json
{
  "name": "analyze",
  "arguments": ["analyze", "TSLA"],
  "user": {
    "id": "user_123"
  }
}
```

#### /alert SYMBOL OPERATOR VALUE
```json
{
  "name": "alert",
  "arguments": ["alert", "BTC", ">", "100000"],
  "user": {
    "id": "user_123"
  }
}
```

#### /alerts
```json
{
  "name": "alerts",
  "arguments": ["alerts"],
  "user": {
    "id": "user_123"
  }
}
```

**Response:**
```json
{
  "card": {
    "theme": "modern",
    "title": "AAPL - Apple Inc.",
    "sections": [ ... ],
    "buttons": [ ... ]
  }
}
```

**Or Text Response:**
```json
{
  "text": "⏳ Analyzing AAPL... This may take a few seconds.\n\nRequest ID: 6691a4f6-26b7-4709-a6c2-f41be9a7b1c4"
}
```

**Status Codes:**
- `200 OK` - Command processed
- `401 Unauthorized` - Invalid signature
- `500 Internal Server Error` - Processing error

---

## Error Responses

All endpoints return consistent error format:

```json
{
  "error": "Error message describing what went wrong",
  "success": false
}
```

**Common Error Codes:**
- `400 Bad Request` - Invalid or missing parameters
- `401 Unauthorized` - Authentication failed
- `404 Not Found` - Resource not found
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server-side error

---

## Rate Limits

**Twelve Data API:**
- Free tier: 800 requests/day
- Pro tier: Higher limits available

**CoinMarketCap API:**
- Free tier: 10,000 credits/month
- Basic tier: 100,000 credits/month

**Azure OpenAI:**
- Depends on your deployment configuration
- Typical: 60 requests/minute

---

## Testing

Run the complete test suite:

```bash
.\test-api.ps1
```

Individual endpoint tests:

```bash
# Health check
curl http://localhost:3000/api/health

# Stock quote
curl -X POST http://localhost:3000/api/commands/stock \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","symbol":"AAPL"}'

# Crypto quote
curl -X POST http://localhost:3000/api/commands/crypto \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","symbol":"BTC"}'

# AI Analysis
curl -X POST http://localhost:3000/api/commands/analyze \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","symbol":"AAPL"}'

# Create alert
curl -X POST http://localhost:3000/api/alerts \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","symbol":"BTC","condition":{"op":">","value":100000},"notifyMethods":["DM"]}'

# List alerts
curl "http://localhost:3000/api/alerts?userId=test"
```

---

## WebSocket Support

Not currently implemented. All endpoints use REST API with HTTP polling.

Future enhancement: Add WebSocket support for real-time price updates.

---

## Authentication

**Current:** No authentication required for API endpoints (development mode)

**Production Recommendations:**
1. Add API key authentication
2. Implement JWT tokens
3. Use Zoho Cliq OAuth for webhook validation
4. Add rate limiting per user

---

## Support

For issues or questions:
- Check server logs: `npm run dev`
- View MongoDB data: `mongosh stockpulse`
- Test endpoints: `.\test-api.ps1`
- Review documentation: `README.md`, `TESTING.md`

---

**Last Updated:** November 17, 2025  
**Version:** 1.0.0  
**Server:** Express.js + Node.js  
**Database:** MongoDB (Local/Atlas)
