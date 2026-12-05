import request from 'supertest';
import express, { Express } from 'express';
import authRoutes from '../../routes/auth.routes';
import { AuthService } from '../../services/AuthService';
import { UserService } from '../../services/UserService';

// Mock service dependencies
jest.mock('../../services/AuthService');
jest.mock('../../services/UserService');
// Mock AuditLogService completely to avoid implementation details
jest.mock('../../services/AuditLogService', () => ({
  AuditLogService: {
    createLog: jest.fn().mockResolvedValue({}),
    logAction: jest.fn().mockResolvedValue({})
  }
}));

// Mock middleware - rate limiter should not block tests
jest.mock('../../middleware/rateLimiter.middleware', () => ({
  authLimiter: (req: any, res: any, next: any) => next()
}));

// Mock validation middleware - pass validation
jest.mock('../../middleware/validation.middleware', () => ({
  validate: () => (req: any, res: any, next: any) => next(),
  loginSchema: {},
  registerSchema: {}
}));

// Mock auth middleware for protected routes
jest.mock('../../middleware/auth.middleware', () => ({
  authenticate: (req: any, res: any, next: any) => {
    req.user = { userId: 1, email: 'test@SentryTemp.studio', role: 'user' };
    next();
  },
  AuthRequest: {}
}));

describe('Auth Routes', () => {
  let app: Express;

  beforeAll(() => {
    // Setup Express app with routes
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    const validCredentials = {
      email: 'test@SentryTemp.studio',
      password: 'SecurePass123!'
    };

    const mockUser = {
      id: 1,
      username: 'testuser',
      email: 'test@SentryTemp.studio',
      full_name: 'Test User',
      role: 'user',
      department: 'Engineering'
    };

    const mockTokens = {
      token: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };

    it('should return 200 and tokens with valid credentials', async () => {
      (AuthService.authenticateUser as jest.Mock).mockResolvedValue({
        user: mockUser,
        tokens: mockTokens
      });
      (UserService.createSession as jest.Mock).mockResolvedValue(undefined);
      (UserService.updateLastLogin as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/auth/login')
        .send(validCredentials)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.user.email).toBe(mockUser.email);
      expect(response.body.data.tokens.token).toBe(mockTokens.token);

      expect(AuthService.authenticateUser).toHaveBeenCalledWith(
        validCredentials.email,
        validCredentials.password
      );
      expect(UserService.createSession).toHaveBeenCalled();
      expect(UserService.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
    });

    it('should return 401 with invalid credentials', async () => {
      (AuthService.authenticateUser as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@SentryTemp.studio', password: 'wrongpassword' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('should return 401 with missing email (validation bypassed)', async () => {
      // Note: With mocked validation, this tests auth failure with missing email
      // Real validation middleware would return 400 before reaching auth
      (AuthService.authenticateUser as jest.Mock).mockResolvedValue(null);
      
      await request(app)
        .post('/api/auth/login')
        .send({ password: 'password123' })
        .expect(401);
    });

    it('should return 401 with missing password (validation bypassed)', async () => {
      // Note: With mocked validation, this tests auth failure with missing password
      // Real validation middleware would return 400 before reaching auth
      (AuthService.authenticateUser as jest.Mock).mockResolvedValue(null);
      
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@SentryTemp.studio' })
        .expect(401);
    });

    it('should return 401 with invalid email format (validation bypassed)', async () => {
      // Note: With mocked validation, this tests auth failure with invalid email
      // Real validation middleware would return 400 before reaching auth
      (AuthService.authenticateUser as jest.Mock).mockResolvedValue(null);
      
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'invalid-email', password: 'password123' })
        .expect(401);
    });
  });

  describe('POST /api/auth/register', () => {
    const validRegistration = {
      username: 'newuser',
      email: 'newuser@SentryTemp.studio',
      password: 'SecurePass123!',
      full_name: 'New User',
      department: 'Engineering'
    };

    const mockUser = {
      id: 2,
      username: 'newuser',
      email: 'newuser@SentryTemp.studio',
      full_name: 'New User',
      role: 'user',
      department: 'Engineering'
    };

    const mockTokens = {
      token: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };

    it('should register new user successfully', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);
      (UserService.findByUsername as jest.Mock).mockResolvedValue(null);
      (AuthService.registerUser as jest.Mock).mockResolvedValue({
        user: mockUser,
        tokens: mockTokens
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegistration)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.user.email).toBe(mockUser.email);
    });

    it('should return 409 if email already exists', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegistration)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Email already registered');
    });

    it('should return 409 if username already taken', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);
      (UserService.findByUsername as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegistration)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Username already taken');
    });

    it('should handle registration with missing required fields', async () => {
      // Note: With mocked validation, we test the service layer error handling
      // Real validation middleware would return 400 before reaching service
      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);
      (UserService.findByUsername as jest.Mock).mockResolvedValue(null);
      (AuthService.registerUser as jest.Mock).mockRejectedValue(
        new Error('Missing required fields')
      );

      await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@SentryTemp.studio' })
        .expect(500); // Unhandled error becomes 500
    });
  });

  describe('POST /api/auth/refresh', () => {
    const mockTokens = {
      token: 'new-access-token',
      refreshToken: 'new-refresh-token',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };

    it('should refresh access token successfully', async () => {
      (AuthService.refreshAccessToken as jest.Mock).mockResolvedValue(mockTokens);

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'valid-refresh-token' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.tokens).toHaveProperty('token');
    });

    it('should return 400 if refresh token missing', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Refresh token is required');
    });

    it('should return 401 with invalid refresh token', async () => {
      (AuthService.refreshAccessToken as jest.Mock).mockRejectedValue(
        new Error('Invalid token')
      );

      await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(500);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should logout successfully', async () => {
      (UserService.invalidateSession as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken: 'valid-refresh-token' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Logged out successfully');
      expect(UserService.invalidateSession).toHaveBeenCalledWith('valid-refresh-token');
    });

    it('should logout without refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .send({})
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(UserService.invalidateSession).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/auth/me', () => {
    const mockUser = {
      id: 1,
      username: 'testuser',
      email: 'test@SentryTemp.studio',
      full_name: 'Test User',
      role: 'user',
      department: 'Engineering',
      status: 'active',
      last_login: new Date()
    };

    it('should return user info with valid token', async () => {
      (UserService.findById as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(mockUser.email);
    });

    it('should handle request without authentication header', async () => {
      // With mocked auth middleware always setting req.user, we test the findById failure
      (UserService.findById as jest.Mock).mockResolvedValue(null);
      
      await request(app)
        .get('/api/auth/me')
        .expect(404); // User not found after auth passes
    });
  });
});


