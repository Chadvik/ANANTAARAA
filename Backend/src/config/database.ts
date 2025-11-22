import mongoose from 'mongoose';
import { config } from './index';

/**
 * MongoDB Database Connection
 * Handles connection to MongoDB Atlas
 */

export const connectDatabase = async (): Promise<void> => {
  try {
    // Validate connection string
    if (!config.database.url || config.database.url.includes('<db_password>')) {
      console.error('❌ DATABASE_URL is not set or contains placeholder <db_password>');
      console.error('Please set DATABASE_URL in your .env file with your actual password');
      process.exit(1);
    }

    // Log connection attempt (hide password)
    const maskedUrl = config.database.url.replace(/:[^:@]+@/, ':****@');
    console.log(`🔌 Connecting to MongoDB Atlas: ${maskedUrl}`);

    const options: mongoose.ConnectOptions = {
      // MongoDB Atlas connection options
      serverSelectionTimeoutMS: 10000, // Timeout after 10s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    };

    await mongoose.connect(config.database.url, options);

    console.log('✅ MongoDB Atlas connected successfully');

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
  }
};

