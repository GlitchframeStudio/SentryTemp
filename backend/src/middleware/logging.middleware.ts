import { Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
// Type augmentation is applied globally via express.d.ts in types folder

/**
 * Custom token for Morgan to log response time in milliseconds
 */
morgan.token('response-time-ms', (req: Request, res: Response) => {
  const responseTime = res.getHeader('X-Response-Time');
  return responseTime ? `${responseTime}ms` : '-';
});

/**
 * Custom token for user ID (if authenticated)
 */
morgan.token('user-id', (req: Request) => {
  return req.user?.userId?.toString() || 'anonymous';
});

/**
 * Custom token for user role (if authenticated)
 */
morgan.token('user-role', (req: Request) => {
  return req.user?.role || 'none';
});

/**
 * Production logging format
 * Logs: timestamp, method, url, status, response-time, ip, user-agent
 */
export const productionLogger = morgan(
  ':date[iso] :method :url :status :res[content-length] - :response-time ms - :remote-addr - :user-agent',
  {
    skip: (req: Request) => {
      // Skip logging for health check endpoint to reduce noise
      return req.url === '/health';
    },
  }
);

/**
 * Development logging format
 * More detailed and colorful for development
 */
export const developmentLogger = morgan('dev', {
  skip: (req: Request) => {
    return req.url === '/health';
  },
});

/**
 * Combined logging format
 * Apache combined log format with additional fields
 */
export const combinedLogger = morgan(
  ':remote-addr - :user-id [:date[clf]] \":method :url HTTP/:http-version\" :status :res[content-length] \":referrer\" \":user-agent\" - :response-time ms',
  {
    skip: (req: Request) => {
      return req.url === '/health';
    },
  }
);

/**
 * Custom request logger middleware
 * Logs detailed request information for debugging
 */
export const requestLogger = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  
  // Log request details
  console.log('ðŸ“¨ Incoming Request:', {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.userId || 'anonymous',
    role: req.user?.role || 'none',
  });
  
  // Add response time tracking
  _res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log('âœ… Request Completed:', {
      method: req.method,
      url: req.originalUrl,
      status: _res.statusCode,
      duration: `${duration}ms`,
    });
  });
  
  next();
};

/**
 * Error logger middleware
 * Logs errors with detailed context
 */
export const errorLogger = (
  err: Error,
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  console.error('âŒ Error:', {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: req.user?.userId || 'anonymous',
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack,
    },
  });
  
  next(err);
};

/**
 * Security event logger
 * Logs security-related events for audit purposes
 */
export const securityLogger = (
  event: string,
  details: Record<string, any>,
  req?: Request
): void => {
  console.warn('ðŸ”’ Security Event:', {
    timestamp: new Date().toISOString(),
    event,
    details,
    request: req ? {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.userId || 'anonymous',
    } : undefined,
  });
};

/**
 * Authentication logger
 * Logs authentication attempts and results
 */
export const authLogger = (
  action: 'login' | 'logout' | 'register' | 'token-refresh' | 'failed-login',
  req: Request,
  details?: Record<string, any>
): void => {
  const logLevel = action === 'failed-login' ? 'âš ï¸' : 'ðŸ”';
  
  console.log(`${logLevel} Auth Event:`, {
    timestamp: new Date().toISOString(),
    action,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.userId || details?.userId || 'anonymous',
    email: details?.email || 'unknown',
    ...details,
  });
};

/**
 * Get logger based on environment
 */
export const getLogger = () => {
  const env = process.env['NODE_ENV'] || 'development';
  
  switch (env) {
    case 'production':
      return productionLogger;
    case 'development':
      return developmentLogger;
    default:
      return developmentLogger;
  }
};

/**
 * Response time middleware
 * Adds X-Response-Time header to responses
 */
export const responseTime = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  
  const originalSend = res.send;
  res.send = function(data: any) {
    const duration = Date.now() - startTime;
    res.setHeader('X-Response-Time', `${duration}ms`);
    return originalSend.call(this, data);
  };
  
  next();
};

