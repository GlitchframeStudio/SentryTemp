import { query } from '../config/database';

interface AuditLog {
  id: number;
  user_id: number | null;
  action_type: string;
  resource_type: string | null;
  resource_id: string | null;
  description: string | null;
  status: string;
  ip_address: string | null;
  user_agent: string | null;
  details: any;
  created_at: Date;
}

export class AuditLogService {
  /**
   * Get recent audit logs with pagination
   */
  static async getRecentLogs(limit: number = 50, offset: number = 0): Promise<AuditLog[]> {
    try {
      const result = await query(
        `SELECT id, user_id, action_type, resource_type, resource_id,
                description, status, ip_address, user_agent, details, created_at
         FROM audit_logs
         ORDER BY created_at DESC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      throw error;
    }
  }

  /**
   * Get audit logs by user
   */
  static async getLogsByUser(userId: number, limit: number = 50): Promise<AuditLog[]> {
    try {
      const result = await query(
        `SELECT id, user_id, user_email, action_type, resource_type, resource_id,
                status, ip_address, user_agent, details, created_at
         FROM audit_logs
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2`,
        [userId, limit]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching user audit logs:', error);
      throw error;
    }
  }

  /**
   * Get audit logs by action type
   */
  static async getLogsByAction(action: string, limit: number = 50): Promise<AuditLog[]> {
    try {
      const result = await query(
        `SELECT id, user_id, user_email, action_type, resource_type, resource_id,
                status, ip_address, user_agent, details, created_at
         FROM audit_logs
         WHERE action_type = $1
         ORDER BY created_at DESC
         LIMIT $2`,
        [action, limit]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching action audit logs:', error);
      throw error;
    }
  }

  /**
   * Get failed login attempts
   */
  static async getFailedLogins(limit: number = 20): Promise<AuditLog[]> {
    try {
      const result = await query(
        `SELECT id, user_id, user_email, action_type, resource_type, resource_id,
                status, ip_address, user_agent, details, created_at
         FROM audit_logs
         WHERE action_type = 'login' AND status = 'failure'
         ORDER BY created_at DESC
         LIMIT $1`,
        [limit]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching failed logins:', error);
      throw error;
    }
  }

  /**
   * Get audit log statistics
   */
  static async getLogStats() {
    try {
      const statsQuery = `SELECT 
             COUNT(*) as total_logs,
             SUM(CASE WHEN created_at >= date('now', '-24 hours') THEN 1 ELSE 0 END) as logs_24h,
             SUM(CASE WHEN status = 'failure' THEN 1 ELSE 0 END) as failed_actions,
             SUM(CASE WHEN action_type = 'login' AND status = 'failure' THEN 1 ELSE 0 END) as failed_logins,
             COUNT(DISTINCT user_id) as unique_users
           FROM audit_logs
           WHERE created_at >= date('now', '-7 days')`;

      const statsResult = await query(statsQuery);

      const topActionsQuery = `SELECT action_type as action, COUNT(*) as count
           FROM audit_logs
           WHERE created_at >= date('now', '-24 hours')
           GROUP BY action_type
           ORDER BY count DESC
           LIMIT 5`;

      const topActionsResult = await query(topActionsQuery);

      const stats = statsResult.rows[0];

      return {
        totalLogs: parseInt(stats.total_logs) || 0,
        logs24h: parseInt(stats.logs_24h) || 0,
        failedActions: parseInt(stats.failed_actions) || 0,
        failedLogins: parseInt(stats.failed_logins) || 0,
        uniqueUsers: parseInt(stats.unique_users) || 0,
        topActions: topActionsResult.rows
      };
    } catch (error) {
      console.error('Error fetching log stats:', error);
      throw error;
    }
  }

  /**
   * Create audit log entry
   */
  static async createLog(logData: {
    user_id?: number;
    user_email?: string;
    action: string;
    resource_type?: string;
    resource_id?: string;
    result: string;
    ip_address?: string;
    user_agent?: string;
    changes?: any;
    metadata?: any;
  }): Promise<AuditLog> {
    try {
      const result = await query(
        `INSERT INTO audit_logs 
         (user_id, action_type, resource_type, resource_id, status, 
          ip_address, user_agent, details)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          logData.user_id || null,
          logData.action,
          logData.resource_type || null,
          logData.resource_id || null,
          logData.result === 'Failed' ? 'failure' : 'success',
          logData.ip_address || null,
          logData.user_agent || null,
          { changes: logData.changes, metadata: logData.metadata }
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating audit log:', error);
      throw error;
    }
  }

  /**
   * Search audit logs
   */
  static async searchLogs(params: {
    query?: string;
    startDate?: Date;
    endDate?: Date;
    userId?: number;
    action?: string;
    result?: string;
    limit?: number;
  }): Promise<AuditLog[]> {
    try {
      let sql = `
        SELECT id, user_id, user_email, action_type, resource_type, resource_id,
               status, ip_address, user_agent, details, created_at
        FROM audit_logs
        WHERE 1=1
      `;
      const values: any[] = [];
      let paramIndex = 1;

      if (params.userId) {
        sql += ` AND user_id = $${paramIndex}`;
        values.push(params.userId);
        paramIndex++;
      }

      if (params.action) {
        sql += ` AND action_type = $${paramIndex}`;
        values.push(params.action);
        paramIndex++;
      }

      if (params.result) {
        sql += ` AND status = $${paramIndex}`;
        values.push(params.result === 'Failed' ? 'failure' : 'success');
        paramIndex++;
      }

      if (params.startDate) {
        sql += ` AND created_at >= $${paramIndex}`;
        values.push(params.startDate);
        paramIndex++;
      }

      if (params.endDate) {
        sql += ` AND created_at <= $${paramIndex}`;
        values.push(params.endDate);
        paramIndex++;
      }

      if (params.query) {
        sql += ` AND (user_email ILIKE $${paramIndex} OR action_type ILIKE $${paramIndex} OR resource_type ILIKE $${paramIndex})`;
        values.push(`%${params.query}%`);
        paramIndex++;
      }

      sql += ` ORDER BY created_at DESC LIMIT $${paramIndex}`;
      values.push(params.limit || 50);

      const result = await query(sql, values);
      return result.rows;
    } catch (error) {
      console.error('Error searching audit logs:', error);
      throw error;
    }
  }
}

