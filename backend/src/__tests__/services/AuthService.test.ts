import { AuthService } from '../../services/AuthService';
import { UserService, User } from '../../services/UserService';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock dependencies
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../services/UserService');

describe('AuthService', () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const mockSalt = 'mocksalt';
      const mockHash = 'mockedhash';
      
      (bcrypt.genSalt as jest.Mock).mockResolvedValue(mockSalt);
      (bcrypt.hash as jest.Mock).mockResolvedValue(mockHash);

      const result = await AuthService.hashPassword('plainpassword');

      expect(bcrypt.genSalt).toHaveBeenCalledWith(12);
      expect(bcrypt.hash).toHaveBeenCalledWith('plainpassword', mockSalt);
      expect(result).toBe(mockHash);
    });

    it('should throw error if hashing fails', async () => {
      (bcrypt.genSalt as jest.Mock).mockRejectedValue(new Error('Hashing failed'));

      await expect(AuthService.hashPassword('plainpassword')).rejects.toThrow('Failed to hash password');
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching passwords', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await AuthService.comparePassword('plainpassword', 'hashedpassword');

      expect(bcrypt.compare).toHaveBeenCalledWith('plainpassword', 'hashedpassword');
      expect(result).toBe(true);
    });

    it('should return false for non-matching passwords', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await AuthService.comparePassword('wrongpassword', 'hashedpassword');

      expect(result).toBe(false);
    });

    it('should throw error if comparison fails', async () => {
      (bcrypt.compare as jest.Mock).mockRejectedValue(new Error('Comparison failed'));

      await expect(AuthService.comparePassword('plainpassword', 'hashedpassword'))
        .rejects.toThrow('Failed to compare passwords');
    });
  });

  describe('generateAccessToken', () => {
    it('should generate a valid access token', () => {
      const mockToken = 'mock.jwt.token';
      (jwt.sign as jest.Mock).mockReturnValue(mockToken);

      const result = AuthService.generateAccessToken(mockUser);

      expect(jwt.sign).toHaveBeenCalledWith(
        {
          userId: mockUser.id,
          email: mockUser.email,
          role: mockUser.role
        },
        expect.any(String),
        {
          expiresIn: '24h',
          issuer: 'SentryTemp-enterprise',
          audience: 'SentryTemp-users'
        }
      );
      expect(result).toBe(mockToken);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid refresh token', () => {
      const mockToken = 'mock.refresh.token';
      (jwt.sign as jest.Mock).mockReturnValue(mockToken);

      const result = AuthService.generateRefreshToken(mockUser);

      expect(jwt.sign).toHaveBeenCalledWith(
        {
          userId: mockUser.id,
          email: mockUser.email,
          role: mockUser.role
        },
        expect.any(String),
        {
          expiresIn: '7d',
          issuer: 'SentryTemp-enterprise',
          audience: 'SentryTemp-users'
        }
      );
      expect(result).toBe(mockToken);
    });
  });

  describe('verifyToken', () => {
    it('should verify and decode a valid token', () => {
      const mockPayload = {
        userId: 1,
        email: 'test@example.com',
        role: 'user'
      };
      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

      const result = AuthService.verifyToken('valid.token');

      expect(jwt.verify).toHaveBeenCalledWith(
        'valid.token',
        expect.any(String),
        {
          issuer: 'SentryTemp-enterprise',
          audience: 'SentryTemp-users'
        }
      );
      expect(result).toEqual(mockPayload);
    });

    it('should throw error for expired token', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new jwt.TokenExpiredError('Token expired', new Date());
      });

      expect(() => AuthService.verifyToken('expired.token')).toThrow('Token has expired');
    });

    it('should throw error for invalid token', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new jwt.JsonWebTokenError('Invalid token');
      });

      expect(() => AuthService.verifyToken('invalid.token')).toThrow('Invalid token');
    });

    it('should throw generic error for other verification failures', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Unknown error');
      });

      expect(() => AuthService.verifyToken('bad.token')).toThrow('Token verification failed');
    });
  });

  describe('generateTokenPair', () => {
    it('should generate both access and refresh tokens', () => {
      const mockAccessToken = 'mock.access.token';
      const mockRefreshToken = 'mock.refresh.token';
      
      (jwt.sign as jest.Mock)
        .mockReturnValueOnce(mockAccessToken)
        .mockReturnValueOnce(mockRefreshToken);

      const result = AuthService.generateTokenPair(mockUser);

      expect(result).toHaveProperty('token', mockAccessToken);
      expect(result).toHaveProperty('refreshToken', mockRefreshToken);
      expect(result).toHaveProperty('expiresAt');
      expect(result.expiresAt).toBeInstanceOf(Date);
    });
  });

  describe('authenticateUser', () => {
    it('should authenticate user with valid credentials', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (UserService.updateLastLogin as jest.Mock).mockResolvedValue(undefined);
      (jwt.sign as jest.Mock).mockReturnValue('mock.token');

      const result = await AuthService.authenticateUser('test@example.com', 'correctpassword');

      expect(result).not.toBeNull();
      expect(result?.user).toHaveProperty('email', 'test@example.com');
      expect(result?.user).not.toHaveProperty('password_hash');
      expect(result?.tokens).toHaveProperty('token');
      expect(UserService.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
    });

    it('should return null for non-existent user', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);

      const result = await AuthService.authenticateUser('nonexistent@example.com', 'password');

      expect(result).toBeNull();
    });

    it('should return null for incorrect password', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await AuthService.authenticateUser('test@example.com', 'wrongpassword');

      expect(result).toBeNull();
    });

    it('should throw error for inactive user', async () => {
      const inactiveUser = { ...mockUser, status: 'inactive' };
      (UserService.findByEmail as jest.Mock).mockResolvedValue(inactiveUser);

      await expect(AuthService.authenticateUser('test@example.com', 'password'))
        .rejects.toThrow('User account is deactivated');
    });
  });

  describe('registerUser', () => {
    it('should register a new user successfully', async () => {
      const newUserData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'SecurePass123!',
        fullName: 'New User',
        role: 'user' as const,
        department: 'Engineering'
      };

      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);
      (UserService.findByUsername as jest.Mock).mockResolvedValue(null);
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedpassword');
      (UserService.createUser as jest.Mock).mockResolvedValue({
        ...mockUser,
        username: newUserData.username,
        email: newUserData.email
      });
      (jwt.sign as jest.Mock).mockReturnValue('mock.token');

      const result = await AuthService.registerUser(newUserData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('tokens');
      expect(result.user).not.toHaveProperty('password_hash');
      expect(UserService.createUser).toHaveBeenCalled();
    });

    it('should throw error if email already exists', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(AuthService.registerUser({
        username: 'newuser',
        email: 'test@example.com',
        password: 'password'
      })).rejects.toThrow('User with this email already exists');
    });

    it('should throw error if username is taken', async () => {
      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);
      (UserService.findByUsername as jest.Mock).mockResolvedValue(mockUser);

      await expect(AuthService.registerUser({
        username: 'testuser',
        email: 'newemail@example.com',
        password: 'password'
      })).rejects.toThrow('Username is already taken');
    });
  });

  describe('refreshAccessToken', () => {
    it('should refresh access token with valid refresh token', async () => {
      const mockPayload = {
        userId: 1,
        email: 'test@example.com',
        role: 'user'
      };

      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
      (UserService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('new.token');

      const result = await AuthService.refreshAccessToken('valid.refresh.token');

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('expiresAt');
    });

    it('should throw error if user not found', async () => {
      const mockPayload = {
        userId: 1,
        email: 'test@example.com',
        role: 'user'
      };

      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
      (UserService.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(AuthService.refreshAccessToken('valid.refresh.token'))
        .rejects.toThrow('User not found or inactive');
    });

    it('should throw error if user is inactive', async () => {
      const mockPayload = {
        userId: 1,
        email: 'test@example.com',
        role: 'user'
      };
      const inactiveUser = { ...mockUser, status: 'inactive' };

      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
      (UserService.findByEmail as jest.Mock).mockResolvedValue(inactiveUser);

      await expect(AuthService.refreshAccessToken('valid.refresh.token'))
        .rejects.toThrow('User not found or inactive');
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong password', () => {
      const result = AuthService.validatePasswordStrength('SecurePass123!');

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject password shorter than 8 characters', () => {
      const result = AuthService.validatePasswordStrength('Short1!');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    it('should reject password without uppercase letter', () => {
      const result = AuthService.validatePasswordStrength('securepass123!');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should reject password without lowercase letter', () => {
      const result = AuthService.validatePasswordStrength('SECUREPASS123!');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should reject password without number', () => {
      const result = AuthService.validatePasswordStrength('SecurePass!');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one number');
    });

    it('should reject password without special character', () => {
      const result = AuthService.validatePasswordStrength('SecurePass123');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one special character');
    });

    it('should return all validation errors for weak password', () => {
      const result = AuthService.validatePasswordStrength('weak');

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });
});


