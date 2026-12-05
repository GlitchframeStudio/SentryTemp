/**
 * Integration Test: Complete Authentication Flow
 * Tests: Register â†’ Login â†’ Token Validation â†’ Protected Resource Access
 */

import request from 'supertest';
import express, { Express } from 'express';
import authRoutes from '../../routes/auth.routes';
import adminRoutes from '../../routes/admin.routes';

describe('Authentication Flow Integration Tests', () => {
  let app: Express;
  let authToken: string;
  let userId: number;

  // Shared credentials for the primary test user
  const suffix = Math.floor(Math.random() * 100000);
  const primaryUser = {
    username: `user${suffix}`,
    email: `user${suffix}@test.com`,
    password: 'SecurePass123!',
    fullName: 'Integration Test User',
    role: 'user'
  };

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    app.use('/api/admin', adminRoutes);
  });

  describe('Complete User Journey', () => {
    it('should complete full authentication workflow', async () => {
      // Step 1: Register new user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(primaryUser)
        .expect('Content-Type', /json/);

      // Should return 201 or 200 depending on implementation
      expect([200, 201]).toContain(registerResponse.status);
      expect(registerResponse.body.data.tokens).toHaveProperty('token');

      // Step 2: Login with registered credentials
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: primaryUser.email,
          password: primaryUser.password
        })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(loginResponse.body.data.tokens).toHaveProperty('token');
      expect(loginResponse.body.data).toHaveProperty('user');
      expect(loginResponse.body.data.user.email).toBe(primaryUser.email);

      authToken = loginResponse.body.data.tokens.token;
      userId = loginResponse.body.data.user.id;

      // Step 3: Verify token works for protected routes
      const protectedResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect('Content-Type', /json/);

      expect(protectedResponse.body.data).toHaveProperty('id');
      expect(protectedResponse.body.data.id).toBe(userId);

      // Step 4: Attempt access without token (should fail)
      await request(app)
        .get('/api/auth/me')
        .expect(401);

      // Step 5: Attempt access with invalid token (should fail)
      await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token-123')
        .expect(401);
    });

    it('should prevent duplicate registration', async () => {
      const dupSuffix = Math.floor(Math.random() * 100000);
      const userData = {
        username: `dup${dupSuffix}`,
        email: `dup${dupSuffix}@test.com`,
        password: 'SecurePass123!',
        role: 'user'
      };

      // First registration should succeed
      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201); // Assuming 201 for creation

      // Second registration should fail
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect([400, 409]).toContain(response.status);
    });

    it('should reject invalid credentials', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'WrongPassword123!'
        })
        .expect(401);
    });

    it('should validate password strength on registration', async () => {
      const weakPasswords = [
        'short',           // Too short
        'nouppercase1!',   // No uppercase
        'NOLOWERCASE1!',   // No lowercase
        'NoNumbers!',      // No numbers
        'NoSpecial123'     // No special chars
      ];

      for (const password of weakPasswords) {
        const response = await request(app)
          .post('/api/auth/register')
          .send({
            username: `weak${Math.floor(Math.random() * 10000)}`,
            email: `weak${Math.floor(Math.random() * 10000)}@example.com`,
            password,
            role: 'user'
          });

        expect(response.status).toBe(400);
      }
    });
  });

  describe('Token Expiration and Refresh', () => {
    it('should handle token expiration gracefully', async () => {
      // This would require mocking time or using expired tokens
      // Placeholder for token expiration testing
      const expiredToken = 'expired.jwt.token';

      await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });

  describe('Role-Based Access Control', () => {
    it('should enforce role-based access to admin routes', async () => {
      // Login as regular user (primaryUser created in first test)
      const userLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: primaryUser.email,
          password: primaryUser.password
        })
        .expect(200);

      const userToken = userLogin.body.data.tokens.token;

      // Attempt to access admin route (should fail)
      await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403); // Forbidden
    });
  });
});

