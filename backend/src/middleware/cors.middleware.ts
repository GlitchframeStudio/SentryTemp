import cors from 'cors';
import { CorsOptions } from 'cors';

/**
 * CORS Configuration for SentryTemp Enterprise
 * Properly configured Cross-Origin Resource Sharing
 */

// Get allowed origins from environment variable
const getAllowedOrigins = (): string[] => {
  const originsEnv = process.env['CORS_ORIGINS'] || '';
  const origins = originsEnv.split(',').map(origin => origin.trim()).filter(Boolean);

  // Default allowed origins for development
  const defaultOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
  ];

  return origins.length > 0 ? origins : defaultOrigins;
};

/**
 * Production CORS configuration
 * Strict security settings for production environment
 */
export const productionCorsOptions: CorsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = getAllowedOrigins();

    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn('🚨 CORS blocked request from:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies and authorization headers
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-API-Key',
    'X-SentryTemp-Mode',
  ],
  exposedHeaders: [
    'X-Total-Count',
    'X-Page-Count',
    'X-Response-Time',
  ],
  maxAge: 86400, // 24 hours - how long the results of a preflight request can be cached
};

/**
 * Development CORS configuration
 * More lenient for local development
 */
export const developmentCorsOptions: CorsOptions = {
  origin: true, // Allow all origins in development
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-API-Key',
    'X-SentryTemp-Mode',
  ], // Must be explicit when credentials: true
  exposedHeaders: [
    'X-Total-Count',
    'X-Page-Count',
    'X-Response-Time',
  ],
  maxAge: 86400,
};

/**
 * Get CORS configuration based on environment
 */
export const getCorsConfig = (): CorsOptions => {
  const env = process.env['NODE_ENV'] || 'development';

  if (env === 'production') {
    return productionCorsOptions;
  }

  return developmentCorsOptions;
};

/**
 * CORS middleware with environment-based configuration
 */
export const corsMiddleware = cors(getCorsConfig());

/**
 * Custom CORS error handler
 */
export const corsErrorHandler = (err: Error, req: any, res: any, next: any) => {
  if (err.message === 'Not allowed by CORS') {
    console.error('🚨 CORS Error:', {
      origin: req.get('origin'),
      method: req.method,
      path: req.path,
      timestamp: new Date().toISOString(),
    });

    res.status(403).json({
      error: 'CORS Error',
      message: 'Origin not allowed by CORS policy',
    });
    return;
  }

  next(err);
};

/**
 * Log CORS requests for debugging
 */
export const corsLogger = (req: any, res: any, next: any) => {
  const origin = req.get('origin');

  if (origin && req.method === 'OPTIONS') {
    console.log('🔄 CORS Preflight:', {
      origin,
      method: req.get('access-control-request-method'),
      headers: req.get('access-control-request-headers'),
    });
  }

  next();
};


