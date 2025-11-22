import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuration Module
 * Centralizes all environment variables and configuration settings
 * This ensures type safety and easy access to config throughout the app
 */

interface Config {
  nodeEnv: string;
  port: number;
  apiVersion: string;
  apiPrefix: string;
  cors: {
    allowedOrigins: string[];
  };
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  database: {
    url: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  logLevel: string;
  twilio: {
    accountSid: string;
    authToken: string;
    messagingServiceSid?: string;
    fromNumber?: string;
  };
}

// Validate Twilio configuration
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  if (!process.env.TWILIO_MESSAGING_SERVICE_SID && !process.env.TWILIO_FROM_NUMBER) {
    console.warn('⚠️  WARNING: Twilio credentials found but neither TWILIO_MESSAGING_SERVICE_SID nor TWILIO_FROM_NUMBER is set');
  }
}

export const config: Config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '7000', 10),
  apiVersion: process.env.API_VERSION || 'v1',
  apiPrefix: process.env.API_PREFIX || '/api',
  cors: {
    allowedOrigins: process.env.CORS_ORIGIN_MOBILE === '*'
      ? ['*']
      : [
          process.env.CORS_ORIGIN_WEB || 'http://localhost:3001',
          process.env.CORS_ORIGIN_MOBILE || '*'
        ].filter(Boolean)
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    expiresIn: process.env.JWT_EXPIRE || '7d',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
  },
  database: {
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/anantara'
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10)
  },
  logLevel: process.env.LOG_LEVEL || 'info',
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authToken: process.env.TWILIO_AUTH_TOKEN || '',
    messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
    // Clean FROM_NUMBER to remove any invisible characters
    fromNumber: process.env.TWILIO_FROM_NUMBER?.replace(/[\u200B-\u200D\uFEFF]/g, '').trim()
  }
};

// Validate critical configuration
if (config.nodeEnv === 'production' && config.jwt.secret === 'change-this-secret-in-production') {
  console.warn('⚠️  WARNING: Using default JWT secret in production!');
}

