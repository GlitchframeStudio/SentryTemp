import { query } from '../config/database';

export interface SecurityEvent {
  id: number;
  event_type: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  source_ip: string;
  target_ip?: string;
  user_id?: number;
  description: string;
  details?: any;
  status: 'Active' | 'Investigating' | 'Resolved' | 'False_Positive';
  created_at: Date;
  resolved_at?: Date;
  resolved_by?: number;
}

export class SecurityEventService {
  
  // Get recent threats for dashboard
  static async getRecentThreats(limit: number = 10): Promise<SecurityEvent[]> {
    const result = await query(
      `SELECT * FROM security_events 
       WHERE status IN ('Active', 'Investigating') 
       ORDER BY created_at DESC 
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }

  // Get active critical threat
  static async getActiveCriticalThreat(): Promise<SecurityEvent | null> {
    const result = await query(
      `SELECT * FROM security_events 
       WHERE severity = 'Critical' AND status = 'Active' 
       ORDER BY created_at DESC 
       LIMIT 1`
    );
    return result.rows[0] || null;
  }

  // Get threat queue
  static async getThreatQueue(): Promise<SecurityEvent[]> {
    const result = await query(
      `SELECT * FROM security_events 
       WHERE status IN ('Active', 'Investigating') 
       ORDER BY 
         CASE severity 
           WHEN 'Critical' THEN 1 
           WHEN 'High' THEN 2 
           WHEN 'Medium' THEN 3 
           WHEN 'Low' THEN 4 
         END,
         created_at DESC`
    );
    return result.rows;
  }

  // Create new security event
  static async createSecurityEvent(event: Partial<SecurityEvent>): Promise<SecurityEvent> {
    const result = await query(
      `INSERT INTO security_events 
       (event_type, severity, source_ip, target_ip, description, details, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [
        event.event_type,
        event.severity,
        event.source_ip,
        event.target_ip,
        event.description,
        JSON.stringify(event.details || {}),
        event.status || 'Active'
      ]
    );
    return result.rows[0];
  }

  // Update security event status
  static async updateEventStatus(
    id: number, 
    status: SecurityEvent['status'], 
    resolvedBy?: number
  ): Promise<SecurityEvent> {
    const result = await query(
      `UPDATE security_events 
       SET status = $1, resolved_at = $2, resolved_by = $3, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4 
       RETURNING *`,
      [
        status,
        status === 'Resolved' ? new Date() : null,
        resolvedBy,
        id
      ]
    );
    return result.rows[0];
  }

  // Get security metrics for dashboard
  static async getSecurityMetrics(): Promise<{
    threatsBlocked: number;
    activeThreats: number;
    criticalAlerts: number;
    resolvedToday: number;
  }> {
    const results = await Promise.all([
      // Total threats blocked (resolved)
      query(`SELECT COUNT(*) as count FROM security_events WHERE status = 'Resolved'`),
      // Active threats
      query(`SELECT COUNT(*) as count FROM security_events WHERE status IN ('Active', 'Investigating')`),
      // Critical alerts
      query(`SELECT COUNT(*) as count FROM security_events WHERE severity = 'Critical' AND status = 'Active'`),
      // Resolved today
      query(`SELECT COUNT(*) as count FROM security_events WHERE status = 'Resolved' AND DATE(resolved_at) = CURRENT_DATE`)
    ]);

    return {
      threatsBlocked: parseInt(results[0].rows[0].count),
      activeThreats: parseInt(results[1].rows[0].count),
      criticalAlerts: parseInt(results[2].rows[0].count),
      resolvedToday: parseInt(results[3].rows[0].count)
    };
  }
}
