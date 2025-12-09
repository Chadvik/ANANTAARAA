import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { CustomError } from './errorHandler';

/**
 * Extend Express Request to include user info
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role?: string; // role support (web + mobile)
        [key: string]: any;
      };
    }
  }
}

export interface JWTPayload {
  id: string;
  email: string;
  role?: string;
  [key: string]: any;
}

/**
 * AUTHENTICATE — Validates JWT from Authorization header
 * Expected Header: Authorization: Bearer <token>
 */
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new CustomError(
        'No token provided. Authorization header must be: Bearer <token>',
        401
      );
    }

    const token = authHeader.substring(7);

    if (!token) {
      throw new CustomError('Token is missing', 401);
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload;

    // Attach decoded user
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      ...decoded
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new CustomError('Token expired', 401));
    } else if (error instanceof jwt.JsonWebTokenError) {
      next(new CustomError('Invalid token', 401));
    } else {
      next(error);
    }
  }
};

/**
 * BACKWARD COMPATIBILITY — 'protect'
 */
export const protect = authenticate;

/**
 * AUTHORIZE — Role-based route protection
 * Usage: authorize("Admin", "Staff")
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new CustomError('Not authorized to access this route', 401));
    }

    if (!req.user.role || !roles.includes(req.user.role)) {
      return next(
        new CustomError(
          `User role '${req.user.role || 'Unknown'}' is not authorized to access this route`,
          403
        )
      );
    }

    next();
  };
};

/**
 * OPTIONAL AUTHENTICATION — Does NOT throw error if token missing/invalid
 * Useful for endpoints like GET /products where login is optional.
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload;

      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        ...decoded
      };
    }

    next();
  } catch {
    // Ignore invalid tokens entirely
    next();
  }
};

/**
 * Generate Access Token
 */
export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });
};

/**
 * Generate Refresh Token
 */
export const generateRefreshToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiresIn
  });
};
