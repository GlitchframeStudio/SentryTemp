import helmet from 'helmet';
import { Request, Response, NextFunction } from 'express';

/**
 * Configure Helmet security headers
 */
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: { policy: 'same-origin' },
  crossOriginResourcePolicy: { policy: 'same-origin' },
  referrerPolicy: { policy: 'no-referrer' },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  noSniff: true,
  dnsPrefetchControl: { allow: false },
  ieNoOpen: true,
  frameguard: { action: 'deny' },
  permittedCrossDomainPolicies: { permittedPolicies: 'none' },
  hidePoweredBy: true,
  xssFilter: true,
});

export const customSecurityHeaders = (
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.removeHeader('X-Powered-By');
  res.setHeader('Server', 'SentryTemp-Enterprise');
  next();
};

export const helmetConfigDev = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:', 'http:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      fontSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: { policy: 'unsafe-none' },
  hsts: false,
});

export const securityAudit = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const suspiciousPatterns: RegExp[] = [
    /\.\.\//,
    /<script/i,
    /union.*select/i,
    /javascript:/i,
    /on\w+\s*=/i,
  ];

  const fullUrl = req.originalUrl || req.url;

  // Sanitize body before checking or logging
  const sanitizedBody = { ...req.body };
  if (sanitizedBody.password) sanitizedBody.password = '[REDACTED]';
  if (sanitizedBody.token) sanitizedBody.token = '[REDACTED]';
  if (sanitizedBody.refreshToken) sanitizedBody.refreshToken = '[REDACTED]';

  const bodyString = JSON.stringify(sanitizedBody);

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(fullUrl) || pattern.test(bodyString)) {
      console.warn('Security Warning:', {
        timestamp: new Date().toISOString(),
        ip: req.ip,
        method: req.method,
        url: req.originalUrl,
        payload: bodyString
      });
      break;
    }
  }

  next();
};

export const getHelmetConfig = () => {
  const env = process.env['NODE_ENV'] || 'development';
  return env === 'production' ? helmetConfig : helmetConfigDev;
};


