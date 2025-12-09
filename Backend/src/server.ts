import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createApp } from './app';
import { config } from './config';
import { connectDatabase } from './config/database';
import { startAstronomyNotificationScheduler } from './services/astronomyNotification.service';

// Load environment variables
dotenv.config();

/**
 * Server Entry Point
 * Initializes and starts the Express server
 */
const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB Atlas
    await connectDatabase();

    const app = createApp();

    const PORT = config.port || 7000;

    const server = app.listen(PORT, () => {
      const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║         Anantara API Server - Started Successfully       ║
╠═══════════════════════════════════════════════════════════╣
║  Environment: ${config.nodeEnv.padEnd(47)}║
║  Port:        ${String(PORT).padEnd(47)}║
║  API Version: ${config.apiVersion.padEnd(47)}║
║  API Prefix:  ${config.apiPrefix}/${config.apiVersion.padEnd(40)}║
║  Database:    ${dbStatus.padEnd(47)}║
║                                                           ║
║  Health Check: http://localhost:${PORT}/health${' '.repeat(18)}║
║  API Base:     http://localhost:${PORT}${config.apiPrefix}/${config.apiVersion}${' '.repeat(15)}║
║  API Docs:     http://localhost:${PORT}/api-docs${' '.repeat(20)}║
╚═══════════════════════════════════════════════════════════╝
      `);

      // Start astronomy visibility notification scheduler (every 5 minutes by default)
      startAstronomyNotificationScheduler();
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err: Error) => {
      console.error('UNHANDLED REJECTION! Shutting down...');
      console.error(err.name, err.message);
      server.close(() => {
        process.exit(1);
      });
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

