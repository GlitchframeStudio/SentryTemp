import { AccessService } from './AccessService';
import { query } from '../config/database';
import bcrypt from 'bcryptjs';

/**
 * User Interface (matches database schema)
 */
interface User {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user' | 'analyst' | 'auditor';
  department: string | null;
  status: 'active' | 'inactive' | 'locked';
  last_login: Date | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * System Statistics Interface
 */
interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  lockedUsers: number;
  adminUsers: number;
  analystUsers: number;
  regularUsers: number;
  auditorUsers: number;
  usersLoggedIn24h: number;
  totalSecurityEvents: number;
  criticalEvents: number;
  openEvents: number;
  totalAssets: number;
  activeAssets: number;
  totalNetworkDevices: number;
}

/**
 * AdminService - Complete administrative functionality
 * User management, system monitoring, and configuration
 */
export class AdminService {
  
  // ============================================
  // USER MANAGEMENT
  // ============================================

  /**
   * Get all users with optional filtering
   */
  static async getAllUsers(filters?: {
    role?: string;
    status?: string;
    department?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ users: User[]; total: number }> {
    try {
      let sql = `
        SELECT id, username, email, full_name, role, department, status, 
               last_login, created_at, updated_at
        FROM users
        WHERE 1=1
      `;
      const values: any[] = [];
      let paramIndex = 1;

      // Apply filters
      if (filters?.role) {
        sql += ` AND role = $${paramIndex}`;
        values.push(filters.role);
        paramIndex++;
      }

      if (filters?.status) {
        sql += ` AND status = $${paramIndex}`;
        values.push(filters.status);
        paramIndex++;
      }

      if (filters?.department) {
        sql += ` AND department = $${paramIndex}`;
        values.push(filters.department);
        paramIndex++;
      }

      if (filters?.search) {
        sql += ` AND (
          email ILIKE $${paramIndex} OR 
          username ILIKE $${paramIndex} OR 
          full_name ILIKE $${paramIndex} OR 
          department ILIKE $${paramIndex}
        )`;
        values.push(`%${filters.search}%`);
        paramIndex++;
      }

      // Get total count
      const countSql = `SELECT COUNT(*) as total FROM (${sql}) as filtered`;
      const countResult = await query(countSql, values);
      const total = parseInt(countResult.rows[0].total);

      // Add pagination
      sql += ` ORDER BY created_at DESC`;
      
      if (filters?.limit) {
        sql += ` LIMIT $${paramIndex}`;
        values.push(filters.limit);
        paramIndex++;
      }

      if (filters?.offset) {
        sql += ` OFFSET $${paramIndex}`;
        values.push(filters.offset);
        paramIndex++;
      }

      const result = await query(sql, values);
      return { users: result.rows, total };
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error('Failed to fetch users');
    }
  }

  /**
   * Get user by ID (admin view - includes all details)
   */
  static async getUserById(id: number): Promise<User | null> {
    try {
      const sql = `
        SELECT id, username, email, full_name, role, department, status,
               last_login, created_at, updated_at
        FROM users
        WHERE id = $1
      `;
      const result = await query(sql, [id]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      throw new Error('Failed to fetch user');
    }
  }

  /**
   * Create new user (admin only)
   */
  static async createUser(userData: {
    username: string;
    email: string;
    password: string;
    full_name?: string;
    role?: 'admin' | 'user' | 'analyst' | 'auditor';
    department?: string;
  }): Promise<User> {
    try {
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      const sql = `
        INSERT INTO users (username, email, password_hash, full_name, role, department, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'active')
        RETURNING id, username, email, full_name, role, department, status,
                  last_login, created_at, updated_at
      `;
      
      const values = [
        userData.username,
        userData.email,
        hashedPassword,
        userData.full_name || null,
        userData.role || 'user',
        userData.department || null
      ];

      const result = await query(sql, values);
      return result.rows[0];
    } catch (error: any) {
      console.error('Error creating user:', error);
      
      // Handle unique constraint violations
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
   * Update user (admin only)
   */
  static async updateUser(
    id: number,
    updates: {
      username?: string;
      email?: string;
      full_name?: string;
      role?: 'admin' | 'user' | 'analyst' | 'auditor';
      department?: string;
      status?: 'active' | 'inactive' | 'locked';
    }
  ): Promise<User> {
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updates.username !== undefined) {
        updateFields.push(`username = $${paramIndex}`);
        values.push(updates.username);
        paramIndex++;
      }

      if (updates.email !== undefined) {
        updateFields.push(`email = $${paramIndex}`);
        values.push(updates.email);
        paramIndex++;
      }

      if (updates.full_name !== undefined) {
        updateFields.push(`full_name = $${paramIndex}`);
        values.push(updates.full_name);
        paramIndex++;
      }

      if (updates.role !== undefined) {
        updateFields.push(`role = $${paramIndex}`);
        values.push(updates.role);
        paramIndex++;
      }

      if (updates.department !== undefined) {
        updateFields.push(`department = $${paramIndex}`);
        values.push(updates.department);
        paramIndex++;
      }

      if (updates.status !== undefined) {
        updateFields.push(`status = $${paramIndex}`);
        values.push(updates.status);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }

      values.push(id);

      const sql = `
        UPDATE users 
        SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramIndex}
        RETURNING id, username, email, full_name, role, department, status,
                  last_login, created_at, updated_at
      `;

      const result = await query(sql, values);
      
      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  /**
   * Delete user (admin only)
   */
  static async deleteUser(id: number): Promise<void> {
    try {
      const result = await query('DELETE FROM users WHERE id = $1', [id]);
      
      if (result.rowCount === 0) {
        throw new Error('User not found');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Change user password (admin only)
   */
  static async changePassword(id: number, newPassword: string): Promise<void> {
    try {
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      
      await query(
        'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [hashedPassword, id]
      );
    } catch (error) {
      console.error('Error changing password:', error);
      throw new Error('Failed to change password');
    }
  }

  /**
   * Lock/unlock user account
   */
  static async toggleUserLock(id: number, lock: boolean): Promise<User> {
    try {
      const status = lock ? 'locked' : 'active';
      const sql = `
        UPDATE users 
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING id, username, email, full_name, role, department, status,
                  last_login, created_at, updated_at
      `;
      
      const result = await query(sql, [status, id]);
      
      if (result.rows.length === 0) {
        throw new Error('User not found');
      }
      
      return result.rows[0];
    } catch (error) {
      console.error('Error toggling user lock:', error);
      throw error;
    }
  }

  // ============================================
  // SYSTEM STATISTICS & MONITORING
  // ============================================

  /**
   * Get comprehensive system statistics
   */
  static async getSystemStats(): Promise<SystemStats> {
    try {
      const sql = `
        SELECT 
          -- User stats
          (SELECT COUNT(*) FROM users) as total_users,
          (SELECT COUNT(*) FROM users WHERE status = 'active') as active_users,
          (SELECT COUNT(*) FROM users WHERE status = 'inactive') as inactive_users,
          (SELECT COUNT(*) FROM users WHERE status = 'locked') as locked_users,
          (SELECT COUNT(*) FROM users WHERE role = 'admin') as admin_users,
          (SELECT COUNT(*) FROM users WHERE role = 'analyst') as analyst_users,
          (SELECT COUNT(*) FROM users WHERE role = 'user') as regular_users,
          (SELECT COUNT(*) FROM users WHERE role = 'auditor') as auditor_users,
          (SELECT COUNT(*) FROM users WHERE last_login >= NOW() - INTERVAL '24 hours') as users_24h,
          
          -- Security event stats
          (SELECT COUNT(*) FROM security_events) as total_events,
          (SELECT COUNT(*) FROM security_events WHERE severity = 'critical') as critical_events,
          (SELECT COUNT(*) FROM security_events WHERE status = 'open') as open_events,
          
          -- Asset stats
          (SELECT COUNT(*) FROM assets) as total_assets,
          (SELECT COUNT(*) FROM assets WHERE status = 'active') as active_assets,
          
          -- Network device stats
          (SELECT COUNT(*) FROM network_devices) as total_devices
      `;

      const result = await query(sql);
      const stats = result.rows[0];

      return {
        totalUsers: parseInt(stats.total_users) || 0,
        activeUsers: parseInt(stats.active_users) || 0,
        inactiveUsers: parseInt(stats.inactive_users) || 0,
        lockedUsers: parseInt(stats.locked_users) || 0,
        adminUsers: parseInt(stats.admin_users) || 0,
        analystUsers: parseInt(stats.analyst_users) || 0,
        regularUsers: parseInt(stats.regular_users) || 0,
        auditorUsers: parseInt(stats.auditor_users) || 0,
        usersLoggedIn24h: parseInt(stats.users_24h) || 0,
        totalSecurityEvents: parseInt(stats.total_events) || 0,
        criticalEvents: parseInt(stats.critical_events) || 0,
        openEvents: parseInt(stats.open_events) || 0,
        totalAssets: parseInt(stats.total_assets) || 0,
        activeAssets: parseInt(stats.active_assets) || 0,
        totalNetworkDevices: parseInt(stats.total_devices) || 0
      };
    } catch (error) {
      console.error('Error fetching system stats:', error);
      throw new Error('Failed to fetch system statistics');
    }
  }

  /**
   * Get system health status
   */
  static async getSystemHealth() {
    try {
      // Check database connection
      const dbCheck = await query('SELECT NOW() as timestamp, version() as version');
      
      // Table row counts (SQLite has no pg_tables / pg_stat_activity)
      const tableList = await query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
      const tableSizes = { rows: [] as Array<{ schemaname: string; tablename: string; size: string; size_bytes: number }> };
      for (const t of tableList.rows) {
        const name = String(t.name).replace(/[^A-Za-z0-9_]/g, '');
        const count = await query(`SELECT COUNT(*) as count FROM ${name}`);
        const rows = parseInt(count.rows[0].count, 10);
        tableSizes.rows.push({ schemaname: 'main', tablename: name, size: `${rows} rows`, size_bytes: rows });
      }
      tableSizes.rows.sort((x, y) => y.size_bytes - x.size_bytes);
      tableSizes.rows = tableSizes.rows.slice(0, 10);

      // SQLite is embedded: a single connection
      const connections = { rows: [{ active_connections: '1' }] };

      return {
        status: 'healthy',
        timestamp: new Date(),
        database: {
          connected: true,
          timestamp: dbCheck.rows[0].timestamp,
          version: dbCheck.rows[0].version,
          activeConnections: parseInt(connections.rows[0].active_connections)
        },
        tables: tableSizes.rows,
        server: {
          uptime: process.uptime(),
          memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
            external: Math.round(process.memoryUsage().external / 1024 / 1024)
          },
          nodeVersion: process.version,
          platform: process.platform
        }
      };
    } catch (error) {
      console.error('Error checking system health:', error);
      return {
        status: 'unhealthy',
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get recent activity logs
   */
  static async getRecentActivity(limit: number = 50) {
    try {
      const sql = `
        SELECT 
          al.id,
          al.user_id,
          u.username,
          u.email,
          al.action_type,
          al.resource_type,
          al.resource_id,
          al.description,
          al.ip_address,
          al.status,
          al.created_at
        FROM audit_logs al
        LEFT JOIN users u ON al.user_id = u.id
        ORDER BY al.created_at DESC
        LIMIT $1
      `;

      const result = await query(sql, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      throw new Error('Failed to fetch recent activity');
    }
  }

  /**
   * Get failed login attempts
   */
  static async getFailedLogins(hours: number = 24, limit: number = 100) {
    try {
      const sql = `
        SELECT 
          al.id,
          al.user_id,
          u.username,
          u.email,
          al.ip_address,
          al.user_agent,
          al.description,
          al.created_at
        FROM audit_logs al
        LEFT JOIN users u ON al.user_id = u.id
        WHERE al.action_type = 'user_login_failed'
        AND al.created_at >= NOW() - INTERVAL '${hours} hours'
        ORDER BY al.created_at DESC
        LIMIT $1
      `;

      const result = await query(sql, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching failed logins:', error);
      throw new Error('Failed to fetch failed logins');
    }
  }

  /**
   * Get database table statistics
   */
  static async getTableStats() {
    try {
      const sql = `
        SELECT 
          schemaname,
          tablename,
          n_live_tup as row_count,
          n_dead_tup as dead_rows,
          last_vacuum,
          last_autovacuum,
          last_analyze
        FROM pg_stat_user_tables
        WHERE schemaname = 'public'
        ORDER BY n_live_tup DESC
      `;

      const result = await query(sql);
      return result.rows;
    } catch (error) {
      console.error('Error fetching table stats:', error);
      throw new Error('Failed to fetch table statistics');
    }
  }

  /**
   * Clean up expired sessions
   */
  static async cleanupExpiredSessions(): Promise<number> {
    try {
      const result = await query(
        'DELETE FROM user_sessions WHERE expires_at < CURRENT_TIMESTAMP'
      );
      return result.rowCount || 0;
    } catch (error) {
      console.error('Error cleaning up sessions:', error);
      throw new Error('Failed to cleanup sessions');
    }
  }

  /**
   * Get user activity summary
   */
  static async getUserActivity(userId: number, days: number = 30) {
    try {
      const sql = `
        SELECT 
          al.action_type,
          COUNT(*) as count,
          MAX(al.created_at) as last_activity
        FROM audit_logs al
        WHERE al.user_id = $1
        AND al.created_at >= NOW() - INTERVAL '${days} days'
        GROUP BY al.action_type
        ORDER BY count DESC
      `;

      const result = await query(sql, [userId]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching user activity:', error);
      throw new Error('Failed to fetch user activity');
    }
  }

  /**
   * Generate system report
   */
  static async generateSystemReport() {
    try {
      const stats = await this.getSystemStats();
      const health = await this.getSystemHealth();
      const tableStats = await this.getTableStats();
      const recentActivity = await this.getRecentActivity(20);

      return {
        generatedAt: new Date(),
        statistics: stats,
        systemHealth: health,
        tableStatistics: tableStats,
        recentActivity: recentActivity,
        summary: {
          userGrowth: `${stats.totalUsers} total users, ${stats.activeUsers} active`,
          securityStatus: `${stats.openEvents} open events, ${stats.criticalEvents} critical`,
          systemStatus: health.status,
          databaseSize: tableStats.reduce((acc: number, table: any) => acc + (table.row_count || 0), 0)
        }
      };
    } catch (error) {
      console.error('Error generating system report:', error);
      throw new Error('Failed to generate system report');
    }
  }

  // ============================================
  // BULK OPERATIONS
  // ============================================

  /**
   * Bulk update user status
   */
  static async bulkUpdateUserStatus(
    userIds: number[],
    status: 'active' | 'inactive' | 'locked'
  ): Promise<number> {
    try {
      const sql = `
        UPDATE users 
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = ANY($2)
      `;

      const result = await query(sql, [status, userIds]);
      return result.rowCount || 0;
    } catch (error) {
      console.error('Error bulk updating user status:', error);
      throw new Error('Failed to bulk update user status');
    }
  }

  /**
   * Bulk delete users
   */
  static async bulkDeleteUsers(userIds: number[]): Promise<number> {
    try {
      const sql = 'DELETE FROM users WHERE id = ANY($1)';
      const result = await query(sql, [userIds]);
      return result.rowCount || 0;
    } catch (error) {
      console.error('Error bulk deleting users:', error);
      throw new Error('Failed to bulk delete users');
    }
  }
}

