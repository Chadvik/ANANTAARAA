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
  firebase: {
    projectId?: string;
    privateKey?: string;
    clientEmail?: string;
    serviceAccountPath?: string;
  };
  astronomyApi: {
    appId?: string;
    appSecret?: string;
    baseUrl: string;
  };
  nasa: {
    apiKey?: string;
    baseUrl: string;
  };
  astronomyNotifications: {
    defaultLat: number;
    defaultLon: number;
    intervalMs: number;
  };
}

// Validate Twilio configuration
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  if (!process.env.TWILIO_MESSAGING_SERVICE_SID && !process.env.TWILIO_FROM_NUMBER) {
    console.warn('⚠️  WARNING: Twilio credentials found but neither TWILIO_MESSAGING_SERVICE_SID nor TWILIO_FROM_NUMBER is set');
  }
}

// Validate Firebase configuration
if (process.env.FIREBASE_PROJECT_ID) {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_PATH && !(process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL)) {
    console.warn('⚠️  WARNING: Firebase Project ID found but service account credentials are missing');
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
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH
  },
  astronomyApi: {
    appId: process.env.ASTRONOMY_API_APP_ID,
    appSecret: process.env.ASTRONOMY_API_APP_SECRET,
    baseUrl: process.env.ASTRONOMY_API_BASE_URL || 'https://api.astronomyapi.com/api/v2'
  },
  nasa: {
    apiKey: process.env.NASA_API_KEY,
    baseUrl: process.env.NASA_API_BASE_URL || 'https://api.nasa.gov'
  },
  astronomyNotifications: {
    defaultLat: parseFloat(process.env.ASTRONOMY_DEFAULT_LAT || '19.07'),
    defaultLon: parseFloat(process.env.ASTRONOMY_DEFAULT_LON || '72.87'),
    intervalMs: parseInt(process.env.ASTRONOMY_NOTIFICATION_INTERVAL_MS || `${5 * 60 * 1000}`, 10)
  }
};

// Validate critical configuration
if (config.nodeEnv === 'production' && config.jwt.secret === 'change-this-secret-in-production') {
  console.warn('⚠️  WARNING: Using default JWT secret in production!');
}

