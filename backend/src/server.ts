import { createServer } from 'http';
import app from './app.js';
import config from './config/index.js';
import { testConnection } from './db/index.js';
import socketService from './services/socketService.js';

const startServer = async () => {
  try {
    // Test database connection
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error('Failed to connect to database');
    }

    // Create HTTP server from Express app
    const httpServer = createServer(app);

    // Initialize Socket.IO
    socketService.initialize(httpServer);

    // Start the server
    httpServer.listen(config.port, () => {
      console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║   🚀 ${config.appName} v${config.appVersion}                    ║
║                                                        ║
║   Environment: ${config.nodeEnv.padEnd(39)}║
║   Port: ${config.port.toString().padEnd(46)}║
║   API: http://localhost:${config.port}${config.apiPrefix.padEnd(24)}║
║   WebSocket: ✅ Enabled                                ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

startServer();
