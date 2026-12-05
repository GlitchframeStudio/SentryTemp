import { AdminService } from '../../services/AdminService';
import { query } from '../../config/database';
import bcrypt from 'bcryptjs';

// Mock dependencies
jest.mock('../../config/database', () => ({
  query: jest.fn()
}));
jest.mock('bcrypt');

describe('AdminService', () => {
  const mockUser = {
    id: 1,
    email: 'test@example.com',
    username: 'testuser',
    full_name: 'Test User',
    role: 'user' as const,
    department: 'Engineering',
    status: 'active' as const,
    last_login: new Date('2025-01-15'),
    created_at: new Date('2025-01-01'),
    updated_at: new Date('2025-01-01')
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllUsers', () => {
    it('should get all users without filters', async () => {
      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [{ total: 1 }] }) // Count query
        .mockResolvedValueOnce({ rows: [mockUser] });    // Data query

      const result = await AdminService.getAllUsers();

      expect(query).toHaveBeenCalledTimes(2);
      expect(result.users).toEqual([mockUser]);
      expect(result.total).toBe(1);
    });

    it('should filter users by role', async () => {
      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [{ total: 1 }] })
        .mockResolvedValueOnce({ rows: [mockUser] });

      const result = await AdminService.getAllUsers({ role: 'admin' });

      expect(query).toHaveBeenCalledTimes(2);
      expect(result.users).toEqual([mockUser]);
    });

    it('should filter users by active status', async () => {
      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [{ total: 1 }] })
        .mockResolvedValueOnce({ rows: [mockUser] });

      const result = await AdminService.getAllUsers({ status: 'active' });

      expect(query).toHaveBeenCalledTimes(2);
      expect(result.users).toEqual([mockUser]);
    });

    it('should filter users by search term', async () => {
      (query as jest.Mock)
        .mockResolvedValueOnce({ rows: [{ total: 1 }] })
        .mockResolvedValueOnce({ rows: [mockUser] });

      const result = await AdminService.getAllUsers({ search: 'test' });

      expect(query).toHaveBeenCalledTimes(2);
      expect(result.users).toEqual([mockUser]);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(AdminService.getAllUsers()).rejects.toThrow('Failed to fetch users');
    });
  });

  describe('getUserById', () => {
    it('should get user by id', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const result = await AdminService.getUserById(1);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE id = $1'),
        [1]
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await AdminService.getUserById(999);

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(AdminService.getUserById(1)).rejects.toThrow('Failed to fetch user');
    });
  });

  describe('createUser', () => {
    it('should create a new user with all fields', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const userData = {
        email: 'newuser@example.com',
        username: 'newuser',
        password: 'SecurePass123!',
        role: 'analyst' as const,
        full_name: 'New User',
        department: 'Security'
      };

      const result = await AdminService.createUser(userData);

      expect(bcrypt.hash).toHaveBeenCalledWith('SecurePass123!', 12);
      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO users'),
        expect.arrayContaining(['newuser', 'newuser@example.com'])
      );
      expect(result).toEqual(mockUser);
    });

    it('should create user with default role', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const userData = {
        email: 'user@example.com',
        username: 'user',
        password: 'password123'
      };

      const result = await AdminService.createUser(userData);

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining(['user', 'user@example.com'])
      );
      expect(result).toEqual(mockUser);
    });

    it('should handle unique constraint violations', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      const dbError: any = new Error('Unique violation');
      dbError.code = '23505';
      dbError.constraint = 'users_email_key';
      (query as jest.Mock).mockRejectedValue(dbError);

      await expect(AdminService.createUser({
        email: 'test@example.com',
        username: 'test',
        password: 'password'
      })).rejects.toThrow('Email already exists');
    });

    it('should handle database errors', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      (query as jest.Mock).mockRejectedValue(new Error('Create failed'));

      await expect(AdminService.createUser({
        email: 'test@example.com',
        username: 'test',
        password: 'password'
      })).rejects.toThrow('Failed to create user');
    });
  });

  describe('updateUser', () => {
    it('should update user fields', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const updates = {
        email: 'updated@example.com',
        role: 'admin' as const,
        status: 'inactive' as const
      };

      const result = await AdminService.updateUser(1, updates);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE users'),
        expect.arrayContaining(['updated@example.com', 'admin', 'inactive', 1])
      );
      expect(result).toEqual(mockUser);
    });

    it('should throw error if no fields to update', async () => {
      await expect(AdminService.updateUser(1, {}))
        .rejects.toThrow('No fields to update');
    });

    it('should throw error if user not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      await expect(AdminService.updateUser(1, { email: 'new@example.com' }))
        .rejects.toThrow('User not found');
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(AdminService.updateUser(1, { email: 'new@example.com' }))
        .rejects.toThrow('Update failed');
    });
  });

  describe('deleteUser', () => {
    it('should delete user by id', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await AdminService.deleteUser(1);

      expect(query).toHaveBeenCalledWith(
        'DELETE FROM users WHERE id = $1',
        [1]
      );
    });

    it('should throw error if user not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 0 });

      await expect(AdminService.deleteUser(999))
        .rejects.toThrow('User not found');
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(AdminService.deleteUser(1)).rejects.toThrow('Delete failed');
    });
  });

  describe('changePassword', () => {
    it('should change user password', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('newHashedPassword');
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await AdminService.changePassword(1, 'NewPassword123!');

      expect(bcrypt.hash).toHaveBeenCalledWith('NewPassword123!', 12);
      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE users SET password_hash'),
        ['newHashedPassword', 1]
      );
    });

    it('should handle database errors', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('newHashedPassword');
      (query as jest.Mock).mockRejectedValue(new Error('Password update failed'));

      await expect(AdminService.changePassword(1, 'newpass'))
        .rejects.toThrow('Failed to change password');
    });
  });

  describe('toggleUserLock', () => {
    it('should lock user account', async () => {
      const lockedUser = { ...mockUser, status: 'locked' as const };
      (query as jest.Mock).mockResolvedValue({ rows: [lockedUser] });

      const result = await AdminService.toggleUserLock(1, true);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SET status = $1'),
        ['locked', 1]
      );
      expect(result.status).toBe('locked');
    });

    it('should unlock user account', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const result = await AdminService.toggleUserLock(1, false);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SET status = $1'),
        ['active', 1]
      );
      expect(result.status).toBe('active');
    });

    it('should throw error if user not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      await expect(AdminService.toggleUserLock(1, true))
        .rejects.toThrow('User not found');
    });
  });

  describe('getSystemStats', () => {
    it('should get comprehensive system statistics', async () => {
      (query as jest.Mock).mockResolvedValue({
        rows: [{
          total_users: '100',
          active_users: '80',
          inactive_users: '15',
          locked_users: '5',
          admin_users: '5',
          analyst_users: '20',
          regular_users: '70',
          auditor_users: '5',
          users_24h: '20',
          total_events: '1000',
          critical_events: '50',
          open_events: '100',
          total_assets: '500',
          active_assets: '450',
          total_devices: '200'
        }]
      });

      const result = await AdminService.getSystemStats();

      expect(result).toEqual({
        totalUsers: 100,
        activeUsers: 80,
        inactiveUsers: 15,
        lockedUsers: 5,
        adminUsers: 5,
        analystUsers: 20,
        regularUsers: 70,
        auditorUsers: 5,
        usersLoggedIn24h: 20,
        totalSecurityEvents: 1000,
        criticalEvents: 50,
        openEvents: 100,
        totalAssets: 500,
        activeAssets: 450,
        totalNetworkDevices: 200
      });
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Stats failed'));

      await expect(AdminService.getSystemStats())
        .rejects.toThrow('Failed to fetch system statistics');
    });
  });

  describe('bulkUpdateUserStatus', () => {
    it('should bulk update user status', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 3 });

      const count = await AdminService.bulkUpdateUserStatus([1, 2, 3], 'inactive');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SET status = $1'),
        ['inactive', [1, 2, 3]]
      );
      expect(count).toBe(3);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Bulk update failed'));

      await expect(AdminService.bulkUpdateUserStatus([1, 2], 'active'))
        .rejects.toThrow('Failed to bulk update user status');
    });
  });

  describe('bulkDeleteUsers', () => {
    it('should bulk delete users', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 2 });

      const count = await AdminService.bulkDeleteUsers([1, 2]);

      expect(query).toHaveBeenCalledWith(
        'DELETE FROM users WHERE id = ANY($1)',
        [[1, 2]]
      );
      expect(count).toBe(2);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Bulk delete failed'));

      await expect(AdminService.bulkDeleteUsers([1, 2]))
        .rejects.toThrow('Failed to bulk delete users');
    });
  });
});

