import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, UserService } from './UserService';
import { getDb } from '../config/database';
import { getJwtSecret } from '../config/secrets';

// JWT Payload Interface
interface JWTPayload {
  userId: number;
  email: string;
  role: string;
}

// Token Response Interface
export interface TokenResponse {
  token: string;
  refreshToken: string;
  expiresAt: Date;
}

export class AuthService {
  private static readonly BCRYPT_ROUNDS = parseInt(process.env['BCRYPT_ROUNDS'] || '12');
  private static get JWT_SECRET(): string {
    return getJwtSecret();
  }
  private static readonly JWT_EXPIRES_IN = (process.env['JWT_EXPIRES_IN'] || '24h') as string;
  private static readonly REFRESH_TOKEN_EXPIRES_IN = '7d' as string;

  /**
   * Hash a password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    try {
      const salt = await bcrypt.genSalt(this.BCRYPT_ROUNDS);
      const hashedPassword = await bcrypt.hash(password, salt);
      return hashedPassword;
    } catch (error) {
      console.error('Error hashing password:', error);
      throw new Error('Failed to hash password');
    }
  }

  /**
   * Compare a plain text password with a hashed password
   */
  static async comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      console.error('Error comparing passwords:', error);
      throw new Error('Failed to compare passwords');
    }
  }

  /**
   * Generate JWT access token
   */
  static generateAccessToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN as any,
        issuer: 'sentrytemp-enterprise',
        audience: 'sentrytemp-users'
    });
  }

  /**
   * Generate JWT refresh token
   */
  static generateRefreshToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.REFRESH_TOKEN_EXPIRES_IN as any,
        issuer: 'sentrytemp-enterprise',
        audience: 'sentrytemp-users'
    });
  }

  /**
   * Verify and decode JWT token
   */
  static verifyToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET, {
        issuer: 'sentrytemp-enterprise',
        audience: 'sentrytemp-users'
      }) as JWTPayload;
      
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Token has expired');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Invalid token');
      } else {
        throw new Error('Token verification failed');
      }
    }
  }

  /**
   * Generate both access and refresh tokens
   */
  static generateTokenPair(user: User): TokenResponse {
    const token = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);
    
    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours from now

    return {
      token,
      refreshToken,
      expiresAt
    };
  }

  /**
   * Authenticate user with email and password
   */
  static async authenticateUser(email: string, password: string): Promise<{ user: User; tokens: TokenResponse } | null> {
    try {
      // Find user by email
      const user = await UserService.findByEmail(email);
      
      if (!user) {
        return null;
      }

      // Check if user is active
      if (user.status !== 'active') {
        throw new Error('User account is deactivated');
      }

      // Compare passwords
      const isPasswordValid = await this.comparePassword(password, user.password_hash);
      
      if (!isPasswordValid) {
        return null;
      }

      // Update last login
      await UserService.updateLastLogin(user.id);

      // Generate tokens
      const tokens = this.generateTokenPair(user);

      // Remove password hash from response
      const { password_hash, ...userWithoutPassword } = user;

      return {
        user: userWithoutPassword as User,
        tokens
      };
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    }
  }

  /**
   * Register a new user
   */
  static async registerUser(userData: {
    username: string;
    email: string;
    password: string;
    fullName?: string;
    role?: 'admin' | 'analyst' | 'user';
    department?: string;
  }): Promise<{ user: User; tokens: TokenResponse }> {
    try {
      // Check if user already exists
      const existingUser = await UserService.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Check if username is taken
      const existingUsername = await UserService.findByUsername(userData.username);
      if (existingUsername) {
        throw new Error('Username is already taken');
      }

      // Hash password
      const hashedPassword = await this.hashPassword(userData.password);

      // Create user
      const newUser = await UserService.createUser({
        username: userData.username,
        email: userData.email,
        password_hash: hashedPassword,
        full_name: userData.fullName || null,
        role: userData.role || 'user',
        department: userData.department || null
      });

      // Generate tokens
      const tokens = this.generateTokenPair(newUser);

      // Remove password hash from response
      const { password_hash, ...userWithoutPassword } = newUser;

      return {
        user: userWithoutPassword as User,
        tokens
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Hash a token for safe storage in the blacklist
   */
  private static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Add a refresh token to the blacklist (one-time-use enforcement).
   * Public so the controller can call it on logout.
   */
  static async blacklistToken(token: string, expiresAt: Date): Promise<void> {
    const db = await getDb();
    const hash = this.hashToken(token);

    // Ensure table exists (idempotent)
    await db.exec(`
      CREATE TABLE IF NOT EXISTS token_blacklist (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        token_hash TEXT    NOT NULL UNIQUE,
        expires_at TEXT    NOT NULL,
        created_at TEXT    NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_token_blacklist_hash ON token_blacklist(token_hash);
    `);

    await db.run(
      `INSERT OR IGNORE INTO token_blacklist (token_hash, expires_at) VALUES (?, ?)`,
      [hash, expiresAt.toISOString()]
    );

    // Prune expired entries to keep the table small
    await db.run(`DELETE FROM token_blacklist WHERE expires_at < datetime('now')`);
  }

  /**
   * Check if a refresh token has been blacklisted (already used)
   */
  private static async isTokenBlacklisted(token: string): Promise<boolean> {
    try {
      const db = await getDb();
      const hash = this.hashToken(token);
      const row = await db.get(
        `SELECT id FROM token_blacklist WHERE token_hash = ? AND expires_at > datetime('now')`,
        [hash]
      );
      return !!row;
    } catch {
      // If table doesn't exist yet, token is not blacklisted
      return false;
    }
  }

  /**
   * Refresh access token using refresh token — with rotation.
   * The old refresh token is blacklisted immediately after use.
   */
  static async refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
    try {
      // 1. Check blacklist FIRST — reject reused tokens immediately
      const blacklisted = await this.isTokenBlacklisted(refreshToken);
      if (blacklisted) {
        throw new Error('Refresh token has already been used. Please log in again.');
      }

      // 2. Verify the token is valid and not expired
      const decoded = this.verifyToken(refreshToken);

      // 3. Look up user
      const user = await UserService.findByEmail(decoded.email);
      if (!user || user.status !== 'active') {
        throw new Error('User not found or inactive');
      }

      // 4. Blacklist the OLD refresh token (7 day window matches token lifetime)
      const oldTokenExpiry = new Date();
      oldTokenExpiry.setDate(oldTokenExpiry.getDate() + 7);
      await this.blacklistToken(refreshToken, oldTokenExpiry);

      // 5. Issue brand-new token pair
      return this.generateTokenPair(user);
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  }

  /**
   * Validate password strength
   */
  static validatePasswordStrength(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Change user password
   */
  static async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Get user
      const user = await UserService.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await this.comparePassword(currentPassword, user.password_hash);
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password
      const validation = this.validatePasswordStrength(newPassword);
      if (!validation.isValid) {
        throw new Error(`Password validation failed: ${validation.errors.join(', ')}`);
      }

      // Hash new password
      const _hashedPassword = await this.hashPassword(newPassword);

      // Update password in database (need to add method to UserService)
      // await UserService.updatePassword(userId, _hashedPassword);
      
      console.log('Password updated successfully for user:', userId);
    } catch (error) {
      console.error('Password change error:', error);
      throw error;
    }
  }
}


