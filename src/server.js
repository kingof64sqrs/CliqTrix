require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/database');
const { startAlertScheduler } = require('./scheduler/alertScheduler');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'StockPulse API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      webhook: '/api/cliq/webhook',
      commands: {
        stock: 'POST /api/commands/stock',
        crypto: 'POST /api/commands/crypto',
        analyze: 'POST /api/commands/analyze'
      },
      alerts: {
        create: 'POST /api/alerts',
        list: 'GET /api/alerts',
        get: 'GET /api/alerts/:id',
        delete: 'DELETE /api/alerts/:id',
        update: 'PUT /api/alerts/:id'
      },
      audits: {
        get: 'GET /api/audits/:requestId',
        listByUser: 'GET /api/audits/user/:userId'
      }
    }
  });
});

// API Routes
app.use('/api/cliq', require('./routes/webhook'));
app.use('/api/commands', require('./routes/commands'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/audits', require('./routes/audits'));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
    success: false
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    success: false,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log('✅ Database connected');

    // Start alert scheduler
    startAlertScheduler();
    console.log('✅ Alert scheduler started');

    // Start Express server
    app.listen(PORT, () => {
      console.log(`\n🚀 StockPulse API Server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
      console.log(`📡 Webhook endpoint: http://localhost:${PORT}/api/cliq/webhook\n`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

module.exports = app;
