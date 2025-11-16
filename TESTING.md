# Quick Setup and Test Guide

## Prerequisites

Make sure you have installed:
- Node.js (v18+)
- MongoDB (local instance running on port 27017)

## Step 1: Install MongoDB Locally (if not installed)

### Windows:
Download from: https://www.mongodb.com/try/download/community
Or use Chocolatey:
```powershell
choco install mongodb
```

Start MongoDB:
```powershell
# Start MongoDB service
net start MongoDB

# Or run manually
mongod --dbpath C:\data\db
```

### Alternative: Use MongoDB in Docker
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Step 2: Install Dependencies

```powershell
npm install
```

## Step 3: Start the Server

Open a terminal and run:
```powershell
npm run dev
```

You should see:
```
✅ Database connected
✅ Alert scheduler started
🚀 StockPulse API Server running on port 3000
```

## Step 4: Run Tests

Open a NEW terminal window and run the test script:
```powershell
.\test-api.ps1
```

This will test:
1. Health check
2. Stock quotes (AAPL, TSLA)
3. Crypto quotes (BTC, ETH)
4. AI analysis
5. Alert creation, listing, updating, deletion
6. Error handling
7. Webhook integration

## Test Results

You should see colorful output with:
- ✓ Green checkmarks for successful tests
- ✗ Red X marks for failures
- Gray details for each response

## Manual Testing with curl

If you prefer curl commands:

```powershell
# Health check
curl http://localhost:3000/api/health

# Stock quote
curl -X POST http://localhost:3000/api/commands/stock -H "Content-Type: application/json" -d "{\"userId\":\"test_user\",\"symbol\":\"AAPL\"}"

# Crypto quote
curl -X POST http://localhost:3000/api/commands/crypto -H "Content-Type: application/json" -d "{\"userId\":\"test_user\",\"symbol\":\"BTC\"}"

# AI Analysis
curl -X POST http://localhost:3000/api/commands/analyze -H "Content-Type: application/json" -d "{\"userId\":\"test_user\",\"symbol\":\"AAPL\"}"

# Create alert
curl -X POST http://localhost:3000/api/alerts -H "Content-Type: application/json" -d "{\"userId\":\"test_user\",\"symbol\":\"BTC\",\"condition\":{\"op\":\">\",\"value\":45000},\"notifyMethods\":[\"DM\"]}"

# List alerts
curl "http://localhost:3000/api/alerts?userId=test_user"
```

## Troubleshooting

### MongoDB Connection Error
If you see "MongoServerError: connect ECONNREFUSED":
1. Make sure MongoDB is running: `net start MongoDB`
2. Or start it manually: `mongod`

### API Key Errors
- **Twelve Data**: Check if API key is correct in .env
- **CoinMarketCap**: Verify API key has sufficient credits
- **Azure OpenAI**: Ensure endpoint and key are valid

### Port Already in Use
If port 3000 is busy, change PORT in .env:
```
PORT=3001
```

## Viewing MongoDB Data

Connect to MongoDB to see stored data:
```powershell
# Using mongosh
mongosh

# Select database
use stockpulse

# View collections
show collections

# View alerts
db.alerts.find()

# View audits
db.audits.find()
```

## Success Indicators

✅ Server starts without errors
✅ Health check returns "ok"
✅ Stock quotes return price data
✅ Crypto quotes return market data
✅ AI analysis returns structured JSON
✅ Alerts are created and stored in MongoDB
✅ Alert scheduler runs every minute

Enjoy testing! 🚀
