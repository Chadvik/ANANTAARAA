import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

import { config } from './config';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';
import { deviceDetection } from './middlewares/deviceDetection';
import { apiRoutes } from './routes';

/**
 * Express Application Setup
 * This is the main app configuration file that sets up middleware
 * and routes for the unified API serving both Web and Mobile clients.
 */
export const createApp = (): Application => {
  const app = express();

  // CORS Configuration - MUST BE FIRST to handle preflight requests
  // Critical for Web and Mobile compatibility, especially for Swagger UI
  // In development, allow ALL origins to prevent any CORS issues
  const corsOptions = config.nodeEnv === 'development' 
    ? {
        origin: true, // Allow all origins in development
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-Type', 'X-Platform', 'Accept', 'Origin'],
        exposedHeaders: ['X-Total-Count', 'X-Page-Count', 'Content-Type', 'Content-Length', 'Content-Disposition'],
        preflightContinue: false,
        optionsSuccessStatus: 204
      }
    : {
        origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
          // Allow requests with no origin (mobile apps, Postman, curl, etc.)
          if (!origin) {
            return callback(null, true);
          }
          // Production: Check if origin is in allowed list
          const allowedOrigins = config.cors.allowedOrigins;
          if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            callback(new Error('Not allowed by CORS'));
          }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-Type', 'X-Platform', 'Accept', 'Origin'],
        exposedHeaders: ['X-Total-Count', 'X-Page-Count', 'Content-Type', 'Content-Length', 'Content-Disposition'],
        preflightContinue: false,
        optionsSuccessStatus: 204
      };
  app.use(cors(corsOptions));

  // Security Middleware (after CORS to not interfere)
  app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false // Disable CSP for Swagger UI compatibility
  })); // Sets various HTTP headers for security
  app.use(xss()); // Prevents XSS attacks
  app.use(mongoSanitize()); // Prevents NoSQL injection attacks

  // Body Parser Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Compression Middleware
  app.use(compression());

  // Logging Middleware
  if (config.nodeEnv !== 'test') {
    app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  // Rate Limiting - Protect API from abuse
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', limiter);

  // Device Detection Middleware - Detects if request is from Mobile or Web
  app.use(deviceDetection);

  // Static file serving for uploads
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Swagger API Documentation
  // Available at: /api-docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Anantara API Documentation',
    swaggerOptions: {
      persistAuthorization: true, // Persist auth token in Swagger UI
      displayRequestDuration: true,
      filter: true,
      tryItOutEnabled: true,
      requestInterceptor: (req: any) => {
        // Ensure CORS headers are included in Swagger UI requests
        if (req.url) {
          req.headers = req.headers || {};
          req.headers['Accept'] = req.headers['Accept'] || '*/*';
        }
        return req;
      },
      responseInterceptor: (response: any) => {
        // Handle binary responses properly
        if (response.headers && response.headers['content-type'] && 
            response.headers['content-type'].includes('application/octet-stream')) {
          // For binary files, create a download link
          return response;
        }
        return response;
      }
    }
  }));

  // Swagger JSON endpoint
  app.get('/api-docs.json', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // Health Check Endpoint (before API routes)
  /**
   * @swagger
   * /health:
   *   get:
   *     summary: Server health check
   *     description: Returns server status and health information
   *     tags: [Health]
   *     responses:
   *       200:
   *         description: Server is healthy
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: ok
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                 uptime:
   *                   type: number
   *                   example: 12345.67
   *                 environment:
   *                   type: string
   *                   example: development
   *                 version:
   *                   type: string
   *                   example: v1
   */
  app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.nodeEnv,
      version: config.apiVersion
    });
  });

  // API Routes with Versioning
  // Example: /api/v1/auth, /api/v1/users, etc.
  app.use(`${config.apiPrefix}/${config.apiVersion}`, apiRoutes);

  // Root endpoint
  app.get('/', (req: Request, res: Response) => {
    res.json({
      message: 'Anantara API Server',
      version: config.apiVersion,
      documentation: '/api-docs',
      apiBase: `${config.apiPrefix}/${config.apiVersion}`,
      health: '/health'
    });
  });

  // 404 Handler
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.status(404).json({
      success: false,
      message: `Route ${req.originalUrl} not found`,
      availableVersions: [config.apiVersion]
    });
  });

  // Global Error Handler (must be last)
  app.use(errorHandler);

  return app;
};

