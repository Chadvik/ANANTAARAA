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
import fs from 'fs';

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

  // Security Middleware - Conditionally apply Helmet (skip for panorama routes)
  // Panorama HTML files require inline scripts which CSP blocks
  const helmetMiddleware = helmet({
    contentSecurityPolicy: false, // Disable CSP
    crossOriginEmbedderPolicy: false,
  });
  
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Skip Helmet entirely for panorama routes
    if (req.path.startsWith('/panorama')) {
      return next();
    }
    // Apply Helmet for all other routes
    helmetMiddleware(req, res, next);
  });
  
  // Additional CSP removal middleware for panorama (belt and suspenders approach)
  app.use('/panorama', (req: Request, res: Response, next: NextFunction) => {
    // Intercept setHeader to prevent CSP from being set
    const originalSetHeader = res.setHeader.bind(res);
    res.setHeader = function(name: string, value: string | number | string[]) {
      const lowerName = name.toLowerCase();
      if (lowerName === 'content-security-policy' || 
          lowerName === 'content-security-policy-report-only') {
        // Don't set CSP headers
        return res;
      }
      return originalSetHeader(name, value);
    };
    next();
  });
  
  app.use(xss()); // Prevents XSS attacks
  app.use(mongoSanitize()); // Prevents NoSQL injection attacks

  // CORS Configuration - Critical for Web and Mobile compatibility
  const corsOptions = {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) {
        return callback(null, true);
      }

      // Check if origin is in allowed list
      const allowedOrigins = config.cors.allowedOrigins;
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true, // Allow cookies/auth headers
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-Type', 'X-Platform'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count']
  };
  app.use(cors(corsOptions));

  // Body Parser Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Compression Middleware
  app.use(compression());


  // Static File Serving - Serve panorama and other static assets
  // This allows the mobile app and web app to load panorama files from the server
  // Use process.cwd() to get the project root, works in both dev and production
  const publicPath = path.join(process.cwd(), 'public');
  const panoramaPath = path.join(publicPath, 'panorama');
  
  // Log the path for debugging (remove in production if needed)
  if (config.nodeEnv !== 'production') {
    console.log(`📁 Panorama files path: ${panoramaPath}`);
    console.log(`📁 Panorama index.html exists: ${fs.existsSync(path.join(panoramaPath, 'index.html'))}`);
  }
  
  // Serve panorama static files
  app.use('/panorama', express.static(panoramaPath, {
    maxAge: '1y', // Cache static assets for 1 year
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      // CRITICAL: Remove CSP headers for panorama files
      res.removeHeader('Content-Security-Policy');
      res.removeHeader('Content-Security-Policy-Report-Only');
      
      // Set appropriate MIME types
      if (filePath.endsWith('.xml')) {
        res.setHeader('Content-Type', 'application/xml');
      } else if (filePath.endsWith('.js')) {
        res.setHeader('Content-Type', 'application/javascript');
      } else if (filePath.endsWith('.css')) {
        res.setHeader('Content-Type', 'text/css');
      }
    }
  }));
  
  // Explicit route for panorama index.html (fallback if static doesn't work)
  app.get('/panorama/index.html', (req: Request, res: Response) => {
    const indexPath = path.join(panoramaPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      // Remove CSP headers before sending file
      res.removeHeader('Content-Security-Policy');
      res.removeHeader('Content-Security-Policy-Report-Only');
      res.sendFile(indexPath);
    } else {
      res.status(404).json({
        success: false,
        message: 'Panorama index.html not found',
        path: indexPath
      });
    }
  });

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
  
  // No rate limiting for static panorama files (they're large and need to load)
  // But you can add rate limiting here if needed for production

  // Device Detection Middleware - Detects if request is from Mobile or Web
  app.use(deviceDetection);

  // Swagger API Documentation
  // Available at: /api-docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Anantara API Documentation',
    swaggerOptions: {
      persistAuthorization: true, // Persist auth token in Swagger UI
      displayRequestDuration: true,
      filter: true,
      tryItOutEnabled: true
    }
  }));

  // Swagger JSON endpoint
  app.get('/api-docs.json', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // Test endpoint to check CSP headers for panorama
  app.get('/panorama/test-headers', (req: Request, res: Response) => {
    const headers: Record<string, string> = {};
    res.on('header', () => {
      headers['Content-Security-Policy'] = res.getHeader('Content-Security-Policy') as string || 'NOT SET';
    });
    res.json({
      message: 'Check response headers in browser DevTools',
      cspHeader: res.getHeader('Content-Security-Policy') || 'NOT SET',
      note: 'If CSP is NOT SET, then CSP removal is working'
    });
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

