import { UserService, User, UserSession } from '../../services/UserService';
import { query } from '../../config/database';

// Mock the database
jest.mock('../../config/database', () => ({
  query: jest.fn()
}));

describe('UserService', () => {
  const mockUser: User = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    password_hash: 'hashedpassword123',
    full_name: 'Test User',
    role: 'user',
    department: 'Engineering',
    status: 'active',
    last_login: new Date('2025-01-01'),
    created_at: new Date('2025-01-01'),
    updated_at: new Date('2025-01-01')
  };

  const mockSession: UserSession = {
    id: 1,
    user_id: 1,
    refresh_token: 'mock-refresh-token-123',
    expires_at: new Date('2025-02-01'),
    ip_address: '192.168.1.1',
    user_agent: 'Mozilla/5.0',
    created_at: new Date('2025-01-01')
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const result = await UserService.findByEmail('test@example.com');

      expect(query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE email = $1',
        ['test@example.com']
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await UserService.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(UserService.findByEmail('test@example.com'))
        .rejects.toThrow('Failed to find user by email');
    });
  });

  describe('findByUsername', () => {
    it('should find user by username', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const result = await UserService.findByUsername('testuser');

      expect(query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE username = $1',
        ['testuser']
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null if username not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await UserService.findByUsername('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(UserService.findByUsername('testuser'))
        .rejects.toThrow('Failed to find user by username');
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockUser] });

      const result = await UserService.findById(1);

      expect(query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1',
        [1]
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null if user id not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await UserService.findById(999);

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(UserService.findById(1))
        .rejects.toThrow('Failed to find user by ID');
    });
  });

  describe('createUser', () => {
    it('should create a new user with all fields', async () => {
      const newUserData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password_hash: 'hashedpassword',
        full_name: 'New User',
        role: 'analyst' as const,
        department: 'Security'
      };

      const createdUser = { ...mockUser, ...newUserData, id: 2 };
      (query as jest.Mock).mockResolvedValue({ rows: [createdUser] });

      const result = await UserService.createUser(newUserData);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO users'),
        expect.arrayContaining(['newuser', 'newuser@example.com', 'hashedpassword'])
      );
      expect(result).toEqual(createdUser);
    });

    it('should create user with default role and status', async () => {
      const minimalUserData = {
        username: 'minimal',
        email: 'minimal@example.com',
        password_hash: 'hashedpassword'
      };

      const createdUser = {
        ...mockUser,
        ...minimalUserData,
        id: 3,
        full_name: null,
        role: 'user' as const,
        department: null,
        status: 'active' as const
      };
      (query as jest.Mock).mockResolvedValue({ rows: [createdUser] });

      const result = await UserService.createUser(minimalUserData);

      expect(result).toBeDefined();
      expect(result.role).toBe('user');
      expect(result.status).toBe('active');
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Create failed'));

      await expect(UserService.createUser({
        username: 'test',
        email: 'test@example.com',
        password_hash: 'hash'
      })).rejects.toThrow('Failed to create user');
    });

    it('should handle unique constraint violations', async () => {
      const dbError: any = new Error('Duplicate');
      dbError.code = '23505';
      dbError.constraint = 'users_email_key';
      (query as jest.Mock).mockRejectedValue(dbError);

      await expect(UserService.createUser({
        username: 'test',
        email: 'test@example.com',
        password_hash: 'hash'
      })).rejects.toThrow('Email already exists');
    });
  });

  describe('updateLastLogin', () => {
    it('should update last login timestamp', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await UserService.updateLastLogin(1);

      expect(query).toHaveBeenCalledWith(
        'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
        [1]
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(UserService.updateLastLogin(1))
        .rejects.toThrow('Failed to update last login');
    });
  });

  describe('createSession', () => {
    it('should create a new session with all fields', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockSession] });

      const expiresAt = new Date('2025-02-01');
      const result = await UserService.createSession(
        1,
        'refresh-token-123',
        expiresAt,
        '192.168.1.1',
        'Mozilla/5.0'
      );

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO user_sessions'),
        [1, 'refresh-token-123', expiresAt, '192.168.1.1', 'Mozilla/5.0']
      );
      expect(result).toEqual(mockSession);
    });

    it('should create session without optional ip and user agent', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockSession] });

      const expiresAt = new Date('2025-02-01');
      const result = await UserService.createSession(
        1,
        'refresh-token-456',
        expiresAt
      );

      expect(query).toHaveBeenCalledWith(
        expect.any(String),
        [1, 'refresh-token-456', expiresAt, null, null]
      );
      expect(result).toBeDefined();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Session creation failed'));

      await expect(UserService.createSession(1, 'token', new Date()))
        .rejects.toThrow('Failed to create session');
    });
  });

  describe('findSessionByToken', () => {
    it('should find session by refresh token', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [mockSession] });

      const result = await UserService.findSessionByToken('refresh-token-123');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM user_sessions'),
        ['refresh-token-123']
      );
      expect(result).toEqual(mockSession);
    });

    it('should return null if session not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await UserService.findSessionByToken('invalid-token');

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(UserService.findSessionByToken('token'))
        .rejects.toThrow('Failed to find session');
    });
  });

  describe('invalidateSession', () => {
    it('should invalidate session by token', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await UserService.invalidateSession('refresh-token-123');

      expect(query).toHaveBeenCalledWith(
        'DELETE FROM user_sessions WHERE refresh_token = $1',
        ['refresh-token-123']
      );
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await expect(UserService.invalidateSession('token'))
        .rejects.toThrow('Failed to invalidate session');
    });
  });

  describe('getAllUsers', () => {
    it('should return all users without password hashes', async () => {
      // Create mock users WITHOUT password_hash (as SQL query excludes it)
      const mockUsersWithoutPassword = [
        {
          id: mockUser.id,
          username: mockUser.username,
          email: mockUser.email,
          full_name: mockUser.full_name,
          role: mockUser.role,
          department: mockUser.department,
          status: mockUser.status,
          last_login: mockUser.last_login,
          created_at: mockUser.created_at,
          updated_at: mockUser.updated_at
        },
        {
          id: 2,
          username: 'user2',
          email: 'user2@example.com',
          full_name: mockUser.full_name,
          role: mockUser.role,
          department: mockUser.department,
          status: mockUser.status,
          last_login: mockUser.last_login,
          created_at: mockUser.created_at,
          updated_at: mockUser.updated_at
        },
        {
          id: 3,
          username: 'user3',
          email: 'user3@example.com',
          full_name: mockUser.full_name,
          role: mockUser.role,
          department: mockUser.department,
          status: mockUser.status,
          last_login: mockUser.last_login,
          created_at: mockUser.created_at,
          updated_at: mockUser.updated_at
        }
      ];
      
      (query as jest.Mock).mockResolvedValue({ rows: mockUsersWithoutPassword });

      const result = await UserService.getAllUsers();

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, username, email, full_name')
      );
      expect(result).toHaveLength(3);
      expect(result[0]).not.toHaveProperty('password_hash');
    });

    it('should return empty array when no users exist', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await UserService.getAllUsers();

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Database error'));

      await expect(UserService.getAllUsers())
        .rejects.toThrow('Failed to fetch all users');
    });
  });

  describe('updateUserRole', () => {
    it('should update user role to admin', async () => {
      const updatedUser = { ...mockUser, role: 'admin' as const };
      (query as jest.Mock).mockResolvedValue({ rows: [updatedUser] });

      const result = await UserService.updateUserRole(1, 'admin');

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE users SET role'),
        ['admin', 1]
      );
      expect(result?.role).toBe('admin');
    });

    it('should update user role to analyst', async () => {
      const updatedUser = { ...mockUser, role: 'analyst' as const };
      (query as jest.Mock).mockResolvedValue({ rows: [updatedUser] });

      const result = await UserService.updateUserRole(1, 'analyst');

      expect(result?.role).toBe('analyst');
    });

    it('should return null if user not found', async () => {
      (query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await UserService.updateUserRole(999, 'admin');

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(UserService.updateUserRole(1, 'admin'))
        .rejects.toThrow('Failed to update user role');
    });
  });

  describe('deactivateUser', () => {
    it('should deactivate a user', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 1 });

      await UserService.deactivateUser(1);

      expect(query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE users SET status'),
        ['inactive', 1]
      );
    });

    it('should handle deactivating non-existent user', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 0 });

      await UserService.deactivateUser(999);

      expect(query).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Update failed'));

      await expect(UserService.deactivateUser(1))
        .rejects.toThrow('Failed to deactivate user');
    });
  });

  describe('cleanupExpiredSessions', () => {
    it('should delete expired sessions', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 5 });

      const count = await UserService.cleanupExpiredSessions();

      expect(query).toHaveBeenCalledWith(
        'DELETE FROM user_sessions WHERE expires_at < CURRENT_TIMESTAMP'
      );
      expect(count).toBe(5);
    });

    it('should return 0 if no expired sessions', async () => {
      (query as jest.Mock).mockResolvedValue({ rowCount: 0 });

      const count = await UserService.cleanupExpiredSessions();

      expect(count).toBe(0);
    });

    it('should handle database errors', async () => {
      (query as jest.Mock).mockRejectedValue(new Error('Cleanup failed'));

      await expect(UserService.cleanupExpiredSessions())
        .rejects.toThrow('Failed to cleanup expired sessions');
    });
  });
});

