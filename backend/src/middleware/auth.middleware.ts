import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/secrets';
import { AccessService } from '../services/AccessService';

/**
 * Extended Request interface with user info
 */
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

/**
 * JWT Payload Interface
 */
interface JWTPayload {
  userId: number;
  email: string;
  role: string;
}

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user info to request
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from Authorization header or cookies
    const authHeader = req.headers.authorization;
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7); // Remove 'Bearer ' prefix
    } else if (req.cookies && req.cookies.SentryTemp_token) {
      token = req.cookies.SentryTemp_token;
    }

    if (!token) {
      // Open mode: no login account exists yet, so this machine gets full access.
      if (AccessService.isLoopback(req) && !(await AccessService.isLocked())) {
        req.user = { ...AccessService.OPEN_USER };
        next();
        return;
      }
      res.status(401).json({
        success: false,
        error: 'Sign in required'
      });
      return;
    }

    // Verify token
    const JWT_SECRET = getJwtSecret();

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;

      // Attach user info to request
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };

      next();
    } catch (jwtError: any) {
      if (jwtError.name === 'TokenExpiredError') {
        res.status(401).json({
          success: false,
          error: 'Token expired'
        });
        return;
      }

      if (jwtError.name === 'JsonWebTokenError') {
        res.status(401).json({
          success: false,
          error: 'Invalid token'
        });
        return;
      }

      throw jwtError;
    }
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

/**
 * Authorization Middleware - Check user role
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
      return;
    }

    next();
  };
};

/**
 * Admin-only middleware (shorthand)
 */
export const adminOnly = authorize('admin');

/**
 * Optional authentication - doesn't fail if no token
 * Useful for endpoints that work with or without auth
 */
export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.cookies && req.cookies.SentryTemp_token) {
      token = req.cookies.SentryTemp_token;
    }

    if (!token) {
      next();
      return;
    }

    const JWT_SECRET = getJwtSecret();
    if (!JWT_SECRET) {
      console.error('CRITICAL: JWT_SECRET is missing.');
      next();
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };
    } catch {
      // Invalid token, but that's okay for optional auth
    }

    next();
  } catch (error) {
    console.error('Optional auth error:', error);
    next();
  }
};


