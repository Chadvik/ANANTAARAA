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
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    // --- FIX START: Allow images to be loaded by frontend (different port) ---
    crossOriginResourcePolicy: { policy: "cross-origin" }
    // --- FIX END ---
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/panorama')) {
      return next();
    }
    helmetMiddleware(req, res, next);
  });

  // Additional CSP removal middleware for panorama assets
  app.use('/panorama', (_req: Request, res: Response, next: NextFunction) => {
    const originalSetHeader = res.setHeader.bind(res);
    res.setHeader = function (name: string, value: string | number | string[]) {
      const lowerName = name.toLowerCase();
      if (
        lowerName === 'content-security-policy' ||
        lowerName === 'content-security-policy-report-only'
      ) {
        return res;
      }
      return originalSetHeader(name, value);
    };
    next();
  });

  app.use(xss());
  app.use(mongoSanitize());

  // CORS Configuration - Critical for Web and Mobile compatibility
  const corsOptions = {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) {
        return callback(null, true);
      }
      const allowedOrigins = config.cors.allowedOrigins;
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-Type', 'X-Platform'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  };
  app.use(cors(corsOptions));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(compression());

  // Static File Serving - Panorama + uploads
  const publicPath = path.join(process.cwd(), 'public');
  const panoramaPath = path.join(publicPath, 'panorama');

  if (config.nodeEnv !== 'production') {
    console.log(`📁 Panorama files path: ${panoramaPath}`);
    console.log(`📁 Panorama index.html exists: ${fs.existsSync(path.join(panoramaPath, 'index.html'))}`);
  }

  app.use(
    '/panorama',
    express.static(panoramaPath, {
      maxAge: '1y',
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        res.removeHeader('Content-Security-Policy');
        res.removeHeader('Content-Security-Policy-Report-Only');

        if (filePath.endsWith('.xml')) {
          res.setHeader('Content-Type', 'application/xml');
        } else if (filePath.endsWith('.js')) {
          res.setHeader('Content-Type', 'application/javascript');
        } else if (filePath.endsWith('.css')) {
          res.setHeader('Content-Type', 'text/css');
        }
      },
    })
  );

  app.get('/panorama/index.html', (_req: Request, res: Response) => {
    const indexPath = path.join(panoramaPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.removeHeader('Content-Security-Policy');
      res.removeHeader('Content-Security-Policy-Report-Only');
      res.sendFile(indexPath);
    } else {
      res.status(404).json({
        success: false,
        message: 'Panorama index.html not found',
        path: indexPath,
      });
    }
  });

  // Static uploads continue to be exposed for other features
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  if (config.nodeEnv !== 'test') {
    app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', limiter);

  app.use(deviceDetection);

  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Anantara API Documentation',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        tryItOutEnabled: true,
      },
    })
  );

  app.get('/api-docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  app.get('/panorama/test-headers', (_req: Request, res: Response) => {
    const headers: Record<string, string> = {};
    res.on('header', () => {
      headers['Content-Security-Policy'] =
        (res.getHeader('Content-Security-Policy') as string) || 'NOT SET';
    });
    res.json({
      message: 'Check response headers in browser DevTools',
      cspHeader: res.getHeader('Content-Security-Policy') || 'NOT SET',
      note: 'If CSP is NOT SET, then CSP removal is working',
    });
  });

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
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.nodeEnv,
      version: config.apiVersion,
    });
  });

  app.use(`${config.apiPrefix}/${config.apiVersion}`, apiRoutes);

  app.get('/', (_req: Request, res: Response) => {
    res.json({
      message: 'Anantara API Server',
      version: config.apiVersion,
      documentation: '/api-docs',
      apiBase: `${config.apiPrefix}/${config.apiVersion}`,
      health: '/health',
    });
  });

  app.use((req: Request, res: Response, _next: NextFunction) => {
    res.status(404).json({
      success: false,
      message: `Route ${req.originalUrl} not found`,
      availableVersions: [config.apiVersion],
    });
  });

  app.use(errorHandler);

  return app;
};

