import { pool } from '../config/database';

export interface DLPPolicy {
  id: number;
  policy_name: string;
  policy_type: 'data-classification' | 'access-control' | 'encryption' | 'transfer' | 'retention';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'inactive' | 'testing' | 'archived';
  enforcement_action: 'alert' | 'block' | 'quarantine' | 'encrypt';
  applies_to?: string[];
  data_types?: string[];
  file_patterns?: string[];
  conditions?: any;
  actions?: any;
  compliance_frameworks?: string[];
  risk_score: number;
  created_at: Date;
  updated_at: Date;
  created_by?: string;
  last_modified_by?: string;
  last_triggered?: Date;
  trigger_count: number;
  enabled: boolean;
  notification_emails?: string[];
  auto_remediation: boolean;
}

export interface DLPViolation {
  id: number;
  policy_id?: number;
  violation_type: 'unauthorized-access' | 'data-leak' | 'policy-breach' | 'suspicious-activity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'false-positive' | 'ignored';
  user_id?: string;
  user_email?: string;
  username?: string;
  department?: string;
  data_type?: string;
  data_classification?: string;
  affected_records: number;
  source_location?: string;
  destination_location?: string;
  file_name?: string;
  file_path?: string;
  file_size?: number;
  source_ip?: string;
  destination_ip?: string;
  protocol?: string;
  detection_method?: string;
  detected_at: Date;
  detection_confidence?: number;
  action_taken?: string;
  response_time_seconds?: number;
  remediation_notes?: string;
  assigned_to?: string;
  investigated_by?: string;
  investigation_notes?: string;
  resolved_at?: Date;
  resolution_type?: string;
  impact_assessment?: string;
  business_impact?: string;
  potential_data_loss: boolean;
  created_at: Date;
  updated_at: Date;
  tags?: string[];
}

export interface DLPStats {
  totalPolicies: number;
  activePolicies: number;
  totalViolations: number;
  openViolations: number;
  criticalViolations: number;
  violationsByType: { type: string; count: number }[];
  violationsBySeverity: { severity: string; count: number }[];
  recentViolations: number;
  blockedAttempts: number;
}

export class DLPService {

  // Get all DLP policies
  static async getAllPolicies(filters?: {
    policy_type?: string;
    status?: string;
    severity?: string;
    enabled?: boolean;
  }): Promise<DLPPolicy[]> {
    try {
      let query = 'SELECT * FROM dlp_policies WHERE 1=1';
      const params: any[] = [];
      let paramIndex = 1;

      if (filters?.policy_type) {
        query += ` AND policy_type = $${paramIndex}`;
        params.push(filters.policy_type);
        paramIndex++;
      }

      if (filters?.status) {
        query += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters?.severity) {
        query += ` AND severity = $${paramIndex}`;
        params.push(filters.severity);
        paramIndex++;
      }

      if (filters?.enabled !== undefined) {
        query += ` AND enabled = $${paramIndex}`;
        params.push(filters.enabled);
        paramIndex++;
      }

      query += ' ORDER BY severity DESC, risk_score DESC';

      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error fetching DLP policies:', error);
      throw error;
    }
  }

  // Get single policy by ID
  static async getPolicyById(id: number): Promise<DLPPolicy | null> {
    try {
      const result = await pool.query('SELECT * FROM dlp_policies WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching DLP policy:', error);
      throw error;
    }
  }

