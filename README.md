# StockPulse Backend

AI-powered stock and crypto analysis bot for Zoho Cliq, built with Twelve Data, Azure OpenAI, and MongoDB.

## Features

- 📈 Real-time stock quotes (Twelve Data)
- 🪙 Crypto prices and market data (CoinMarketCap)
- 🤖 AI-powered analysis (Azure OpenAI GPT-4.1)
- 🔔 Price alerts with notifications
- 📊 Technical indicators (RSI, MACD)
- 💬 Zoho Cliq integration with rich cards

## Tech Stack

- **API Framework**: Express.js
- **Database**: MongoDB Atlas
- **Stock Data**: Twelve Data API
- **Crypto Data**: CoinMarketCap API
- **AI**: Azure OpenAI (GPT-4.1)
- **Scheduler**: node-cron

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Update `.env` file with your credentials:

```env
# Twelve Data API
TWELVE_DATA_API_KEY=your_key_here

# Azure OpenAI
AZURE_OPENAI_API_KEY=your_key_here
AZURE_OPENAI_ENDPOINT=your_endpoint_here
AZURE_OPENAI_API_VERSION=2024-12-01-preview
AZURE_OPENAI_MODEL=gpt-4.1

# CoinMarketCap
COINMARKETCAP_API_KEY=your_key_here

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/stockpulse

# Zoho Cliq
CLIQ_APP_SECRET=your_secret_here
CLIQ_BOT_TOKEN=your_token_here

# Server
PORT=3000
NODE_ENV=development
```

### 3. Run the Server

Development mode with auto-reload:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Health Check
```
GET /api/health
```

### Zoho Cliq Webhook
```
POST /api/cliq/webhook
```

### Commands

#### Stock Quote
```
POST /api/commands/stock
Body: { "userId": "user123", "symbol": "AAPL" }
```

#### Crypto Quote
```
POST /api/commands/crypto
Body: { "userId": "user123", "symbol": "BTC" }
```

#### AI Analysis
```
POST /api/commands/analyze
Body: { "userId": "user123", "symbol": "AAPL" }
```

### Alerts

#### Create Alert
```
POST /api/alerts
Body: {
  "userId": "user123",
  "symbol": "BTC",
  "condition": { "op": ">", "value": 45000 },
  "notifyMethods": ["DM"]
}
```

#### List Alerts
```
GET /api/alerts?userId=user123
```

#### Get Alert
```
GET /api/alerts/:id
```

#### Delete Alert
```
DELETE /api/alerts/:id
```

#### Update Alert
```
PUT /api/alerts/:id
Body: { "active": false }
```

### Audits

#### Get Audit by Request ID
```
GET /api/audits/:requestId
```

#### List User Audits
```
GET /api/audits/user/:userId?limit=50&skip=0
```

## Zoho Cliq Commands

Use these commands in Zoho Cliq:

- `/stock AAPL` - Get stock quote
- `/crypto BTC` - Get crypto price
- `/analyze TSLA` - AI analysis
- `/alert BTC > 45000` - Create price alert
- `/alerts` - List your alerts

## Project Structure

```
CliqTrix/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Alert.js             # Alert schema
│   │   ├── Audit.js             # Audit schema
│   │   └── Portfolio.js         # Portfolio schema
│   ├── services/
│   │   ├── twelveDataService.js # Twelve Data API
│   │   ├── coinMarketCapService.js # CoinMarketCap API
│   │   ├── azureOpenAIService.js # Azure OpenAI
│   │   └── cliqService.js       # Zoho Cliq cards
│   ├── routes/
│   │   ├── webhook.js           # Cliq webhook handler
│   │   ├── commands.js          # Command endpoints
│   │   ├── alerts.js            # Alert CRUD
│   │   └── audits.js            # Audit queries
│   ├── scheduler/
│   │   └── alertScheduler.js    # Alert checker cron
│   └── server.js                # Main entry point
├── .env                         # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## Alert Scheduler

The alert scheduler runs every minute and:
1. Fetches all active alerts
2. Groups by symbol for batch API calls
3. Compares current prices with alert conditions
4. Sends notifications via Zoho Cliq
5. Deactivates triggered alerts

## AI Analysis

The AI analysis feature:
1. Fetches current price data
2. Retrieves technical indicators (RSI, MACD)
3. Builds a structured prompt for Azure OpenAI
4. Returns JSON with:
   - Summary
   - Technical insights
   - Sentiment score (0-100)
   - Support/resistance levels
   - Confidence score (0-1)

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

## Deployment

### Railway / Render / Heroku

1. Push code to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Deploy

### Azure Functions

Convert Express routes to Azure Functions using `@azure/functions` adapter.

## License

MIT

## Support

For issues or questions, contact the development team.
