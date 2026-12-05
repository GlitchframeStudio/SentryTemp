import { query } from '../config/database';

/**
 * User Interface - matches database schema
 */
export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  full_name: string | null;
  role: 'admin' | 'user' | 'analyst' | 'auditor';
  department: string | null;
  status: 'active' | 'inactive' | 'locked';
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * User Session Interface
 */
export interface UserSession {
  id: number;
  user_id: number;
  refresh_token: string;
  expires_at: Date;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

/**
 * UserService - Handles user management and sessions
 * Integrated with PostgreSQL database
 */
export class UserService {

  /**
   * Count total users in the system (used for first-run detection)
   */
  static async countUsers(): Promise<number> {
    try {
      const sql = 'SELECT COUNT(*) as count FROM users';
      const result = await query(sql);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      console.error('Error counting users:', error);
      throw new Error('Failed to count users');
    }
  }

  /**
   * Find user by email
   */
  static async findByEmail(email: string): Promise<User | null> {
    try {
      const sql = 'SELECT * FROM users WHERE email = $1';
      const result = await query(sql, [email]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw new Error('Failed to find user by email');
    }
  }

  /**
   * Find user by username
   */
  static async findByUsername(username: string): Promise<User | null> {
    try {
      const sql = 'SELECT * FROM users WHERE username = $1';
      const result = await query(sql, [username]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('Error finding user by username:', error);
      throw new Error('Failed to find user by username');
    }
  }

  /**
   * Find user by ID
   */
  static async findById(id: number): Promise<User | null> {
    try {
      const sql = 'SELECT * FROM users WHERE id = $1';
      const result = await query(sql, [id]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw new Error('Failed to find user by ID');
    }
  }

  /**
   * Create new user
   */
  static async createUser(userData: {
    username: string;
    email: string;
    password_hash: string;
    full_name?: string;
    role?: 'admin' | 'user' | 'analyst' | 'auditor';
    department?: string;
  }): Promise<User> {
    try {
      const sql = `
        INSERT INTO users (username, email, password_hash, full_name, role, department, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'active')
        RETURNING *
      `;
      const values = [
        userData.username,
        userData.email,
        userData.password_hash,
        userData.full_name || null,
        userData.role || 'user',
        userData.department || null
      ];

      const result = await query(sql, values);
      return result.rows[0];
    } catch (error: any) {
      console.error('Error creating user:', error);

      // Check for unique constraint violations
      if (error.code === '23505') {
        if (error.constraint === 'users_email_key') {
          throw new Error('Email already exists');
        }
        if (error.constraint === 'users_username_key') {
          throw new Error('Username already taken');
        }
      }

      throw new Error('Failed to create user');
    }
  }

  /**
   * Update last login timestamp
   */
  static async updateLastLogin(userId: number): Promise<void> {
    try {
      const sql = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1';
      await query(sql, [userId]);
    } catch (error) {
      console.error('Error updating last login:', error);
      throw new Error('Failed to update last login');
    }
  }

  /**
   * Create user session
   */
  static async createSession(
    userId: number,
    refreshToken: string,
    expiresAt: Date,
    ipAddress?: string,
    userAgent?: string
  ): Promise<UserSession> {
    try {
      const sql = `
        INSERT INTO user_sessions (user_id, refresh_token, expires_at, ip_address, user_agent)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      const values = [userId, refreshToken, expiresAt, ipAddress || null, userAgent || null];

      const result = await query(sql, values);
      return result.rows[0];
    } catch (error) {
      console.error('Error creating session:', error);
      throw new Error('Failed to create session');
    }
  }

  /**
   * Find session by refresh token
   */
  static async findSessionByToken(token: string): Promise<UserSession | null> {
    try {
      const sql = `
        SELECT * FROM user_sessions 
        WHERE refresh_token = $1 
        AND expires_at > CURRENT_TIMESTAMP
      `;
      const result = await query(sql, [token]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('Error finding session by token:', error);
      throw new Error('Failed to find session');
    }
  }

  /**
   * Invalidate session (delete)
   */
  static async invalidateSession(token: string): Promise<void> {
    try {
      const sql = 'DELETE FROM user_sessions WHERE refresh_token = $1';
      await query(sql, [token]);
    } catch (error) {
      console.error('Error invalidating session:', error);
      throw new Error('Failed to invalidate session');
    }
  }

  /**
   * Get user with session info
   */
  static async getUserWithSession(refreshToken: string): Promise<(User & { session: UserSession }) | null> {
    try {
      const session = await this.findSessionByToken(refreshToken);
      if (!session) return null;

      const user = await this.findById(session.user_id);
      if (!user) return null;

      return { ...user, session };
    } catch (error) {
      console.error('Error getting user with session:', error);
      throw new Error('Failed to get user with session');
    }
  }

  /**
   * Get all users (without password hashes)
   */
  static async getAllUsers(): Promise<Omit<User, 'password_hash'>[]> {
    try {
      const sql = `
        SELECT id, username, email, full_name, role, department, status, last_login, created_at, updated_at
        FROM users
        ORDER BY created_at DESC
      `;
      const result = await query(sql);
      return result.rows;
    } catch (error) {
      console.error('Error getting all users:', error);
      throw new Error('Failed to fetch all users');
    }
  }

  /**
   * Update user status
   */
  static async updateUserStatus(userId: number, status: 'active' | 'inactive' | 'locked'): Promise<User> {
    try {
      const sql = 'UPDATE users SET status = $1 WHERE id = $2 RETURNING *';
      const result = await query(sql, [status, userId]);

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error updating user status:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: number, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    department?: string;
    location?: string;
    twoFactorEnabled?: boolean;
    emailNotifications?: boolean;
    pushNotifications?: boolean;
    securityAlerts?: boolean;
  }): Promise<User | null> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Map frontend fields to database columns if necessary
      // Assuming DB has full_name, we might need to combine first/last if separate columns don't exist
      // But looking at User interface, it has full_name. Let's assume we update full_name if first/last provided

      if (data.firstName || data.lastName) {
        // If we only have full_name in DB, we need to handle this.
        // For now, let's assume we update full_name
        const current = await this.findById(userId);
        if (current) {
          const names = (current.full_name || '').split(' ');
          const newFirst = data.firstName || names[0] || '';
          const newLast = data.lastName || names.slice(1).join(' ') || '';
          fields.push(`full_name = $${paramIndex}`);
          values.push(`${newFirst} ${newLast}`.trim());
          paramIndex++;
        }
      }

      if (data.email) {
        fields.push(`email = $${paramIndex}`);
        values.push(data.email);
        paramIndex++;
      }

      if (data.department) {
        fields.push(`department = $${paramIndex}`);
        values.push(data.department);
        paramIndex++;
      }

      // Add other fields if they exist in the DB schema.
      // Based on User interface in line 6, we only see: username, email, password_hash, full_name, role, department, status, last_login
      // We don't see phone, location, 2fa, notifications.
      // We should probably just log these for now or assume they are stored in a metadata column if it existed.
      // BUT, since the user asked to "look through the app", let's stick to what IS supported by the DB schema we see in UserService.
      // The schema only has: id, username, email, full_name, role, department, status.

      if (fields.length === 0) return this.findById(userId);

      values.push(userId);
      const sql = `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;

      const result = await query(sql, values);
      return result.rows[0];
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update user profile');
    }
  }

  /**
   * Update user role
   */
  static async updateUserRole(userId: number, role: 'admin' | 'user' | 'analyst' | 'auditor'): Promise<User | null> {
    try {
      const sql = 'UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *';
      const result = await query(sql, [role, userId]);

      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error updating user role:', error);
      throw new Error('Failed to update user role');
    }
  }

  /**
   * Deactivate user (set status to inactive)
   */
  static async deactivateUser(userId: number): Promise<void> {
    try {
      const sql = 'UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2';
      await query(sql, ['inactive', userId]);
    } catch (error) {
      console.error('Error deactivating user:', error);
      throw new Error('Failed to deactivate user');
    }
  }

  /**
   * Delete user
   */
  static async deleteUser(userId: number): Promise<void> {
    try {
      const sql = 'DELETE FROM users WHERE id = $1';
      await query(sql, [userId]);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw new Error('Failed to delete user');
    }
  }

  /**
   * Clean up expired sessions
   */
  static async cleanupExpiredSessions(): Promise<number> {
    try {
      const sql = 'DELETE FROM user_sessions WHERE expires_at < CURRENT_TIMESTAMP';
      const result = await query(sql);
      return result.rowCount || 0;
    } catch (error) {
      console.error('Error cleaning up expired sessions:', error);
      throw new Error('Failed to cleanup expired sessions');
    }
  }
}

