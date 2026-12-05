import request from 'supertest';
import express, { Express } from 'express';
import adminRoutes from '../../routes/admin.routes';
import { AdminService } from '../../services/AdminService';

// Mock service dependencies
jest.mock('../../services/AdminService');

// Mock auth middleware - admin user
jest.mock('../../middleware/auth.middleware', () => ({
  authenticate: (req: any, res: any, next: any) => {
    req.user = { userId: 1, email: 'admin@SentryTemp.studio', role: 'admin' };
    next();
  },
  adminOnly: (req: any, res: any, next: any) => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      res.status(403).json({ error: 'Admin access required' });
    }
  },
  AuthRequest: {}
}));

describe('Admin Routes', () => {
  let app: Express;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/api/admin', adminRoutes);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/admin/users', () => {
    const mockUsers = {
      users: [
        { id: 1, username: 'admin', email: 'admin@test.com', role: 'admin' },
        { id: 2, username: 'user1', email: 'user1@test.com', role: 'user' }
      ],
      total: 2
    };

    it('should return all users', async () => {
      (AdminService.getAllUsers as jest.Mock).mockResolvedValue(mockUsers);

      const response = await request(app)
        .get('/api/admin/users')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockUsers.users);
      expect(response.body.total).toBe(2);
    });

    it('should return users with filters', async () => {
      (AdminService.getAllUsers as jest.Mock).mockResolvedValue({
        users: [mockUsers.users[0]],
        total: 1
      });

      const response = await request(app)
        .get('/api/admin/users?role=admin&status=active')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(AdminService.getAllUsers).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'admin', status: 'active' })
      );
    });

    it('should handle errors', async () => {
      (AdminService.getAllUsers as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/api/admin/users')
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/admin/users/:id', () => {
    const mockUser = {
      id: 1,
      username: 'testuser',
      email: 'test@example.com',
      role: 'user'
    };

    it('should return user by id', async () => {
      (AdminService.getUserById as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/admin/users/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockUser);
    });

    it('should return 404 when user not found', async () => {
      (AdminService.getUserById as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/admin/users/999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('User not found');
    });
  });

  describe('POST /api/admin/users', () => {
    const newUserData = {
      username: 'newuser',
      email: 'newuser@test.com',
      password: 'SecurePass123!',
      full_name: 'New User',
      role: 'user'
    };

    it('should create new user', async () => {
      const createdUser = { id: 3, ...newUserData };
      (AdminService.createUser as jest.Mock).mockResolvedValue(createdUser);

      const response = await request(app)
        .post('/api/admin/users')
        .send(newUserData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(createdUser);
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/admin/users')
        .send({ email: 'test@test.com' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 409 for duplicate email', async () => {
      (AdminService.createUser as jest.Mock).mockRejectedValue(
        new Error('Email already exists')
      );

      const response = await request(app)
        .post('/api/admin/users')
        .send(newUserData)
        .expect(409);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/admin/users/:id', () => {
    it('should update user', async () => {
      const updatedUser = { id: 1, username: 'updated', role: 'admin' };
      (AdminService.updateUser as jest.Mock).mockResolvedValue(updatedUser);

      const response = await request(app)
        .put('/api/admin/users/1')
        .send({ role: 'admin' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(updatedUser);
    });

    it('should return 404 when user not found', async () => {
      (AdminService.updateUser as jest.Mock).mockRejectedValue(
        new Error('User not found')
      );

      const response = await request(app)
        .put('/api/admin/users/999')
        .send({ role: 'admin' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/admin/users/:id', () => {
    it('should delete user', async () => {
      (AdminService.deleteUser as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/admin/users/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User deleted successfully');
    });

    it('should return 404 when user not found', async () => {
      (AdminService.deleteUser as jest.Mock).mockRejectedValue(
        new Error('User not found')
      );

      const response = await request(app)
        .delete('/api/admin/users/999')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/admin/users/:id/password', () => {
    it('should change user password', async () => {
      (AdminService.changePassword as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/admin/users/1/password')
        .send({ newPassword: 'NewSecurePass123!' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Password changed successfully');
    });

    it('should return 400 for missing password', async () => {
      const response = await request(app)
        .post('/api/admin/users/1/password')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/admin/users/:id/lock', () => {
    it('should lock user account', async () => {
      const lockedUser = { id: 1, status: 'locked' };
      (AdminService.toggleUserLock as jest.Mock).mockResolvedValue(lockedUser);

      const response = await request(app)
        .post('/api/admin/users/1/lock')
        .send({ lock: true })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User locked successfully');
    });

    it('should unlock user account', async () => {
      const unlockedUser = { id: 1, status: 'active' };
      (AdminService.toggleUserLock as jest.Mock).mockResolvedValue(unlockedUser);

      const response = await request(app)
        .post('/api/admin/users/1/lock')
        .send({ lock: false })
        .expect(200);

      expect(response.body.message).toBe('User unlocked successfully');
    });
  });

  describe('GET /api/admin/stats', () => {
    it('should return system statistics', async () => {
      const mockStats = {
        totalUsers: 100,
        activeUsers: 85,
        totalAssets: 500,
        totalThreats: 25
      };
      (AdminService.getSystemStats as jest.Mock).mockResolvedValue(mockStats);

      const response = await request(app)
        .get('/api/admin/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockStats);
    });
  });

  describe('GET /api/admin/health', () => {
    it('should return system health', async () => {
      const mockHealth = {
        database: 'healthy',
        api: 'healthy',
        memory: 'healthy'
      };
      (AdminService.getSystemHealth as jest.Mock).mockResolvedValue(mockHealth);

      const response = await request(app)
        .get('/api/admin/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockHealth);
    });
  });

  describe('GET /api/admin/activity', () => {
    it('should return recent activity', async () => {
      const mockActivity = [
        { id: 1, action: 'login', user_id: 1, timestamp: '2024-01-01' }
      ];
      (AdminService.getRecentActivity as jest.Mock).mockResolvedValue(mockActivity);

      const response = await request(app)
        .get('/api/admin/activity')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockActivity);
    });

    it('should accept limit parameter', async () => {
      (AdminService.getRecentActivity as jest.Mock).mockResolvedValue([]);

      await request(app)
        .get('/api/admin/activity?limit=100')
        .expect(200);

      expect(AdminService.getRecentActivity).toHaveBeenCalledWith(100);
    });
  });

  describe('GET /api/admin/failed-logins', () => {
    it('should return failed login attempts', async () => {
      const mockFailedLogins = [
        { id: 1, email: 'test@test.com', timestamp: '2024-01-01', ip: '1.2.3.4' }
      ];
      (AdminService.getFailedLogins as jest.Mock).mockResolvedValue(mockFailedLogins);

      const response = await request(app)
        .get('/api/admin/failed-logins')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockFailedLogins);
    });
  });

  describe('GET /api/admin/tables', () => {
    it('should return table statistics', async () => {
      const mockTables = [
        { table_name: 'users', row_count: 100 },
        { table_name: 'assets', row_count: 500 }
      ];
      (AdminService.getTableStats as jest.Mock).mockResolvedValue(mockTables);

      const response = await request(app)
        .get('/api/admin/tables')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockTables);
    });
  });

  describe('GET /api/admin/report', () => {
    it('should generate system report', async () => {
      const mockReport = {
        users: { total: 100, active: 85 },
        assets: { total: 500, active: 480 },
        threats: { total: 25, active: 5 }
      };
      (AdminService.generateSystemReport as jest.Mock).mockResolvedValue(mockReport);

      const response = await request(app)
        .get('/api/admin/report')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockReport);
    });
  });

  describe('POST /api/admin/cleanup/sessions', () => {
    it('should cleanup expired sessions', async () => {
      (AdminService.cleanupExpiredSessions as jest.Mock).mockResolvedValue(15);

      const response = await request(app)
        .post('/api/admin/cleanup/sessions')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.deletedCount).toBe(15);
    });
  });

  describe('POST /api/admin/users/bulk/status', () => {
    it('should bulk update user status', async () => {
      (AdminService.bulkUpdateUserStatus as jest.Mock).mockResolvedValue(5);

      const response = await request(app)
        .post('/api/admin/users/bulk/status')
        .send({ userIds: [1, 2, 3, 4, 5], status: 'active' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.updatedCount).toBe(5);
    });

    it('should return 400 for empty user IDs', async () => {
      const response = await request(app)
        .post('/api/admin/users/bulk/status')
        .send({ userIds: [], status: 'active' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid status', async () => {
      const response = await request(app)
        .post('/api/admin/users/bulk/status')
        .send({ userIds: [1, 2], status: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/admin/users/bulk/delete', () => {
    it('should bulk delete users', async () => {
      (AdminService.bulkDeleteUsers as jest.Mock).mockResolvedValue(3);

      const response = await request(app)
        .post('/api/admin/users/bulk/delete')
        .send({ userIds: [1, 2, 3] })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.deletedCount).toBe(3);
    });

    it('should return 400 for empty user IDs', async () => {
      const response = await request(app)
        .post('/api/admin/users/bulk/delete')
        .send({ userIds: [] })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});