  // Create new policy
  static async createPolicy(policy: Partial<DLPPolicy>): Promise<DLPPolicy> {
    try {
      const result = await pool.query(
        `INSERT INTO dlp_policies (
          policy_name, policy_type, description, severity, status, enforcement_action,
          applies_to, data_types, file_patterns, compliance_frameworks, risk_score,
          enabled, notification_emails, auto_remediation, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *`,
        [
          policy.policy_name, policy.policy_type, policy.description, policy.severity || 'medium',
          policy.status || 'active', policy.enforcement_action || 'alert', policy.applies_to,
          policy.data_types, policy.file_patterns, policy.compliance_frameworks,
          policy.risk_score || 0, policy.enabled !== false, policy.notification_emails,
          policy.auto_remediation || false, policy.created_by
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating DLP policy:', error);
      throw error;
    }
  }

  // Update policy
  static async updatePolicy(id: number, updates: Partial<DLPPolicy>): Promise<DLPPolicy | null> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updates).forEach(([key, value]) => {
        if (key === 'action') {
          fields.push(`enforcement_action = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        } else if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
          fields.push(`${key} = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        }
      });

      if (fields.length === 0) {
        return this.getPolicyById(id);
      }

      values.push(id);
      const query = `UPDATE dlp_policies SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;

      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating DLP policy:', error);
      throw error;
    }
  }

  // Delete policy
  static async deletePolicy(id: number): Promise<boolean> {
    try {
      const result = await pool.query('DELETE FROM dlp_policies WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error('Error deleting DLP policy:', error);
      throw error;
    }
  }

  // Get all violations
  static async getAllViolations(filters?: {
    policy_id?: number;
    violation_type?: string;
    severity?: string;
    status?: string;
    user_email?: string;
    limit?: number;
    offset?: number;
  }): Promise<DLPViolation[]> {
    try {
      let query = 'SELECT * FROM dlp_violations WHERE 1=1';
      const params: any[] = [];
      let paramIndex = 1;

      if (filters?.policy_id) {
        query += ` AND policy_id = $${paramIndex}`;
        params.push(filters.policy_id);
        paramIndex++;
      }

      if (filters?.violation_type) {
        query += ` AND violation_type = $${paramIndex}`;
        params.push(filters.violation_type);
        paramIndex++;
      }

      if (filters?.severity) {
        query += ` AND severity = $${paramIndex}`;
        params.push(filters.severity);
        paramIndex++;
      }

      if (filters?.status) {
        query += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters?.user_email) {
        query += ` AND user_email ILIKE $${paramIndex}`;
        params.push(`%${filters.user_email}%`);
        paramIndex++;
      }

      query += ' ORDER BY detected_at DESC';

      if (filters?.limit) {
        query += ` LIMIT $${paramIndex}`;
        params.push(filters.limit);
        paramIndex++;
      }

      if (filters?.offset) {
        query += ` OFFSET $${paramIndex}`;
        params.push(filters.offset);
        paramIndex++;
      }

      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error fetching DLP violations:', error);
      throw error;
    }
  }

  // Get single violation
  static async getViolationById(id: number): Promise<DLPViolation | null> {
    try {
      const result = await pool.query('SELECT * FROM dlp_violations WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching DLP violation:', error);
      throw error;
    }
  }

  // Create violation
  static async createViolation(violation: Partial<DLPViolation>): Promise<DLPViolation> {
    try {
      const result = await pool.query(
        `INSERT INTO dlp_violations (
          policy_id, violation_type, severity, status, user_email, username, department,
          data_type, data_classification, affected_records, source_location, destination_location,
          file_name, source_ip, destination_ip, detection_method, detection_confidence,
          action_taken, business_impact, potential_data_loss, tags
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21) RETURNING *`,
        [
          violation.policy_id, violation.violation_type, violation.severity, violation.status || 'open',
          violation.user_email, violation.username, violation.department, violation.data_type,
          violation.data_classification, violation.affected_records || 0, violation.source_location,
          violation.destination_location, violation.file_name, violation.source_ip, violation.destination_ip,
          violation.detection_method, violation.detection_confidence, violation.action_taken,
          violation.business_impact, violation.potential_data_loss || false, violation.tags
        ]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error creating DLP violation:', error);
      throw error;
    }
  }

  // Update violation
  static async updateViolation(id: number, updates: Partial<DLPViolation>): Promise<DLPViolation | null> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at' && key !== 'detected_at') {
          fields.push(`${key} = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        }
      });

      if (fields.length === 0) {
        return this.getViolationById(id);
      }

      values.push(id);
      const query = `UPDATE dlp_violations SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`;

      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating DLP violation:', error);
      throw error;
    }
  }

  // Get DLP statistics
  static async getDLPStats(): Promise<DLPStats> {
    try {
      const totalPoliciesResult = await pool.query('SELECT COUNT(*) as count FROM dlp_policies');
      const activePoliciesResult = await pool.query("SELECT COUNT(*) as count FROM dlp_policies WHERE enabled = true AND status = 'active'");
      const totalViolationsResult = await pool.query('SELECT COUNT(*) as count FROM dlp_violations');
      const openViolationsResult = await pool.query("SELECT COUNT(*) as count FROM dlp_violations WHERE status = 'open'");
      const criticalViolationsResult = await pool.query("SELECT COUNT(*) as count FROM dlp_violations WHERE severity = 'critical'");

      const violationsByTypeResult = await pool.query(
        'SELECT violation_type as type, COUNT(*) as count FROM dlp_violations GROUP BY violation_type ORDER BY count DESC'
      );

      const violationsBySeverityResult = await pool.query(
        'SELECT severity, COUNT(*) as count FROM dlp_violations GROUP BY severity ORDER BY count DESC'
      );

      const recentQuery = "SELECT COUNT(*) as count FROM dlp_violations WHERE detected_at > datetime('now', '-24 hours')";

      const recentViolationsResult = await pool.query(recentQuery);

      const blockedAttemptsResult = await pool.query(
        "SELECT COUNT(*) as count FROM dlp_violations WHERE action_taken = 'blocked'"
      );

      return {
        totalPolicies: parseInt(totalPoliciesResult.rows[0].count),
        activePolicies: parseInt(activePoliciesResult.rows[0].count),
        totalViolations: parseInt(totalViolationsResult.rows[0].count),
        openViolations: parseInt(openViolationsResult.rows[0].count),
        criticalViolations: parseInt(criticalViolationsResult.rows[0].count),
        violationsByType: violationsByTypeResult.rows.map(row => ({
          type: row.type,
          count: parseInt(row.count)
        })),
        violationsBySeverity: violationsBySeverityResult.rows.map(row => ({
          severity: row.severity,
          count: parseInt(row.count)
        })),
        recentViolations: parseInt(recentViolationsResult.rows[0].count),
        blockedAttempts: parseInt(blockedAttemptsResult.rows[0].count)
      };
    } catch (error) {
      console.error('Error fetching DLP stats:', error);
      throw error;
    }
  }

  // Get critical violations (for dashboard)
  static async getCriticalViolations(): Promise<DLPViolation[]> {
    try {
      const result = await pool.query(
        "SELECT * FROM dlp_violations WHERE severity = 'critical' AND status IN ('open', 'investigating') ORDER BY detected_at DESC LIMIT 10"
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching critical violations:', error);
      throw error;
    }
  }

  // Get violations by user
  static async getViolationsByUser(userEmail: string): Promise<DLPViolation[]> {
    try {
      const result = await pool.query(
        'SELECT * FROM dlp_violations WHERE user_email = $1 ORDER BY detected_at DESC',
        [userEmail]
      );
      return result.rows;
    } catch (error) {
      console.error('Error fetching violations by user:', error);
      throw error;
    }
  }

  // Update violation status (convenience method for status updates)
  static async updateViolationStatus(
    id: number,
    status: string,
    notes?: string,
    investigatedBy?: string
  ): Promise<DLPViolation | null> {
    try {
      const updates: any = { status };

      if (notes) {
        updates.investigation_notes = notes;
      }

      if (investigatedBy) {
        updates.investigated_by = investigatedBy;
      }

      if (status === 'resolved') {
        updates.resolved_at = new Date();
      }

      return this.updateViolation(id, updates);
    } catch (error) {
      console.error('Error updating violation status:', error);
      throw error;
    }
  }
}

