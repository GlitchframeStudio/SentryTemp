import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';

// Import database configuration
import { testConnection } from './config/database';

// Import security middleware
import { getHelmetConfig, customSecurityHeaders, securityAudit } from './middleware/security.middleware';
import { apiLimiter, authLimiter, registrationLimiter } from './middleware/rateLimiter.middleware';
import { corsMiddleware, corsErrorHandler, corsLogger } from './middleware/cors.middleware';
import { getLogger, responseTime, errorLogger } from './middleware/logging.middleware';

// Import services
import { socketService } from './services/SocketService';
import { osiService } from './modules/osi/OSIService';

// Import routes
import monitoringRoutes from './routes/monitoring.routes';
import securityRoutes from './routes/security.routes';
import authRoutes from './routes/auth.routes';
import assetRoutes from './routes/asset.routes';
import adminRoutes from './routes/admin.routes';
import customerRoutes from './routes/customer.routes';
import settingsRoutes from './routes/settings.routes';
import { authenticate } from './middleware/auth.middleware';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
// Enable compression
app.use(compression());
// Enable trust proxy for rate limiting behind valid proxies
app.set('trust proxy', 1);
const server = createServer(app);

// Initialized Express app

// ========================================
// SECURITY MIDDLEWARE (Applied First)
// ========================================

// 1. Response time tracking (must be early to measure total time)
app.use(responseTime);

// 2. Helmet security headers (protects against common vulnerabilities)
app.use(getHelmetConfig());

// 3. Custom security headers
app.use(customSecurityHeaders);

// 4. CORS configuration (controls which origins can access the API)
app.use(corsLogger);
app.use(corsMiddleware);

// 5. Request logging (development/production logging)
app.use(getLogger());

// 6. Security audit (monitors for suspicious patterns)
app.use(securityAudit);

// ========================================
// BODY PARSING MIDDLEWARE
// ========================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(require('cookie-parser')());

// ========================================
// API ROUTES WITH RATE LIMITING
// ========================================

// Authentication routes (with strict rate limiting)
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', registrationLimiter);
app.use('/api/auth', authRoutes);

// General API routes (with standard rate limiting)
app.use('/api', apiLimiter);
app.use('/api/monitoring', authenticate, monitoringRoutes);
app.use('/api/security', authenticate, securityRoutes);
app.use('/api/assets', authenticate, assetRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/customers', authenticate, customerRoutes);
app.use('/api/settings', settingsRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: 'connected' // Will be updated after DB test
  });
});

// API Documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'SentryTemp API Documentation'
}));

// Swagger JSON endpoint
app.get('/api/docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Initial API Info endpoint
import { apiInfo } from './config/apiDocs';

app.get('/api', (_req, res) => {
  res.json(apiInfo);
});

// Initialize Socket Service
socketService.initialize(server);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
const PORT = Number(process.env['PORT']) || 5003;
// Listen on this machine only by default. Set HOST=0.0.0.0 to serve other devices
// (Docker does this and publishes the port on 127.0.0.1 only).
const HOST = process.env['HOST'] || '127.0.0.1';

async function startServer() {
  try {
    // Test database connection
    console.log('🔍 Testing database connection...');
    const dbConnected = await testConnection();

    if (!dbConnected) {
      console.log('⚠️  Warning: Database connection failed. Some features may not work properly.');
      console.log('💡 To set up the database, run: npm run setup:db');
    }

    // Start HTTP server
    server.listen(PORT, HOST, () => {
      console.log('🚀 SentryTemp Enterprise API Server Started');
      console.log('=====================================');
      console.log(`📍 Server URL: http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
      console.log(`📊 Dashboard: http://localhost:3000`);
      console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
      console.log(`✅ Health Check: http://localhost:${PORT}/health`);
      console.log(`📖 API Documentation: http://localhost:${PORT}/api`);
      console.log('=====================================');

      if (dbConnected) {
        console.log('✅ Database: Connected');
      } else {
        console.log('⚠️  Database: Not Connected');
      }

      console.log(`🌍 Environment: ${process.env['NODE_ENV'] || 'development'}`);
      console.log('🔒 Security: Helmet + Rate Limiting Enabled');
      console.log('Server is ready to accept connections');

      // Start SentryTemp OSI Sensors
      osiService.start();
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// ========================================
// ERROR HANDLING MIDDLEWARE (Applied Last)
// ========================================

// CORS error handler
app.use(corsErrorHandler);

// General error logger
app.use(errorLogger);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`,
    path: req.path
  });
});

// Global error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('💥 Unhandled Error:', err);

  res.status(err.status || 500).json({
    error: err.name || 'Internal Server Error',
    message: process.env['NODE_ENV'] === 'production'
      ? 'An error occurred processing your request'
      : err.message,
    ...(process.env['NODE_ENV'] !== 'production' && { stack: err.stack })
  });
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// Start the server
startServer();

export default app;
